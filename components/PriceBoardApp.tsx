'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BoardData, blankBoard, newId, sampleBoard } from '@/lib/board';
import { PaperSize, loadDraft, loadList, loadPaper, normalize, saveDraft, saveList, savePaper } from '@/lib/storage';
import BoardForm from './BoardForm';
import PriceBoard, { BOARD_H, BOARD_W } from './PriceBoard';

/** 印刷時の拡大率（ボードはA4原寸で作っているので、A3は√2倍） */
const PRINT_ZOOM: Record<PaperSize, number> = { A4: 1, A3: Math.SQRT2 };

function boardTitle(d: BoardData): string {
  return [d.carName, d.grade].filter(Boolean).join(' ') || '（名称未設定）';
}

export default function PriceBoardApp() {
  const [data, setData] = useState<BoardData | null>(null);
  const [list, setList] = useState<BoardData[]>([]);
  const [toast, setToast] = useState('');
  const [scale, setScale] = useState(0.5);
  const [paper, setPaper] = useState<PaperSize>('A3');
  const previewRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // 初回読み込み（ブラウザ保存 → なければサンプル）
  useEffect(() => {
    setList(loadList());
    setData(loadDraft() ?? sampleBoard());
    setPaper(loadPaper());
  }, []);

  // 入力中の内容を自動保存（ページを閉じても続きから）
  useEffect(() => {
    if (data) saveDraft(data);
  }, [data]);

  // プレビューの縮尺
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const pad = 32;
      setScale(Math.min((el.clientWidth - pad) / BOARD_W, (el.clientHeight - pad) / BOARD_H));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [data !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  const notify = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2400);
  }, []);

  if (!data) return <div className="loading">読み込み中…</div>;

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
    if (!isSaved && !confirm('今の内容は保存されていません。新規作成しますか？')) return;
    setData(blankBoard(data));
    notify('新しいボードを作成しました（販売店共通の設定は引き継いでいます）');
  };

  const handleDup = () => {
    setData({ ...data, id: newId(), updatedAt: Date.now() });
    notify('複製しました。保存すると別の車両として登録されます');
  };

  const handleDelete = () => {
    if (!isSaved) {
      notify('この車両はまだ保存されていません');
      return;
    }
    if (!confirm(`「${boardTitle(data)}」を削除しますか？`)) return;
    persist(list.filter((v) => v.id !== data.id));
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

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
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
      if (!Array.isArray(parsed)) throw new Error();
      const incoming = parsed.map((p: Partial<BoardData>) => normalize(p));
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
              setPaper(p);
              savePaper(p);
            }}
            title="印刷する用紙サイズ"
            aria-label="用紙サイズ"
          >
            <option value="A4">A4横</option>
            <option value="A3">A3横</option>
          </select>
          <button type="button" className="primary" onClick={() => window.print()}>印刷 / PDF（{paper}）</button>
          <a href="/api/logout" className="tb-link" title="パスワードを設定している場合にログアウトします">ログアウト</a>
        </div>
      </header>

      {/* 用紙サイズに合わせた印刷設定 */}
      <style>{`@page { size: ${paper} landscape; margin: 0; } :root { --print-zoom: ${PRINT_ZOOM[paper]}; }`}</style>

      <main className="layout">
        <BoardForm data={data} onChange={update} />
        <div className="preview" ref={previewRef}>
          <div className="board-scaler" style={{ width: BOARD_W * scale, height: BOARD_H * scale }}>
            <div className="board-print" style={{ transform: `scale(${scale})` }}>
              <PriceBoard data={data} />
            </div>
          </div>
        </div>
      </main>

      <div className={`toast${toast ? ' show' : ''}`} role="status">{toast}</div>
    </>
  );
}
