'use client';

import { DragEvent, useRef, useState } from 'react';
import { PHOTO_SLOTS } from '@/lib/photos';

interface Props {
  /** 枠ごとの表示用URL（0 = メイン、1〜6 = サブ） */
  urls: (string | null)[];
  /** 写真を枠に入れる（file = null で削除） */
  onSet: (slot: number, file: File | null) => Promise<void>;
  /** 2つの枠の写真を入れ替える */
  onSwap: (a: number, b: number) => Promise<void>;
}

export default function PhotoPicker({ urls, onSet, onSwap }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const target = useRef<number | null>(null); // null = 空き枠に順番に入れる
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const add = async (files: File[], start: number | null) => {
    const images = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
    if (!images.length) return;
    setBusy(true);
    try {
      if (start !== null && images.length === 1) {
        await onSet(start, images[0]);
        return;
      }
      // 複数枚：指定枠（なければメイン）から空いている枠に順番に入れる
      const free = Array.from({ length: PHOTO_SLOTS }, (_, i) => i).filter((i) => !urls[i] || i === start);
      for (let n = 0; n < images.length && n < free.length; n++) await onSet(free[n], images[n]);
    } finally {
      setBusy(false);
    }
  };

  const pick = (slot: number | null) => {
    target.current = slot;
    fileRef.current?.click();
  };

  const onDrop = (e: DragEvent, slot: number) => {
    e.preventDefault();
    setDragOver(null);
    const from = e.dataTransfer.getData('text/x-photo-slot');
    if (from !== '') {
      const a = Number(from);
      if (a !== slot) onSwap(a, slot);
      return;
    }
    add(Array.from(e.dataTransfer.files), slot);
  };

  const slot = (i: number) => {
    const url = urls[i];
    return (
      <div
        key={i}
        className={`ph-slot${i === 0 ? ' main' : ''}${dragOver === i ? ' over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(i);
        }}
        onDragLeave={() => setDragOver((d) => (d === i ? null : d))}
        onDrop={(e) => onDrop(e, i)}
      >
        {url ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt=""
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/x-photo-slot', String(i))}
              onClick={() => pick(i)}
              title="クリックで差し替え／ドラッグで別の枠と入れ替え"
            />
            <span className="ph-no">{i === 0 ? 'メイン' : i}</span>
            <div className="ph-btns">
              {i !== 0 && (
                <button type="button" onClick={() => onSwap(i, 0)} title="この写真をメイン写真にする">メインに</button>
              )}
              <button type="button" className="danger" onClick={() => onSet(i, null)} title="写真を外す">×</button>
            </div>
          </>
        ) : (
          <button type="button" className="ph-empty" onClick={() => pick(i)}>
            <span>＋</span>
            {i === 0 ? 'メイン写真' : `写真${i}`}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="ph-picker">
      {slot(0)}
      <div className="ph-subs">{[1, 2, 3, 4, 5, 6].map(slot)}</div>
      <div className="ph-actions">
        <button type="button" onClick={() => pick(null)} disabled={busy}>
          {busy ? '取り込み中…' : '写真をまとめて追加'}
        </button>
        <span className="hint">複数選ぶと空いている枠に順番に入ります</span>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          add(files, target.current);
        }}
      />
    </div>
  );
}
