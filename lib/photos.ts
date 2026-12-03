/*
 * チラシ用の写真をブラウザ内（IndexedDB）に保存する
 *  - 写真は容量が大きく localStorage に入りきらないため別管理
 *  - キーは「車両ID:枠番号」（0 = メイン写真、1〜6 = サブ写真）
 *  - 取り込み時に長辺を縮小してJPEGにするので、スマホの写真でも1枚数百KB程度
 */

export const PHOTO_SLOTS = 7; // メイン1枚 + サブ6枚
const DB_NAME = 'priceboard';
const STORE = 'photos';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => { readonly result: unknown } | void): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => {
      db.close();
      resolve(req ? (req.result as T) : undefined);
    };
    t.onerror = () => {
      db.close();
      reject(t.error);
    };
  });
}

const key = (boardId: string, slot: number) => `${boardId}:${slot}`;

/** 車両の写真をまとめて取得（枠ごと。空き枠は null） */
export async function getPhotos(boardId: string): Promise<(Blob | null)[]> {
  const out: (Blob | null)[] = Array(PHOTO_SLOTS).fill(null);
  await Promise.all(
    out.map(async (_, i) => {
      out[i] = ((await tx<Blob>('readonly', (s) => s.get(key(boardId, i)))) as Blob | undefined) ?? null;
    }),
  );
  return out;
}

export async function putPhoto(boardId: string, slot: number, blob: Blob | null): Promise<void> {
  await tx('readwrite', (s) => (blob ? s.put(blob, key(boardId, slot)) : s.delete(key(boardId, slot))));
}

export async function deleteBoardPhotos(boardId: string): Promise<void> {
  await tx('readwrite', (s) => s.delete(IDBKeyRange.bound(`${boardId}:`, `${boardId}:￿`)));
}

export async function copyBoardPhotos(fromId: string, toId: string): Promise<void> {
  const photos = await getPhotos(fromId);
  await Promise.all(photos.map((b, i) => (b ? putPhoto(toId, i, b) : undefined)));
}

/** 保存一覧にも下書きにもない車両の写真を削除（保存せずに破棄した分の掃除） */
export async function cleanupPhotos(keepIds: string[]): Promise<void> {
  const keep = new Set(keepIds);
  const keys = ((await tx<IDBValidKey[]>('readonly', (s) => s.getAllKeys())) ?? []) as string[];
  const drop = keys.filter((k) => !keep.has(String(k).split(':')[0]));
  if (drop.length) await tx('readwrite', (s) => void drop.forEach((k) => s.delete(k)));
}

/** 書き出し用：全写真を { "車両ID:枠": dataURL } に */
export async function exportPhotos(boardIds: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const id of boardIds) {
    const photos = await getPhotos(id);
    for (let i = 0; i < photos.length; i++) {
      const b = photos[i];
      if (b) out[key(id, i)] = await blobToDataUrl(b);
    }
  }
  return out;
}

export async function importPhotos(map: Record<string, string>): Promise<void> {
  for (const [k, url] of Object.entries(map)) {
    const m = /^(.+):(\d+)$/.exec(k);
    if (!m || typeof url !== 'string' || !url.startsWith('data:image/')) continue;
    await putPhoto(m[1], Number(m[2]), await (await fetch(url)).blob());
  }
}

function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });
}

/** 画像ファイルを長辺 maxSize px のJPEGに縮小（スマホ写真の向きも反映） */
export async function shrinkImage(file: File, maxSize: number): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const r = Math.min(1, maxSize / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * r);
  const h = Math.round(bmp.height * r);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('変換に失敗しました'))), 'image/jpeg', 0.86),
  );
}
