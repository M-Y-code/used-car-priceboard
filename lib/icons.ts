/* =========================================================
 * 装備・機能アイコン集（ホンダ車の装備名称を基準に整理）
 *  - svg  : viewBox 0 0 64 64 の中身（currentColor = 白線で描画）
 *  - label: ボード上の表示名（\n で改行）
 *  - color: 省略時はカテゴリ色
 *  アイコンを追加したいときは ICONS に1行足すだけでOK
 * ========================================================= */

export type IconCategoryId = 'safety' | 'av' | 'door' | 'interior' | 'exterior' | 'tire' | 'feature';

export interface IconCategory {
  id: IconCategoryId;
  name: string;
  color: string;
}

export interface IconDef {
  id: string;
  cat: IconCategoryId;
  label: string;
  svg: string;
  color?: string;
}

export const ICON_CATEGORIES: IconCategory[] = [
  { id: 'safety', name: 'Honda SENSING・安全', color: '#17864a' },
  { id: 'av', name: 'ナビ・AV', color: '#d97706' },
  { id: 'door', name: 'ドア・キー', color: '#1b5fc0' },
  { id: 'interior', name: 'シート・空調', color: '#3949ab' },
  { id: 'exterior', name: '外装', color: '#6a43b5' },
  { id: 'tire', name: 'タイヤ', color: '#12809a' },
  { id: 'feature', name: '車両の特長', color: '#b0731a' },
];

/* ---------- 部品 ---------- */
const f1 = (n: number) => n.toFixed(1);

const T = (x: number, y: number, size: number, text: string) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="currentColor" stroke="none">${text}</text>`;

const CAR = (dy = 0) =>
  `<g transform="translate(0 ${dy})"><path d="M12 44H6v-9l7-11h26l10 11h9v9h-6M22 44h20"/><circle cx="17" cy="44" r="5"/><circle cx="47" cy="44" r="5"/></g>`;

const VAN = `<path d="M11 46H6V22l9-10h43v34h-5M21 46h22"/><circle cx="16" cy="46" r="5"/><circle cx="48" cy="46" r="5"/>`;

const SCREEN = `<rect x="8" y="12" width="48" height="32" rx="4"/><path d="M24 54h16M32 44v10"/>`;

const SEAT = `<path d="M14 8h8l-2 30h16a4 4 0 0 1 4 4v6H14z"/>`;

function rays(cx: number, cy: number, r1: number, r2: number, n = 8, offset = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + offset;
    d += `M${f1(cx + r1 * Math.cos(a))} ${f1(cy + r1 * Math.sin(a))}L${f1(cx + r2 * Math.cos(a))} ${f1(cy + r2 * Math.sin(a))}`;
  }
  return `<path d="${d}"/>`;
}

const SUN = (cx: number, cy: number, r = 5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd43b" stroke="#ffd43b"/>` + `<g stroke="#ffd43b">${rays(cx, cy, r + 3, r + 7)}</g>`;

function SNOW(cx: number, cy: number, r: number) {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * i) / 3 - Math.PI / 2;
    d += `M${cx} ${cy}L${f1(cx + r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}`;
    const bx = cx + r * 0.6 * Math.cos(a);
    const by = cy + r * 0.6 * Math.sin(a);
    for (const s of [-1, 1]) {
      const b = a + s * 0.7;
      d += `M${f1(bx)} ${f1(by)}L${f1(bx + r * 0.35 * Math.cos(b))} ${f1(by + r * 0.35 * Math.sin(b))}`;
    }
  }
  return `<path d="${d}"/>`;
}

function TIRE(cx: number, cy: number, r: number) {
  let spokes = '';
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    spokes += `M${f1(cx + r * 0.2 * Math.cos(a))} ${f1(cy + r * 0.2 * Math.sin(a))}L${f1(cx + r * 0.55 * Math.cos(a))} ${f1(cy + r * 0.55 * Math.sin(a))}`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.62)}"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.14)}"/><path d="${spokes}"/>`;
}

const HEAT = (x: number, y: number) =>
  `<path d="M${x} ${y}c-3 4 3 7 0 11M${x + 8} ${y}c-3 4 3 7 0 11M${x + 16} ${y}c-3 4 3 7 0 11"/>`;

const PIN = (cx: number, cy: number) =>
  `<path d="M${cx} ${cy - 10}c-4.4 0-8 3.4-8 7.6 0 5.6 8 12.4 8 12.4s8-6.8 8-12.4c0-4.2-3.6-7.6-8-7.6z"/><circle cx="${cx}" cy="${cy - 2.5}" r="2.6"/>`;

const KEY = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="7"/><path d="M${x + 5} ${y + 5}l18 18M${x + 16} ${y + 16}l4-4M${x + 20} ${y + 20}l4-4"/>`;

const GAUGE = `<path d="M8 44a24 24 0 0 1 48 0"/><circle cx="32" cy="44" r="3" fill="currentColor"/>`;

/* ---------- アイコン一覧 ---------- */
const SHIELD = `<path d="M32 6l22 8v14c0 14-10 24-22 30C20 52 10 42 10 28V14z"/>`;
const ROAD = `<path d="M12 58L24 6M52 58L40 6"/>`;
const PARK_RING = `<circle cx="32" cy="32" r="16"/><path d="M12 18a22 22 0 0 0 0 28M52 18a22 22 0 0 1 0 28"/>`;
const AIRCON = `<path d="M6 20h28a6 6 0 1 0-6-6M6 30h40a6 6 0 1 1-6 6M6 40h20"/>`;

export const ICONS: IconDef[] = [
  // Honda SENSING・安全
  { id: 'honda-sensing', cat: 'safety', label: 'Honda\nSENSING', svg: SHIELD + `<path d="M21 31a15 15 0 0 1 22 0M25.5 37a8.5 8.5 0 0 1 13 0"/><circle cx="32" cy="42" r="2.5" fill="currentColor"/>` },
  { id: 'aeb', cat: 'safety', label: '衝突軽減\nブレーキ', svg: `<g transform="translate(-4 4)">${CAR()}</g><path d="M58 14v36"/><path d="M50 32h-3"/>` },
  { id: 'acc', cat: 'safety', label: 'ACC\n渋滞追従機能付', svg: GAUGE + `<path d="M32 44l11-13"/>` + T(32, 61, 11, 'ACC') },
  { id: 'lane-keep', cat: 'safety', label: 'LKAS\n車線維持支援', svg: ROAD + `<path d="M32 46V18"/><path d="M27 24l5-6 5 6"/>` },
  { id: 'road-departure', cat: 'safety', label: '路外逸脱\n抑制機能', svg: ROAD + `<path d="M32 10v7M32 26v7M32 42v7"/><path d="M58 20c-6 2-8 8-6 14"/><path d="M48 30l4 5 5-4"/>` },
  { id: 'pedal', cat: 'safety', label: '誤発進\n抑制機能', svg: `<rect x="10" y="10" width="18" height="40" rx="4"/><rect x="36" y="22" width="18" height="28" rx="4"/><path d="M6 56L58 6"/>` },
  { id: 'sign-recognition', cat: 'safety', label: '標識認識\n機能', svg: `<circle cx="32" cy="27" r="20"/><circle cx="32" cy="27" r="14" stroke-width="2"/><path d="M32 47v12"/>` + T(32, 33, 15, '40') },
  { id: 'auto-highbeam', cat: 'safety', label: 'オート\nハイビーム', svg: `<path d="M30 14c-10 0-16 8-16 18s6 18 16 18z"/><path d="M38 18h18M38 27h18M38 36h18M38 45h18"/>` + T(23, 37, 12, 'A') },
  { id: 'bsm', cat: 'safety', label: 'ブラインドスポット\nインフォメーション', svg: `<path d="M8 20h28a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z"/><path d="M18 32h16"/><path d="M50 22l7-5M50 32h8M50 42l7 5"/>` },
  { id: 'corner-sensor', cat: 'safety', label: 'パーキング\nセンサー', svg: `<rect x="22" y="12" width="20" height="40" rx="7"/><path d="M14 16a12 12 0 0 1 6-8M50 16a12 12 0 0 0-6-8M14 48a12 12 0 0 0 6 8M50 48a12 12 0 0 1-6 8M8 14a18 18 0 0 1 8-10M56 14a18 18 0 0 0-8-10M8 50a18 18 0 0 0 8 10M56 50a18 18 0 0 1-8 10"/>` },
  { id: 'esc', cat: 'safety', label: 'VSA\n横滑り防止', svg: `<path d="M14 32v-6l5-8h20l7 8h4v6z"/><path d="M12 44c6-4 10 4 16 0s10-4 16 0M12 54c6-4 10 4 16 0s10-4 16 0"/>` },
  { id: 'epb', cat: 'safety', label: '電子制御\nパーキングブレーキ', svg: PARK_RING + T(32, 39, 19, 'P') },
  { id: 'auto-hold', cat: 'safety', label: 'オートブレーキ\nホールド', svg: PARK_RING + T(32, 36, 9, 'HOLD') },
  { id: 'airbag', cat: 'safety', label: 'サイドカーテン\nエアバッグ', svg: `<circle cx="22" cy="12" r="6"/><path d="M22 20v16h12l4 16M22 36l-6 16"/><path d="M42 10c10 0 14 8 14 20s-4 20-14 20"/><path d="M42 10v40"/>` },

  // ナビ・AV
  { id: 'navi-genuine', cat: 'av', label: '純正ナビ', svg: SCREEN + PIN(32, 30) },
  { id: 'navi-dealer', cat: 'av', label: 'Gathers\nナビ', svg: SCREEN + PIN(32, 30) },
  { id: 'honda-connect', cat: 'av', label: 'Honda CONNECT\nディスプレー', svg: SCREEN + `<path d="M22 28a14 14 0 0 1 20 0M26 33a8 8 0 0 1 12 0"/><circle cx="32" cy="37" r="2" fill="currentColor"/>` },
  { id: 'big-navi', cat: 'av', label: '大画面ナビ', svg: `<rect x="4" y="10" width="56" height="36" rx="4"/><path d="M24 54h16M32 46v8"/>` + PIN(32, 30) },
  { id: 'navi-aftermarket', cat: 'av', label: '社外ナビ', svg: SCREEN + PIN(32, 30) },
  { id: 'fullseg', cat: 'av', label: 'フルセグTV', svg: SCREEN + T(32, 33, 13, 'TV') },
  { id: 'bluetooth', cat: 'av', label: 'Bluetooth', svg: `<path d="M22 22l20 20-10 10V12l10 10-20 20"/>` },
  { id: 'smartphone', cat: 'av', label: 'スマホ連携', svg: `<rect x="20" y="6" width="24" height="44" rx="4"/><path d="M29 44h6"/><path d="M8 56h48"/><path d="M14 52l6-6M50 52l-6-6"/>` },
  { id: 'back-camera', cat: 'av', label: 'バックカメラ', svg: `<rect x="8" y="22" width="34" height="22" rx="4"/><path d="M42 29l12-6v20l-12-6"/><circle cx="23" cy="33" r="5"/>` },
  { id: 'around-view', cat: 'av', label: 'マルチビュー\nカメラ', svg: `<circle cx="32" cy="32" r="25" stroke-dasharray="5 5"/><rect x="23" y="14" width="18" height="36" rx="7"/><path d="M26 24h12M26 41h12"/>` },
  { id: 'drive-recorder-both', cat: 'av', label: 'ドラレコ\n（前後）', svg: `<rect x="16" y="20" width="32" height="26" rx="5"/><circle cx="32" cy="33" r="7"/><circle cx="32" cy="33" r="2.5"/><path d="M3 33h8M7 28l-4 5 4 5M61 33h-8M57 28l4 5-4 5"/>` },
  { id: 'drive-recorder', cat: 'av', label: 'ドラレコ\n（前方）', svg: `<rect x="10" y="20" width="44" height="28" rx="5"/><circle cx="32" cy="34" r="8"/><circle cx="32" cy="34" r="2.5"/><circle cx="47" cy="26" r="2.5" fill="currentColor"/><path d="M26 20l3-6h6l3 6"/>` },
  { id: 'etc', cat: 'av', label: 'ETC', svg: `<rect x="6" y="16" width="52" height="32" rx="5"/>` + T(32, 39, 17, 'ETC') },
  { id: 'etc2', cat: 'av', label: 'ETC2.0', svg: `<rect x="6" y="16" width="52" height="32" rx="5"/>` + T(32, 38, 13, 'ETC2.0') },
  { id: 'rear-monitor', cat: 'av', label: 'リア席\nモニター', svg: `<path d="M8 10h48M32 10v6"/><rect x="12" y="16" width="40" height="28" rx="3"/><path d="M28 24l10 6-10 6z" fill="currentColor"/>` },
  { id: 'usb', cat: 'av', label: 'USB\nチャージャー', svg: `<path d="M32 10v38"/><circle cx="32" cy="52" r="4"/><path d="M27 17l5-7 5 7z" fill="currentColor"/><path d="M32 38L20 30v-6M32 33l12-8v-5"/><circle cx="20" cy="21" r="3"/><rect x="41" y="14" width="6" height="6"/>` },
  { id: 'ac100v', cat: 'av', label: 'AC100V\nコンセント', svg: `<path d="M24 8v12M40 8v12"/><path d="M18 20h28v10a14 14 0 0 1-28 0z"/><path d="M32 44v12"/>` },

  // ドア・キー
  { id: 'smart-key', cat: 'door', label: 'Honda\nスマートキー', svg: `<rect x="20" y="6" width="24" height="40" rx="10"/><circle cx="32" cy="18" r="3"/><circle cx="32" cy="30" r="3"/><path d="M32 46v10"/><path d="M50 14a10 10 0 0 1 0 12M55 10a16 16 0 0 1 0 20"/>` },
  { id: 'push-start', cat: 'door', label: 'プッシュエンジン\nスタート', svg: `<circle cx="32" cy="32" r="24"/><path d="M32 18v14"/><path d="M24 23a12 12 0 1 0 16 0"/>` },
  { id: 'both-slide', cat: 'door', label: '両側パワー\nスライドドア', svg: VAN + `<path d="M18 29h28M18 29l5-5M18 29l5 5M46 29l-5-5M46 29l-5 5"/>` },
  { id: 'one-slide', cat: 'door', label: '片側パワー\nスライドドア', svg: VAN + `<path d="M18 29h28M46 29l-5-5M46 29l-5 5"/>` },
  { id: 'handsfree-slide', cat: 'door', label: 'ハンズフリー\nスライドドア', svg: VAN + `<path d="M18 29h28M46 29l-5-5M46 29l-5 5"/><path d="M26 58c2-3 10-3 12 0" /><path d="M22 62c4-5 16-5 20 0" stroke-width="2.5"/>` },
  { id: 'power-backdoor', cat: 'door', label: 'パワー\nテールゲート', svg: `<path d="M11 50H6V30l8-12h26v32h-5M21 50h8"/><circle cx="16" cy="50" r="5"/><path d="M40 18l14-8"/><path d="M54 38V22M50 26l4-5 4 5"/>` },
  { id: 'spare-key', cat: 'door', label: 'スペアキー', svg: KEY(16, 14) + KEY(32, 26) },

  // シート・空調
  { id: 'seat-heater', cat: 'interior', label: 'シート\nヒーター', svg: SEAT + HEAT(36, 8) },
  { id: 'steering-heater', cat: 'interior', label: 'ステアリング\nヒーター', svg: `<circle cx="26" cy="38" r="18"/><circle cx="26" cy="38" r="5"/><path d="M8 36h13M31 36h13M26 43v13"/>` + HEAT(40, 4) },
  { id: 'auto-ac', cat: 'interior', label: 'フルオート\nエアコン', svg: AIRCON + T(42, 59, 12, 'AUTO') },
  { id: 'rear-ac', cat: 'interior', label: 'リアクーラー', svg: AIRCON + T(42, 59, 12, 'REAR') },
  { id: 'nanoe', cat: 'interior', label: 'ナノイーX', svg: `<circle cx="18" cy="22" r="4"/><circle cx="34" cy="14" r="3"/><circle cx="44" cy="30" r="5"/><circle cx="26" cy="38" r="3"/><circle cx="14" cy="50" r="3"/><circle cx="38" cy="50" r="4"/>` + T(54, 60, 14, 'X') },
  { id: 'leather', cat: 'interior', label: '本革シート', svg: SEAT + T(48, 28, 16, '革') },
  { id: 'prime-smooth', cat: 'interior', label: 'プライム\nスムース', svg: SEAT + `<path d="M40 16l8-8M44 26l12-12M48 36l10-10" stroke-width="2.5"/>` },
  { id: 'power-seat', cat: 'interior', label: 'パワーシート', svg: SEAT + `<path d="M48 12v20M44 16l4-5 4 5M44 28l4 5 4-5"/><path d="M8 56h48M14 56l-5-4M14 56l-5 4M50 56l5-4M50 56l5 4"/>` },
  { id: 'third-row', cat: 'interior', label: '3列シート', svg: `<rect x="16" y="6" width="32" height="13" rx="4"/><rect x="16" y="25" width="32" height="13" rx="4"/><rect x="16" y="44" width="32" height="13" rx="4"/>` },
  { id: 'captain-seat', cat: 'interior', label: 'キャプテン\nシート', svg: `<rect x="8" y="10" width="20" height="26" rx="5"/><rect x="36" y="10" width="20" height="26" rx="5"/><path d="M10 44h16M38 44h16"/><path d="M32 58V44M28 48l4-4 4 4"/>` },
  { id: 'bench-seat', cat: 'interior', label: 'ベンチシート', svg: `<rect x="6" y="12" width="52" height="26" rx="5"/><path d="M24 12v26M40 12v26"/><path d="M8 46h48"/>` },
  { id: 'dive-down', cat: 'interior', label: 'ダイブダウン\nシートアレンジ', svg: `<path d="M6 44h52v6H6z"/><path d="M32 8v24M24 24l8 8 8-8"/>` },
  { id: 'sunroof', cat: 'interior', label: 'サンルーフ', svg: `<path d="M11 50H6v-9l8-12h32l12 12v9h-5M21 50h22"/><circle cx="16" cy="50" r="5"/><circle cx="48" cy="50" r="5"/><path d="M22 29h16" stroke-width="6"/>` + rays(30, 16, 4, 10, 5, Math.PI) },

  // 外装
  { id: 'led-head', cat: 'exterior', label: 'LED\nヘッドライト', svg: `<path d="M28 10c-10 0-16 8-16 18s6 18 16 18z"/><path d="M36 16l16-4M36 28h18M36 40l16 4"/>` + T(32, 61, 12, 'LED') },
  { id: 'fog', cat: 'exterior', label: 'LEDフォグ\nライト', svg: `<path d="M38 14c10 0 16 8 16 18s-6 18-16 18z"/><path d="M8 21h22M8 32h22M8 43h22"/><path d="M19 13c-4 6 4 12 0 19s4 12 0 19"/>` },
  { id: 'alloy', cat: 'exterior', label: 'アルミホイール', svg: TIRE(32, 32, 25) },
  { id: 'aero', cat: 'exterior', label: '純正エアロ', svg: `<path d="M12 46H4v-8l9-12h26l12 10h9v10h-6M22 46h20"/><circle cx="17" cy="46" r="5"/><circle cx="47" cy="46" r="5"/><path d="M50 24h10M56 24v12"/>` },
  { id: 'roof-rail', cat: 'exterior', label: 'ルーフレール', svg: CAR(4) + `<path d="M12 18h38M18 18v6M44 18v6"/>` },
  { id: 'tint', cat: 'exterior', label: 'プライバシー\nガラス', svg: `<path d="M8 50l8-34h32l8 34z"/><path d="M20 22l-4 22M28 22l-4 22M36 22l-4 22M44 22l-4 22" stroke-width="2.5"/>` },
  { id: 'floor-mat', cat: 'exterior', label: '純正\nフロアマット', svg: `<path d="M16 8h32l6 48H10z"/><path d="M19 18h26M18 27h28M17 36h30M16 45h32" stroke-width="2.5"/>` },
  { id: 'door-visor', cat: 'exterior', label: 'ドアバイザー', svg: `<path d="M8 50V32l12-14h36v32z"/><path d="M12 30l10-11h30v11z" stroke-width="2.5"/><path d="M18 12h38" stroke-width="5"/>` },

  // タイヤ
  { id: 'summer-winter-tire', cat: 'tire', label: '夏冬タイヤ', svg: TIRE(26, 38, 22) + SUN(44, 10, 4) + SNOW(55, 24, 7) },
  { id: 'summer-tire', cat: 'tire', color: '#1b6fc9', label: '夏タイヤ', svg: TIRE(26, 38, 22) + SUN(52, 13, 5) },
  { id: 'winter-tire', cat: 'tire', label: '冬タイヤ', svg: TIRE(26, 38, 22) + SNOW(51, 13, 10) },
  { id: 'all-season', cat: 'tire', color: '#3a7d44', label: 'オールシーズン\nタイヤ', svg: TIRE(26, 38, 22) + SUN(46, 10, 3) + SNOW(55, 22, 6) },

  // 車両の特長
  { id: 'e-hev', cat: 'feature', label: 'e:HEV', svg: `<path d="M10 54C10 30 26 12 54 10c0 26-18 44-44 44z"/><path d="M36 20l-10 15h9l-7 13" stroke-width="3"/>` },
  { id: 'hybrid', cat: 'feature', label: 'ハイブリッド', svg: `<path d="M12 52C12 28 28 12 54 10c0 24-16 42-42 42z"/><path d="M12 52L38 26"/>` },
  { id: 'turbo', cat: 'feature', label: 'ターボ', svg: `<circle cx="32" cy="30" r="20"/><path d="M32 30c0-8 8-10 12-6M32 30c-8 0-10 8-6 12M32 30c8 0 10-8 6-12M32 30c0 8-8 10-12 6"/>` + T(32, 62, 11, 'TURBO') },
  { id: '4wd', cat: 'feature', label: '4WD', svg: `<rect x="6" y="14" width="52" height="36" rx="6"/>` + T(32, 39, 19, '4WD') },
  { id: 'certified', cat: 'feature', label: 'Honda認定\n中古車', svg: `<circle cx="32" cy="26" r="18"/><path d="M24 26l6 6 11-12"/><path d="M22 41l-6 17 9-4 5 7 2-12M42 41l6 17-9-4-5 7-2-12"/>` },
  { id: 'one-owner', cat: 'feature', label: 'ワンオーナー', svg: `<circle cx="24" cy="18" r="9"/><path d="M8 54c0-12 7-19 16-19s16 7 16 19"/>` + T(50, 44, 30, '1') },
  { id: 'no-smoking', cat: 'feature', label: '禁煙車', svg: `<circle cx="32" cy="32" r="25"/><rect x="13" y="29" width="30" height="8"/><path d="M48 29v8"/><path d="M14 14l36 36"/>` },
  { id: 'record-book', cat: 'feature', label: '記録簿', svg: `<path d="M12 8h30l10 10v38H12z"/><path d="M42 8v10h10"/><path d="M20 36l7 7 14-14"/>` },
  { id: 'manual-warranty', cat: 'feature', label: '取扱説明書\n保証書', svg: `<path d="M32 14c-6-4-14-6-24-6v40c10 0 18 2 24 6 6-4 14-6 24-6V8c-10 0-18 2-24 6z"/><path d="M32 14v40"/>` },
  { id: 'low-mileage', cat: 'feature', label: '低走行', svg: GAUGE + `<path d="M32 44L18 30"/>` + T(32, 61, 11, 'LOW') },
  { id: 'unused', cat: 'feature', label: '未使用車', svg: CAR(8) + T(32, 20, 13, 'NEW') },
  { id: 'welfare', cat: 'feature', label: '福祉車両', svg: `<circle cx="28" cy="9" r="5"/><path d="M28 16v16h16l6 14"/><path d="M28 24h12"/><path d="M20 26a16 16 0 1 0 22 18"/>` },
];

/**
 * 主要装備（選択画面で常に表示する項目・この順で並ぶ）
 * ここに載っていないアイコンは「細かい装備」として折りたたみ内に表示される
 */
export const MAIN_ICON_IDS: string[] = [
  'honda-sensing',
  'navi-genuine',
  'navi-dealer',
  'etc',
  'etc2',
  'drive-recorder',
  'drive-recorder-both',
  'summer-winter-tire',
  'summer-tire',
  'winter-tire',
  'certified',
  '4wd',
  'e-hev',
  'hybrid',
];

/** 以前のアイコンIDの読み替え（保存済みデータ用）。一覧にないIDは表示されない */
export const ICON_ALIASES: Record<string, string> = {
  'safety-pkg': 'honda-sensing',
  lane: 'lane-keep',
  cruise: 'acc',
  'side-airbag': 'airbag',
  'display-audio': 'honda-connect',
  studless: 'winter-tire',
  manual: 'manual-warranty',
  'warranty-book': 'manual-warranty',
};

export const ICON_MAP: Record<string, IconDef> = Object.fromEntries(ICONS.map((i) => [i.id, i]));

export function iconColor(icon: IconDef): string {
  if (icon.color) return icon.color;
  return ICON_CATEGORIES.find((c) => c.id === icon.cat)?.color ?? '#555';
}

export function iconSvgMarkup(icon: IconDef): string {
  return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon.svg}</svg>`;
}

/** 装備・機能見出しブロック用の車アイコン */
export const CAR_SVG = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CAR(0)}</svg>`;
