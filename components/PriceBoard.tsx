'use client';

import { BoardData, MAX_EQUIPMENT, SHAKEN_LABELS, equipmentLayout, fmtMan, fmtNum, toWareki, totalPrice } from '@/lib/board';
import { CAR_SVG, ICON_MAP, iconColor, iconSvgMarkup } from '@/lib/icons';
import FitNumber from './FitNumber';
import FitText from './FitText';

/* ボードの実寸（A4横 @96dpi。2ページ目にはみ出さないよう端数を切り捨て） */
export const BOARD_W = 1122;
export const BOARD_H = 793;

/** 表示名の最大文字サイズ（並べ方ごと） */
function tileLabelMax(cols: number, rows: number): number {
  if (rows === 1) return 24;
  if (rows === 2 && cols === 7) return 17;
  if (rows === 2) return 14;
  return 12.5;
}

function Check({ on }: { on: boolean }) {
  return (
    <span className={`b-check${on ? ' on' : ''}`}>
      {on && (
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3.5 10.5l4.5 4.5 8.5-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

function Circ({ on, children }: { on: boolean; children: React.ReactNode }) {
  return <span className={on ? 'b-circ on' : 'b-circ'}>{children}</span>;
}

function Spec({ label, value, unit, className = '' }: { label: string; value: string; unit?: string; className?: string }) {
  return (
    <div className={`b-spec ${className}`}>
      <span className="b-lbl">●{label}</span>
      <FitText max={22} className="b-spec-val">{value}</FitText>
      {unit && <span className="b-unit">{unit}</span>}
    </div>
  );
}

const CalendarIcon = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6">
    <rect x="4" y="7" width="24" height="21" rx="2" />
    <path d="M4 13h24M10 4v6M22 4v6" />
    <path d="M9 18h3M15 18h3M21 18h3M9 23h3M15 23h3" strokeWidth="2.2" />
  </svg>
);

const GaugeIcon = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
    <path d="M4 24a12 12 0 0 1 24 0" />
    <path d="M16 24l6-7" />
    <path d="M7 15l2 1.5M16 11v2.5M25 15l-2 1.5" />
  </svg>
);

export default function PriceBoard({ data }: { data: BoardData }) {
  const total = totalPrice(data);
  const asOf = toWareki(data.expensesAsOf);
  const first = toWareki(data.firstReg);
  const shaken = toWareki(data.shakenExpiry);

  const items = data.equipment.slice(0, MAX_EQUIPMENT);
  const { cols, rows } = equipmentLayout(items.length);
  const slots = Array.from({ length: cols * rows }, (_, i) => items[i] ?? null);
  const labelMax = tileLabelMax(cols, rows);

  return (
    <div className={`board${rows >= 3 ? ' dense' : ''}`}>
      <div className="b-kotori">{data.showKotori ? '※自動車公正取引協議会・会員' : ''}</div>

      {/* ===== ヘッダー ===== */}
      <div className="b-head">
        <div className="b-names">
          <div className="b-box b-carname">
            <span className="b-lbl">●車名</span>
            <FitText max={60} className="b-name-val">{data.carName}</FitText>
          </div>
          <div className="b-box b-grade">
            <span className="b-lbl">●グレード</span>
            <FitText max={50} className="b-name-val">{data.grade}</FitText>
          </div>
        </div>
        <div className="b-specs">
          <Spec label="型式" value={data.modelCode} className="s-wide" />
          <Spec label="排気量" value={fmtNum(data.displacement)} unit="cc" />
          <Spec label="ドア数" value={data.doors} unit="ドア" />
          <Spec label="定員" value={data.capacity} unit="名" />
          <Spec label="ミッション" value={data.mission} />
        </div>
      </div>

      {/* ===== 価格 ===== */}
      <div className="b-price">
        <div className="b-sub">
          <span className="b-sub-lbl">車両価格</span>
          <div className="b-sub-box">
            <span className="b-sub-val">{fmtMan(data.vehiclePrice)}</span>
            <span className="b-sub-unit">万円</span>
          </div>
          <span className="b-sub-lbl">諸費用</span>
          <div className="b-sub-box">
            <span className="b-sub-val">{fmtMan(data.expenses)}</span>
            <span className="b-sub-unit">万円</span>
          </div>
          <p className="b-exp-note">
            諸費用は
            {asOf ? (
              <>
                <b>{asOf.era}{asOf.year}</b>年<b>{asOf.month}</b>月
              </>
            ) : (
              '　　年　月'
            )}
            現在、{data.expensesArea || '　　　'}の場合の費用です。お客様の要望に基づく整備やオプションなどの費用は別途申し受けます。
          </p>
        </div>
        {/* 支払総額：横幅いっぱいの赤枠に、金額と「万円（税込）」を並べて強調 */}
        <div className="b-total">
          <div className="b-total-lbl">
            {['支', '払', '総', '額'].map((c) => <span key={c}>{c}</span>)}
          </div>
          <div className="b-total-box">
            {/* 数字の形を測って、枠の縦横いっぱいまで大きく表示 */}
            <FitNumber
              text={fmtMan(total)}
              className="b-total-val"
              unitClassName="b-total-unit"
              gap={14}
              unit={
                <>
                  <span className="b-yen">万円</span>
                  <span className="b-tax">（税込）</span>
                </>
              }
            />
          </div>
        </div>
      </div>
      <div className="b-total-note">
        支払総額には、保険料、税金（いずれも未経過相当含む）、整備費用、登録などに伴う費用等が含まれています
      </div>

      {/* ===== 年式・車検・距離 ===== */}
      <div className="b-panels">
        <div className="b-panel red">
          <div className="b-panel-h"><CalendarIcon />初度登録(検査)年月</div>
          <div className="b-panel-b">
            {first && (
              <>
                <b>{first.era}{first.year}</b><small>年</small><b>{first.month}</b><small>月</small>
              </>
            )}
          </div>
        </div>
        <div className="b-panel blue">
          <div className="b-panel-h"><CalendarIcon />車検証有効期限</div>
          <div className="b-panel-b">
            {data.shakenMode !== 'date' ? (
              <b className="b-panel-txt">{SHAKEN_LABELS[data.shakenMode]}</b>
            ) : (
              shaken && (
                <>
                  <b>{shaken.era}{shaken.year}</b><small>年</small><b>{shaken.month}</b><small>月</small>
                  {shaken.day !== undefined && (
                    <>
                      <b>{shaken.day}</b><small>日</small>
                    </>
                  )}
                </>
              )
            )}
          </div>
        </div>
        <div className="b-panel green">
          <div className="b-panel-h"><GaugeIcon />走行距離数</div>
          <div className="b-panel-b">
            {data.mileage !== '' && (
              <>
                <b>{fmtNum(data.mileage)}</b><small>千km</small>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ===== 状態・保証 ===== */}
      <div className="b-conds">
        <div className="b-cond c1">
          <div className="b-line">
            <span>●使用者の定期点検整備記録簿</span>
            <span className="b-opts"><Circ on={data.recordBook === '有'}>有</Circ>・<Circ on={data.recordBook === '無'}>無</Circ></span>
          </div>
          <div className="b-small">※定期点検整備の実施状況の確認ができます。</div>
          <div className="b-line b-sep">
            <span>●修復歴</span>
            <span className="b-opts"><Circ on={data.repair === '有'}>有</Circ>・<Circ on={data.repair === '無'}>無</Circ></span>
          </div>
          <div className="b-small">※「有」の場合は車両状態を別途ご確認いただけます。</div>
          <FitText max={13.5} min={8} className="b-line b-sep b-usage">
            <span>●</span>
            <Circ on={data.usage === '自家用'}>自家用</Circ>
            <Circ on={data.usage === '営業用'}>営業用</Circ>
            <Circ on={data.usage === 'レンタカー'}>レンタカー</Circ>
            <Circ on={data.usage === 'その他'}>
              その他（{data.usage === 'その他' ? data.usageOther : '　　'}）
            </Circ>
          </FitText>
        </div>

        <div className="b-cond">
          <div className="b-line"><Check on={data.warranty === '付き'} />保証付き{data.warrantyName && `（${data.warrantyName}）`}</div>
          {data.warranty === '付き' && (
            <>
              {data.warrantyContent && <div className="b-w-content">・保証内容 <b>{data.warrantyContent}</b></div>}
              {data.warrantyNote && <div className="b-small pre">{data.warrantyNote}</div>}
            </>
          )}
          <div className="b-line b-push"><Check on={data.warranty === 'なし'} />保証なし</div>
        </div>

        <div className="b-cond">
          <div className="b-line"><Check on={data.inspection === '付き'} />定期点検整備付き</div>
          <div className="b-line b-gap"><Check on={data.inspection === 'なし'} />定期点検整備なし</div>
          <div className="b-small b-indent">（要整備箇所あり）</div>
          <div className="b-small b-push">※車両の状態により、定期点検整備を実施しない場合があります。</div>
        </div>

        <div className="b-cond">
          <div className="b-line"><Check on={data.recycle === '預託済'} />リサイクル料金預託済</div>
          <div className="b-small">※上記は紙面作成時点のリサイクル料金の追加が必要な場合についてのご案内です。</div>
          <div className="b-line b-gap"><Check on={data.recycle === '未預託'} />リサイクル料金未預託</div>
          <div className="b-small">廃棄時にリサイクル料金の支払いが必要になる場合があります。</div>
        </div>
      </div>

      {/* ===== 装備・機能 ===== */}
      <div className="b-equip">
        <div className="b-equip-lbl">
          <span>装備・<br />機能</span>
          <span className="b-equip-car" dangerouslySetInnerHTML={{ __html: CAR_SVG }} />
        </div>
        <div
          className={`b-tiles r${rows}`}
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
        >
          {slots.map((item, i) => {
            const icon = item ? ICON_MAP[item.iconId] : undefined;
            if (!item || !icon) {
              return <div key={i} className={`b-tile empty${data.showEmptySlots ? '' : ' hidden'}`} />;
            }
            const label = item.label?.trim() ? item.label : icon.label;
            return (
              <div key={i} className="b-tile" style={{ background: iconColor(icon) }}>
                <FitText max={labelMax} min={7} className="b-tile-lbl">{label}</FitText>
                <div className="b-tile-ico" dangerouslySetInnerHTML={{ __html: iconSvgMarkup(icon) }} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
