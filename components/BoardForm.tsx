'use client';

import { ReactNode } from 'react';
import { BoardData, MAX_EQUIPMENT, fmtMan, totalPrice } from '@/lib/board';
import EquipmentPicker from './EquipmentPicker';
import PhotoPicker from './PhotoPicker';

export type ViewMode = 'board' | 'flyer';

interface Props {
  data: BoardData;
  onChange: (patch: Partial<BoardData>) => void;
  mode: ViewMode;
  photoUrls: (string | null)[];
  onPhotoSet: (slot: number, file: File | null) => Promise<void>;
  onPhotoSwap: (a: number, b: number) => Promise<void>;
}

type StrKey = { [K in keyof BoardData]-?: BoardData[K] extends string ? K : never }[keyof BoardData];

export default function BoardForm({ data, onChange, mode, photoUrls, onPhotoSet, onPhotoSwap }: Props) {
  const text = (k: StrKey, opts: { placeholder?: string; type?: string; inputMode?: 'numeric' | 'decimal'; list?: string } = {}) => (
    <input
      type={opts.type ?? 'text'}
      inputMode={opts.inputMode}
      list={opts.list}
      placeholder={opts.placeholder}
      value={data[k] as string}
      onChange={(e) => onChange({ [k]: e.target.value } as Partial<BoardData>)}
    />
  );

  // ※コンポーネントにすると毎回作り直されて入力欄のフォーカスが外れるため、関数呼び出しにしている
  const radios = <K extends StrKey>(k: K, label: string, options: { v: BoardData[K]; t: string }[], extra?: ReactNode) => (
    <div className="radio-row">
      <span className="radio-title">{label}</span>
      {options.map((o) => (
        <label key={o.v as string}>
          <input type="radio" name={k} checked={data[k] === o.v} onChange={() => onChange({ [k]: o.v } as Partial<BoardData>)} />
          {o.t}
        </label>
      ))}
      {extra}
    </div>
  );

  const total = totalPrice(data);

  return (
    <form className="form" autoComplete="off" onSubmit={(e) => e.preventDefault()}>
      {mode === 'flyer' && (
        <>
          <section>
            <h2>写真（チラシ用）</h2>
            <p className="hint">
              メイン写真は大きく、写真1〜6は下段に並びます。写真はこのブラウザ内に保存されます（保存した車両ごとに記憶）。
            </p>
            <PhotoPicker urls={photoUrls} onSet={onPhotoSet} onSwap={onPhotoSwap} />
          </section>
          <section>
            <h2>チラシの文言</h2>
            <div className="grid2">
              <label className="span2">キャッチコピー（メイン写真の上）{text('flyerCatch', { placeholder: 'ハイブリッドで低燃費！' })}</label>
              <label className="span2">
                おすすめポイント
                <textarea rows={2} value={data.flyerComment} onChange={(e) => onChange({ flyerComment: e.target.value })} />
              </label>
            </div>
          </section>
          <section>
            <h2>据え置きクレジット</h2>
            <label className="check">
              <input type="checkbox" checked={data.showCredit} onChange={(e) => onChange({ showCredit: e.target.checked })} />
              チラシに月々の支払額を表示する
            </label>
            {data.showCredit && (
              <>
                <div className="grid2">
                  <label>月々の支払額（円）{text('creditMonthly', { placeholder: '29800', inputMode: 'numeric' })}</label>
                  <label>初回の支払額（円）{text('creditFirst', { placeholder: '31250', inputMode: 'numeric' })}</label>
                  <label>ボーナス加算額（円・1回）{text('creditBonus', { placeholder: '50000（なしは空欄）', inputMode: 'numeric' })}</label>
                  <label>ボーナス回数{text('creditBonusTimes', { placeholder: '10', inputMode: 'numeric' })}</label>
                  <label>頭金（円）{text('creditDown', { placeholder: '0', inputMode: 'numeric' })}</label>
                  <label>支払回数{text('creditTimes', { placeholder: '60', inputMode: 'numeric' })}</label>
                  <label>最終回・据置額（円）{text('creditResidual', { placeholder: '1671350', inputMode: 'numeric' })}</label>
                  <label>実質年率（%）{text('creditRate', { placeholder: '4.9', inputMode: 'decimal' })}</label>
                  <label>分割払手数料（円）{text('creditFee', { placeholder: '390000', inputMode: 'numeric' })}</label>
                  <label>お支払総額（円）{text('creditTotal', { placeholder: '3931000', inputMode: 'numeric' })}</label>
                  <label className="span2">補足（審査・条件など）{text('creditNote', { placeholder: '※審査の結果、ご希望に添えない場合があります。' })}</label>
                </div>
                <p className="hint">
                  金額はクレジット会社のシミュレーション結果を入力してください（自動計算はしません）。クレジットの広告では、月額と一緒に頭金・支払回数・据置額・実質年率・分割払手数料・お支払総額なども表示する必要があるため、入力した項目はチラシに小さく1行で載ります。実質年率と補足は新規作成時も引き継ぎます。
                </p>
              </>
            )}
          </section>
          <section>
            <h2>販売店情報 <small>新規作成時も引き継ぎます</small></h2>
            <div className="grid2">
              <label>店名{text('shopName', { placeholder: '○○モータース' })}</label>
              <label>電話番号{text('shopTel', { placeholder: '000-000-0000', inputMode: 'numeric' })}</label>
              <label className="span2">住所{text('shopAddress', { placeholder: '○○県○○市○○町1-2-3' })}</label>
              <label className="span2">営業時間・定休日{text('shopHours', { placeholder: '営業 10:00〜19:00／定休日 水曜' })}</label>
            </div>
          </section>
        </>
      )}
      <section>
        <h2>車両情報</h2>
        <div className="grid2">
          <label className="span2">車名{text('carName', { placeholder: 'フリード' })}</label>
          <label className="span2">グレード{text('grade', { placeholder: 'e:HEV AIR EX' })}</label>
          <label>型式{text('modelCode', { placeholder: '6AA-GT7' })}</label>
          <label>排気量（cc）{text('displacement', { placeholder: '1500', inputMode: 'numeric' })}</label>
          <label>ドア数{text('doors', { placeholder: '5', inputMode: 'numeric' })}</label>
          <label>定員（名）{text('capacity', { placeholder: '6', inputMode: 'numeric' })}</label>
          <label className="span2">
            ミッション{text('mission', { placeholder: 'AT/CVT', list: 'missionList' })}
            <datalist id="missionList">
              {['AT/CVT', 'AT', 'CVT', 'MT', '5MT', '6MT'].map((m) => <option key={m} value={m} />)}
            </datalist>
          </label>
        </div>
      </section>

      <section>
        <h2>価格（万円単位で入力）</h2>
        <div className="grid2">
          <label>車両価格（万円）{text('vehiclePrice', { placeholder: '345.8', inputMode: 'decimal' })}</label>
          <label>諸費用（万円）{text('expenses', { placeholder: '8.3', inputMode: 'decimal' })}</label>
          <div className="span2 total-preview">
            支払総額 <b>{total === null ? '—' : fmtMan(total)}</b> 万円（自動計算・税込）
          </div>
          <label>諸費用の基準年月{text('expensesAsOf', { type: 'month' })}</label>
          <label>諸費用の条件{text('expensesArea', { placeholder: '県内登録(届出)で店頭納車' })}</label>
        </div>
      </section>

      <section>
        <h2>年式・車検・走行距離</h2>
        <div className="grid2">
          <label>初度登録年月{text('firstReg', { type: 'month' })}</label>
          <label>走行距離（千km）{text('mileage', { placeholder: '6', inputMode: 'decimal' })}</label>
        </div>
        {radios('shakenMode', '車検証欄', [
          { v: 'date', t: '有効期限' },
          { v: 'two-years', t: '車検2年付き' },
          { v: 'seibi', t: '車検整備渡し' },
          { v: 'none', t: '車検なし' },
        ])}
        {data.shakenMode === 'date' && (
          <div className="grid2 indent">
            <label>
              車検証有効期限
              <input type="date" value={data.shakenExpiry} onChange={(e) => onChange({ shakenExpiry: e.target.value })} />
            </label>
          </div>
        )}
        <p className="hint">日付はカレンダーで入力すると、ボードには和暦（R6年6月 など）で表示されます。</p>
      </section>

      <section>
        <h2>状態・保証</h2>
        {radios('recordBook', '点検整備記録簿', [{ v: '有', t: '有' }, { v: '無', t: '無' }])}
        {radios('repair', '修復歴', [{ v: '有', t: '有' }, { v: '無', t: '無' }])}
        {radios(
          'usage',
          '用途',
          [
            { v: '自家用', t: '自家用' },
            { v: '営業用', t: '営業用' },
            { v: 'レンタカー', t: 'レンタカー' },
            { v: 'その他', t: 'その他' },
          ],
          data.usage === 'その他' && (
            <input className="inline" placeholder="内容" value={data.usageOther} onChange={(e) => onChange({ usageOther: e.target.value })} />
          ),
        )}
        {radios('warranty', '保証', [{ v: '付き', t: '保証付き' }, { v: 'なし', t: '保証なし' }])}
        {data.warranty === '付き' && (
          <div className="grid2 indent">
            <label>保証の名称{text('warrantyName', { placeholder: 'ホッと保証' })}</label>
            <label>保証内容{text('warrantyContent', { placeholder: '12ヶ月または走行距離無制限' })}</label>
            <label className="span2">
              補足
              <textarea rows={2} value={data.warrantyNote} onChange={(e) => onChange({ warrantyNote: e.target.value })} />
            </label>
          </div>
        )}
        {radios('inspection', '定期点検整備', [{ v: '付き', t: '付き' }, { v: 'なし', t: 'なし' }])}
        {radios('recycle', 'リサイクル料金', [{ v: '預託済', t: '預託済' }, { v: '未預託', t: '未預託' }])}
      </section>

      <section>
        <h2>
          装備・機能 <small>{data.equipment.length} / {MAX_EQUIPMENT}</small>
        </h2>
        <p className="hint">
          よく使う装備は「主要装備」にまとめてあります。それ以外は「細かい装備から選ぶ」を開くと選べます。クリックで追加・解除、表示名は自由に書き換えられます（改行もできます）。個数に合わせて1〜3段に自動で並びます。
        </p>
        <EquipmentPicker value={data.equipment} onChange={(equipment) => onChange({ equipment })} />
      </section>

      <section>
        <h2>表示設定</h2>
        <label className="check">
          <input type="checkbox" checked={data.showKotori} onChange={(e) => onChange({ showKotori: e.target.checked })} />
          「自動車公正取引協議会・会員」を表示
        </label>
        <label className="check">
          <input type="checkbox" checked={data.showEmptySlots} onChange={(e) => onChange({ showEmptySlots: e.target.checked })} />
          装備アイコンの空き枠をグレーで表示
        </label>
      </section>
    </form>
  );
}
