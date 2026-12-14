/* プライスボード1枚分のデータと、表示用の整形関数 */

export interface EquipmentItem {
  iconId: string;
  /** 表示名の上書き（未設定ならアイコン既定のラベル） */
  label?: string;
}

export interface BoardData {
  id: string;
  updatedAt: number;
  // 車両情報
  carName: string;
  grade: string;
  modelCode: string;
  displacement: string;
  doors: string;
  capacity: string;
  mission: string;
  // 価格（万円）
  /** 価格の単位。'man' = 万円（未設定の古いデータは千円として換算する） */
  priceUnit?: 'man';
  vehiclePrice: string;
  expenses: string;
  expensesAsOf: string; // YYYY-MM
  expensesArea: string;
  // 年式・車検・距離
  firstReg: string; // YYYY-MM
  shakenExpiry: string; // YYYY-MM-DD
  /** 車検証有効期限欄の表示内容 */
  shakenMode: ShakenMode;
  /** 旧データ用（読み込み時に shakenMode へ置き換え） */
  shakenNone?: boolean;
  mileage: string; // 千km
  // 状態・保証
  recordBook: '有' | '無';
  repair: '有' | '無';
  usage: '自家用' | '営業用' | 'レンタカー' | 'その他';
  usageOther: string;
  warranty: '付き' | 'なし';
  warrantyName: string;
  warrantyContent: string;
  warrantyNote: string;
  inspection: '付き' | 'なし';
  recycle: '預託済' | '未預託';
  // 装備・機能
  equipment: EquipmentItem[];
  // チラシ
  /** キャッチコピー（メイン写真の上に表示） */
  flyerCatch: string;
  /** おすすめポイント */
  flyerComment: string;
  // 据え置きクレジット（チラシに表示。金額は円）
  showCredit: boolean;
  /** 月々の支払額 */
  creditMonthly: string;
  /** ボーナス加算額（1回あたり） */
  creditBonus: string;
  /** ボーナス加算の回数 */
  creditBonusTimes: string;
  /** 初回支払額（月額と違う場合） */
  creditFirst: string;
  creditDown: string; // 頭金
  creditTimes: string; // 支払回数
  creditResidual: string; // 据置額（最終回）
  creditRate: string; // 実質年率（%）
  creditFee: string; // 分割払手数料
  creditTotal: string; // お支払総額（割賦販売価格）
  creditNote: string; // 補足
  // 販売店情報（チラシの下部に表示）
  shopName: string;
  shopAddress: string;
  shopTel: string;
  shopHours: string;
  // 表示設定
  showKotori: boolean;
  showEmptySlots: boolean;
}

export const MAX_EQUIPMENT = 30;

/** 車検証有効期限欄：日付 / 車検2年付き / 車検整備渡し / 車検なし */
export type ShakenMode = 'date' | 'two-years' | 'seibi' | 'none';

export const SHAKEN_LABELS: Record<Exclude<ShakenMode, 'date'>, string> = {
  'two-years': '車検2年付き',
  seibi: '車検整備渡し',
  none: '車検なし',
};

/** 装備アイコンの個数に応じた並べ方 */
export function equipmentLayout(count: number): { cols: number; rows: number } {
  if (count <= 7) return { cols: 7, rows: 1 };
  if (count <= 14) return { cols: 7, rows: 2 };
  if (count <= 20) return { cols: 10, rows: 2 };
  return { cols: 10, rows: 3 };
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function thisMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** 販売店共通の設定（新規作成時に引き継ぐ項目） */
const SHOP_KEYS = [
  'expensesAsOf', 'expensesArea', 'warrantyName', 'warrantyContent', 'warrantyNote', 'showKotori', 'showEmptySlots',
  'shopName', 'shopAddress', 'shopTel', 'shopHours', 'creditRate', 'creditNote',
] as const;

export function blankBoard(base?: BoardData): BoardData {
  const b: BoardData = {
    id: newId(),
    updatedAt: Date.now(),
    carName: '', grade: '', modelCode: '', displacement: '', doors: '', capacity: '', mission: '',
    priceUnit: 'man',
    vehiclePrice: '', expenses: '',
    expensesAsOf: thisMonth(),
    expensesArea: '県内登録(届出)で店頭納車',
    firstReg: '', shakenExpiry: '', shakenMode: 'date', mileage: '',
    recordBook: '有', repair: '無', usage: '自家用', usageOther: '',
    warranty: '付き',
    warrantyName: '',
    warrantyContent: '',
    warrantyNote: '',
    inspection: '付き', recycle: '預託済',
    equipment: [],
    flyerCatch: '', flyerComment: '',
    showCredit: false,
    creditMonthly: '', creditBonus: '', creditBonusTimes: '', creditFirst: '', creditDown: '', creditTimes: '',
    creditResidual: '', creditRate: '', creditFee: '', creditTotal: '', creditNote: '',
    shopName: '', shopAddress: '', shopTel: '', shopHours: '',
    showKotori: true, showEmptySlots: true,
  };
  if (base) {
    for (const k of SHOP_KEYS) (b as unknown as Record<string, unknown>)[k] = base[k];
  }
  return b;
}

/** 初回起動時のサンプル */
export function sampleBoard(): BoardData {
  return {
    ...blankBoard(),
    carName: 'フリード', grade: 'e:HEV AIR EX', modelCode: '6AA-GT7', displacement: '1500',
    doors: '5', capacity: '6', mission: 'AT/CVT',
    vehiclePrice: '345.8', expenses: '8.3', expensesAsOf: '2026-09',
    firstReg: '2024-06', shakenExpiry: '2027-06-26', mileage: '6',
    warrantyName: 'ホッと保証',
    warrantyContent: '12ヶ月または走行距離無制限',
    warrantyNote: '（ハイブリッド機構保証）\n（ハイブリッドを搭載している車両に限る）',
    equipment: [
      { iconId: 'honda-sensing' }, { iconId: 'navi-genuine' }, { iconId: 'etc' },
      { iconId: 'drive-recorder-both' }, { iconId: 'summer-winter-tire' }, { iconId: 'certified' }, { iconId: 'e-hev' },
    ],
    flyerCatch: 'ハイブリッドで低燃費！ 走行わずか6千km',
    showCredit: true,
    creditMonthly: '29800', creditBonus: '50000', creditBonusTimes: '10', creditFirst: '31250',
    creditDown: '0', creditTimes: '60', creditResidual: '1671350', creditRate: '4.9', creditFee: '390000', creditTotal: '3931000',
    creditNote: '※審査の結果、ご希望に添えない場合があります。',
    flyerComment: '人気の6人乗りミニバン。純正ナビ・前後ドラレコ・夏冬タイヤ付きで、すぐにお使いいただけます。',
  };
}

/* ---------- 整形 ---------- */

export function toNumber(s: string): number | null {
  const t = (s ?? '').replace(/[,，\s]/g, '').replace(/[０-９．]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function fmtNum(s: string): string {
  const n = toNumber(s);
  return n === null ? '' : n.toLocaleString('ja-JP');
}

/** 万円の金額を小数1桁で表示（例: 345.8） */
export function fmtMan(value: string | number | null): string {
  const n = typeof value === 'number' ? value : value === null ? null : toNumber(value);
  if (n === null) return '';
  return n.toLocaleString('ja-JP', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** 支払総額（万円）。小数の誤差が出ないよう0.1万円単位で計算 */
export function totalPrice(d: BoardData): number | null {
  const a = toNumber(d.vehiclePrice);
  const b = toNumber(d.expenses);
  if (a === null && b === null) return null;
  return (Math.round((a ?? 0) * 10) + Math.round((b ?? 0) * 10)) / 10;
}

export interface Wareki {
  era: string;
  year: number;
  month: number;
  day?: number;
}

/** "YYYY-MM" または "YYYY-MM-DD" を和暦に（R / H / S） */
export function toWareki(value: string): Wareki | null {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value ?? '');
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = m[3] ? +m[3] : undefined;
  const key = y * 10000 + mo * 100 + (d ?? 1);
  if (key >= 20190501) return { era: 'R', year: y - 2018, month: mo, day: d };
  if (key >= 19890108) return { era: 'H', year: y - 1988, month: mo, day: d };
  return { era: 'S', year: y - 1925, month: mo, day: d };
}
