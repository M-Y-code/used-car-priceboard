'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BoardData, blankBoard, newId, sampleBoard } from '@/lib/board';
import {
  PaperSize, loadDraft, loadFlyerPaper, loadList, loadMode, loadPaper, normalize,
  saveDraft, saveFlyerPaper, saveList, saveMode, savePaper,
} from '@/lib/storage';
import {
  cleanupPhotos, copyBoardPhotos, deleteBoardPhotos, exportPhotos, getPhotos, importPhotos, putPhoto, shrinkImage, PHOTO_SLOTS,
} from '@/lib/photos';
import BoardForm, { ViewMode } from './BoardForm';
import Flyer, { FLYER_H, FLYER_W } from './Flyer';
import PriceBoard, { BOARD_H, BOARD_W } from './PriceBoard';

/** 印刷時の拡大率（ボード・チラシはA4原寸で作っているので、A3は√2倍） */
const PRINT_ZOOM: Record<PaperSize, number> = { A4: 1, A3: Math.SQRT2 };

function boardTitle(d: BoardData): string {
  return [d.carName, d.grade].filter(Boolean).join(' ') || '（名称未設定）';
}

/** showLogout: サイト版のみ true（デスクトップ版はパスワードがないので出さない） */
export default function PriceBoardApp({ showLogout = true }: { showLogout?: boolean }) {
  const [data, setData] = useState<BoardData | null>(null);
  const [list, setList] = useState<BoardData[]>([]);
  const [toast, setToast] = useState('');
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [mode, setMode] = useState<ViewMode>('board');
  const [boardPaper, setBoardPaper] = useState<PaperSize>('A3');
  const [flyerPaper, setFlyerPaper] = useState<PaperSize>('A4');
  const [photoUrls, setPhotoUrls] = useState<(string | null)[]>(Array(PHOTO_SLOTS).fill(null));
  const [photoRev, setPhotoRev] = useState(0);
  const previewRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // 初回読み込み（ブラウザ保存 → なければサンプル）
  useEffect(() => {
    const saved = loadList();
    const draft = loadDraft() ?? sampleBoard();
    setList(saved);
    setData(draft);
    setBoardPaper(loadPaper());
    setFlyerPaper(loadFlyerPaper());
    setMode(loadMode());
    // 保存せずに破棄した車両の写真を掃除
    cleanupPhotos([...saved.map((v) => v.id), draft.id]).catch(() => {});
  }, []);

  // 表示中の車両の写真を読み込む
  const dataId = data?.id;
  useEffect(() => {
    if (!dataId) return;
    let alive = true;
    let urls: (string | null)[] = [];
    getPhotos(dataId)
      .then((blobs) => {
        urls = blobs.map((b) => (b ? URL.createObjectURL(b) : null));
        if (alive) setPhotoUrls(urls);
        else urls.forEach((u) => u && URL.revokeObjectURL(u));
      })
      .catch(() => alive && setPhotoUrls(Array(PHOTO_SLOTS).fill(null)));
    return () => {
      alive = false;
      urls.forEach((u) => u && URL.revokeObjectURL(u));
    };
  }, [dataId, photoRev]);

  // 入力中の内容を自動保存（ページを閉じても続きから）
  useEffect(() => {
    if (data) saveDraft(data);
  }, [data]);

  // プレビューの縮尺
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [data !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  const notify = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2400);
  }, []);

  if (!data) return <div className="loading">読み込み中…</div>;

  const pageW = mode === 'flyer' ? FLYER_W : BOARD_W;
  const pageH = mode === 'flyer' ? FLYER_H : BOARD_H;
  const scale = box.w ? Math.max(0.1, Math.min((box.w - 32) / pageW, (box.h - 32) / pageH)) : 0.5;
  const paper = mode === 'flyer' ? flyerPaper : boardPaper;

  const update = (patch: Partial<BoardData>) => setData((d) => (d ? { ...d, ...patch } : d));
  const isSaved = list.some((v) => v.id === data.id);

  const persist = (next: BoardData[]) => {
    setList(next);
    if (!saveList(next)) notify('保存に失敗しました（ブラウザの保存領域を確認してください）');
  };

  const handleSave = () => {
    const d = { ...data, updatedAt: Date.now() };
    setData(d);
    const exists = list.some((v) => v.id === d.id);
    persist(exists ? list.map((v) => (v.id === d.id ? d : v)) : [d, ...list]);
    notify(`「${boardTitle(d)}」を保存しました`);
  };

  const handleNew = () => {
    if (!isSaved) {
      if (!confirm('今の内容は保存されていません。新規作成しますか？')) return;
      deleteBoardPhotos(data.id).catch(() => {});
    }
    setData(blankBoard(data));
    notify('新しいボードを作成しました（販売店共通の設定は引き継いでいます）');
  };

  const handleDup = async () => {
    const id = newId();
    await copyBoardPhotos(data.id, id).catch(() => {});
    setData({ ...data, id, updatedAt: Date.now() });
    notify('複製しました。保存すると別の車両として登録されます');
  };

  const handleDelete = () => {
    if (!isSaved) {
      notify('この車両はまだ保存されていません');
      return;
    }
    if (!confirm(`「${boardTitle(data)}」を削除しますか？`)) return;
    persist(list.filter((v) => v.id !== data.id));
    deleteBoardPhotos(data.id).catch(() => {});
    setData(blankBoard(data));
    notify('削除しました');
  };

  const handleLoad = (id: string) => {
    const found = list.find((v) => v.id === id);
    if (found) {
      setData(found);
      notify(`「${boardTitle(found)}」を呼び出しました`);
    }
  };

  const handleSetPhoto = async (slot: number, file: File | null) => {
    try {
      await putPhoto(data.id, slot, file ? await shrinkImage(file, slot === 0 ? 2000 : 1200) : null);
      setPhotoRev((n) => n + 1);
    } catch {
      notify('この画像は読み込めませんでした（iPhoneのHEIC形式はJPEGに変換してから選んでください）');
    }
  };

  const handleSwapPhoto = async (a: number, b: number) => {
    const blobs = await getPhotos(data.id);
    await putPhoto(data.id, a, blobs[b]);
    await putPhoto(data.id, b, blobs[a]);
    setPhotoRev((n) => n + 1);
  };

  const handleExport = async () => {
    const photos = await exportPhotos(list.map((v) => v.id)).catch(() => ({}));
    const payload = { app: 'priceboard', version: 2, vehicles: list, photos };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const d = new Date();
    a.download = `priceboards-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImport = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      // 旧形式は車両の配列のみ、新形式は { vehicles, photos }
      const vehicles = Array.isArray(parsed) ? parsed : parsed?.vehicles;
      if (!Array.isArray(vehicles)) throw new Error();
      const incoming = vehicles.map((p: Partial<BoardData>) => normalize(p));
      if (!Array.isArray(parsed) && parsed.photos) await importPhotos(parsed.photos);
      setPhotoRev((n) => n + 1);
      const map = new Map(list.map((v) => [v.id, v]));
      incoming.forEach((v) => map.set(v.id, v));
      persist([...map.values()].sort((a, b) => b.updatedAt - a.updatedAt));
      notify(`${incoming.length}件を読み込みました`);
    } catch {
      notify('読み込めませんでした。書き出したファイルを選んでください');
    }
  };

  return (
    <>
      <header className="toolbar">
        <h1>プライスボード作成</h1>
        <div className="mode-tabs" role="tablist">
          {(['board', 'flyer'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              className={mode === m ? 'on' : ''}
              onClick={() => {
                setMode(m);
                saveMode(m);
              }}
            >
              {m === 'board' ? 'プライスボード' : 'チラシ'}
            </button>
          ))}
        </div>
        <div className="tb-group">
          <button type="button" onClick={handleNew}>＋ 新規</button>
          <button type="button" className="primary" onClick={handleSave}>{isSaved ? '上書き保存' : '保存'}</button>
          <select value={isSaved ? data.id : ''} onChange={(e) => handleLoad(e.target.value)} title="保存した車両を呼び出す">
            <option value="">保存した車両（{list.length}件）…</option>
            {list.map((v) => (
              <option key={v.id} value={v.id}>{boardTitle(v)}</option>
            ))}
          </select>
          <button type="button" onClick={handleDup}>複製</button>
          <button type="button" className="danger" onClick={handleDelete}>削除</button>
        </div>
        <div className="tb-group">
          <button type="button" onClick={handleExport} disabled={list.length === 0} title="保存データをファイルに書き出し（バックアップ・別PCへの移行用）">書き出し</button>
          <button type="button" onClick={() => fileRef.current?.click()} title="書き出したファイルを読み込み">読み込み</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImport(f);
              e.target.value = '';
            }}
          />
          <select
            value={paper}
            onChange={(e) => {
              const p = e.target.value as PaperSize;
              if (mode === 'flyer') {
                setFlyerPaper(p);
                saveFlyerPaper(p);
              } else {
                setBoardPaper(p);
                savePaper(p);
              }
            }}
            title="印刷する用紙サイズ"
            aria-label="用紙サイズ"
          >
            <option value="A4">A4{mode === 'flyer' ? '縦' : '横'}</option>
            <option value="A3">A3{mode === 'flyer' ? '縦' : '横'}</option>
          </select>
          <button type="button" className="primary" onClick={() => window.print()}>印刷 / PDF（{paper}）</button>
          {showLogout && <a href="/api/logout" className="tb-link" title="パスワードを設定している場合にログアウトします">ログアウト</a>}
        </div>
      </header>

      {/* 用紙サイズに合わせた印刷設定 */}
      <style>{`@page { size: ${paper} ${mode === 'flyer' ? 'portrait' : 'landscape'}; margin: 0; } :root { --print-zoom: ${PRINT_ZOOM[paper]}; }`}</style>

      <main className="layout">
        <BoardForm
          data={data}
          onChange={update}
          mode={mode}
          photoUrls={photoUrls}
          onPhotoSet={handleSetPhoto}
          onPhotoSwap={handleSwapPhoto}
        />
        <div className="preview" ref={previewRef}>
          <div className="board-scaler" style={{ width: pageW * scale, height: pageH * scale }}>
            <div className="board-print" style={{ transform: `scale(${scale})` }}>
              {mode === 'flyer' ? <Flyer data={data} photos={photoUrls} /> : <PriceBoard data={data} />}
            </div>
          </div>
        </div>
      </main>

      <div className={`toast${toast ? ' show' : ''}`} role="status">{toast}</div>
    </>
  );
}
