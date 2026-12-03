/* ブラウザ内（localStorage）への保存 */
import { BoardData, EquipmentItem, blankBoard, toNumber } from './board';
import { ICON_ALIASES, ICON_MAP } from './icons';

const LIST_KEY = 'priceboard.vehicles.v1';
const DRAFT_KEY = 'priceboard.draft.v1';
const PAPER_KEY = 'priceboard.paper.v1';
const FLYER_PAPER_KEY = 'priceboard.flyerPaper.v1';
const MODE_KEY = 'priceboard.mode.v1';

export type PaperSize = 'A4' | 'A3';

export function loadPaper(): PaperSize {
  // 既定はA3横（A4を選んだことがある場合だけA4）
  return read<PaperSize>(PAPER_KEY) === 'A4' ? 'A4' : 'A3';
}

export function savePaper(p: PaperSize): void {
  write(PAPER_KEY, p);
}

/** チラシの用紙（既定はA4縦） */
export function loadFlyerPaper(): PaperSize {
  return read<PaperSize>(FLYER_PAPER_KEY) === 'A3' ? 'A3' : 'A4';
}

export function saveFlyerPaper(p: PaperSize): void {
  write(FLYER_PAPER_KEY, p);
}

/** 最後に開いていた画面（プライスボード / チラシ） */
export function loadMode(): 'board' | 'flyer' {
  return read<string>(MODE_KEY) === 'flyer' ? 'flyer' : 'board';
}

export function saveMode(m: 'board' | 'flyer'): void {
  write(MODE_KEY, m);
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** 装備アイコン：旧IDを読み替え、一覧にないもの・重複を除く */
function migrateEquipment(list: unknown): EquipmentItem[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: EquipmentItem[] = [];
  for (const raw of list as EquipmentItem[]) {
    if (!raw || typeof raw.iconId !== 'string') continue;
    const iconId = ICON_ALIASES[raw.iconId] ?? raw.iconId;
    if (!ICON_MAP[iconId] || seen.has(iconId)) continue;
    seen.add(iconId);
    out.push({ ...raw, iconId });
  }
  return out;
}

/** 古い保存データに足りない項目を補う */
export function normalize(d: Partial<BoardData>): BoardData {
  const out = { ...blankBoard(), ...d, equipment: migrateEquipment(d.equipment) } as BoardData;
  // 千円単位で保存された古いデータを万円に換算
  if (d.priceUnit !== 'man') {
    for (const k of ['vehiclePrice', 'expenses'] as const) {
      const n = toNumber(out[k]);
      out[k] = n === null ? '' : String(Math.round(n) / 10);
    }
    out.priceUnit = 'man';
  }
  // 旧「車検なし」チェックを車検欄の表示内容に置き換え
  if (!d.shakenMode) out.shakenMode = d.shakenNone ? 'none' : 'date';
  delete out.shakenNone;
  return out;
}

export function loadList(): BoardData[] {
  const list = read<Partial<BoardData>[]>(LIST_KEY);
  return Array.isArray(list) ? list.map(normalize) : [];
}

export function saveList(list: BoardData[]): boolean {
  return write(LIST_KEY, list);
}

export function loadDraft(): BoardData | null {
  const d = read<Partial<BoardData>>(DRAFT_KEY);
  return d ? normalize(d) : null;
}

export function saveDraft(d: BoardData): void {
  write(DRAFT_KEY, d);
}
