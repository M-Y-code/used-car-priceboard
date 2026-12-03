'use client';

import { BoardData, MAX_EQUIPMENT, SHAKEN_LABELS, Wareki, fmtMan, fmtNum, toWareki, totalPrice } from '@/lib/board';
import { ICON_MAP, iconColor, iconSvgMarkup } from '@/lib/icons';
import FitText from './FitText';

/* チラシの実寸（A4縦 @96dpi） */
export const FLYER_W = 793;
export const FLYER_H = 1122;

/** 装備アイコンの並べ方（個数に応じて列・段を決める） */
function flyerEquipLayout(count: number): { cols: number; rows: number } {
  if (count <= 4) return { cols: 2, rows: 2 };
  if (count <= 6) return { cols: 2, rows: 3 };
  if (count <= 9) return { cols: 3, rows: 3 };
  if (count <= 12) return { cols: 3, rows: 4 };
  if (count <= 16) return { cols: 4, rows: 4 };
  if (count <= 20) return { cols: 4, rows: 5 };
  return { cols: 5, rows: 6 };
}

function ym(w: Wareki | null, withDay = false) {
  if (!w) return <span className="f-none">―</span>;
  return (
    <>
      <b>{w.era}{w.year}</b><small>年</small><b>{w.month}</b><small>月</small>
      {withDay && w.day !== undefined && (
        <>
          <b>{w.day}</b><small>日</small>
        </>
      )}
    </>
  );
}

const CameraIcon = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
    <path d="M6 16h8l4-6h12l4 6h8v24H6z" strokeLinejoin="round" />
    <circle cx="24" cy="27" r="8" />
  </svg>
);

function Photo({ url, className, label }: { url: string | null; className: string; label: string }) {
  return (
    <div className={`f-photo ${className}${url ? '' : ' empty'}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" />
      ) : (
        <span className="f-photo-ph">
          <CameraIcon />
          {label}
        </span>
      )}
    </div>
  );
}

export default function Flyer({ data, photos }: { data: BoardData; photos: (string | null)[] }) {
  const total = totalPrice(data);
  const asOf = toWareki(data.expensesAsOf);

  const items = data.equipment.slice(0, MAX_EQUIPMENT).filter((it) => ICON_MAP[it.iconId]);
  const { cols, rows } = flyerEquipLayout(items.length);

  const specs: [string, string][] = [
    ['型式', data.modelCode],
    ['排気量', data.displacement ? `${fmtNum(data.displacement)}cc` : ''],
    ['ドア数', data.doors ? `${data.doors}ドア` : ''],
    ['定員', data.capacity ? `${data.capacity}名` : ''],
    ['ミッション', data.mission],
    ['修復歴', data.repair],
    ['点検記録簿', data.recordBook],
    ['用途', data.usage === 'その他' ? data.usageOther || 'その他' : data.usage],
    ['定期点検整備', data.inspection],
    ['リサイクル料金', data.recycle],
  ];
  const warranty =
    data.warranty === '付き'
      ? ['保証付き', data.warrantyName && `（${data.warrantyName}）`, data.warrantyContent && ` ${data.warrantyContent}`].join('')
      : '保証なし';
  const hasShop = Boolean(data.shopName || data.shopAddress || data.shopTel || data.shopHours);

  return (
    <div className="flyer">
      {/* ===== 車名・グレード ===== */}
      <div className="f-head">
        <FitText max={50} min={20} className="f-name">{data.carName || '車名'}</FitText>
        <FitText max={30} min={12} className="f-grade">{data.grade}</FitText>
        {data.showKotori && <div className="f-kotori">自動車公正取引協議会・会員</div>}
      </div>

      {/* ===== メイン写真 ===== */}
      <div className="f-main-wrap">
        <Photo url={photos[0] ?? null} className="f-main" label="メイン写真" />
        {data.flyerCatch && (
          <FitText max={30} min={12} className="f-catch">{data.flyerCatch}</FitText>
        )}
      </div>

      {/* ===== 支払総額 ＋ 年式・車検・距離 ===== */}
      <div className="f-price-row">
        <div className="f-total">
          <div className="f-total-lbl">支払総額</div>
          <div className="f-total-main">
            <FitText max={140} min={40} className="f-total-val">{fmtMan(total) || '―'}</FitText>
            <div className="f-total-unit">
              <span className="f-yen">万円</span>
              <span className="f-tax">（税込）</span>
            </div>
          </div>
          <div className="f-total-sub">
            車両価格 <b>{fmtMan(data.vehiclePrice) || '―'}</b>万円 ＋ 諸費用 <b>{fmtMan(data.expenses) || '―'}</b>万円
          </div>
        </div>
        <div className="f-keys">
          <div className="f-key">
            <span className="f-key-lbl">初度登録</span>
            <span className="f-key-val">{ym(toWareki(data.firstReg))}</span>
          </div>
          <div className="f-key">
            <span className="f-key-lbl">車検</span>
            <span className="f-key-val">
              {data.shakenMode !== 'date' ? <b className="f-key-txt">{SHAKEN_LABELS[data.shakenMode]}</b> : ym(toWareki(data.shakenExpiry), true)}
            </span>
          </div>
          <div className="f-key">
            <span className="f-key-lbl">走行距離</span>
            <span className="f-key-val">
              {data.mileage !== '' ? (
                <>
                  <b>{fmtNum(data.mileage)}</b><small>千km</small>
                </>
              ) : (
                <span className="f-none">―</span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* ===== サブ写真6枚 ＋ 装備・機能 ===== */}
      <div className="f-mid">
        <div className="f-subs">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Photo key={i} url={photos[i] ?? null} className="f-sub" label={`写真${i}`} />
          ))}
        </div>
        <div className="f-equip">
          <div className="f-sec-h">装備・機能</div>
          <div
            className={`f-tiles${rows >= 5 ? ' small' : ''}`}
            style={{ '--cols': cols, '--rows': rows } as React.CSSProperties}
          >
            {items.map((item, i) => {
              const icon = ICON_MAP[item.iconId]!;
              const label = item.label?.trim() ? item.label : icon.label;
              return (
                <div key={i} className="b-tile" style={{ background: iconColor(icon) }}>
                  <FitText max={rows >= 5 ? 9 : cols <= 2 ? 15 : 11.5} min={6} className="b-tile-lbl">{label}</FitText>
                  <div className="b-tile-ico" dangerouslySetInnerHTML={{ __html: iconSvgMarkup(icon) }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===== その他（諸元・状態・コメント・販売店） ===== */}
      <div className="f-foot">
        <div className="f-info">
          {data.flyerComment && (
            <FitText max={15} min={9} className="f-comment">{data.flyerComment}</FitText>
          )}
          <dl className="f-specs">
            {specs.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v || '―'}</dd>
              </div>
            ))}
            <div className="f-wide">
              <dt>保証</dt>
              <dd>{warranty}</dd>
            </div>
          </dl>
          <p className="f-notes">
            ※支払総額には、保険料、税金（いずれも未経過相当含む）、整備費用、登録などに伴う費用等が含まれています。
            ※諸費用は{asOf ? `${asOf.era}${asOf.year}年${asOf.month}月` : '　　年　月'}現在、{data.expensesArea || '　　　'}
            の場合の費用です。お客様の要望に基づく整備やオプションなどの費用は別途申し受けます。
          </p>
        </div>
        {hasShop && (
          <div className="f-shop">
            {data.shopName && <FitText max={22} min={11} className="f-shop-name">{data.shopName}</FitText>}
            {data.shopTel && (
              <FitText max={26} min={12} className="f-shop-tel">
                <span className="f-tel-mark">TEL</span>{data.shopTel}
              </FitText>
            )}
            {data.shopAddress && <div className="f-shop-line">{data.shopAddress}</div>}
            {data.shopHours && <div className="f-shop-line">{data.shopHours}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
