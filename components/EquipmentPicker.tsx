'use client';

import { useMemo, useState } from 'react';
import { EquipmentItem, MAX_EQUIPMENT } from '@/lib/board';
import { ICONS, ICON_CATEGORIES, ICON_MAP, IconCategoryId, IconDef, MAIN_ICON_IDS, iconColor, iconSvgMarkup } from '@/lib/icons';

interface Props {
  value: EquipmentItem[];
  onChange: (next: EquipmentItem[]) => void;
}

const MAIN_SET = new Set(MAIN_ICON_IDS);
const MAIN_ICONS = MAIN_ICON_IDS.map((id) => ICON_MAP[id]).filter(Boolean);
const DETAIL_ICONS = ICONS.filter((i) => !MAIN_SET.has(i.id));

export default function EquipmentPicker({ value, onChange }: Props) {
  const [cat, setCat] = useState<IconCategoryId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);

  const selectedIds = new Set(value.map((v) => v.iconId));
  const full = value.length >= MAX_EQUIPMENT;
  const q = query.trim().replace(/\s/g, '').toLowerCase();

  const searchResults = useMemo(
    () => (q ? ICONS.filter((i) => i.label.replace(/\n/g, '').toLowerCase().includes(q)) : []),
    [q],
  );
  const detailFiltered = useMemo(() => DETAIL_ICONS.filter((i) => cat === 'all' || i.cat === cat), [cat]);
  const detailSelectedCount = value.filter((v) => !MAIN_SET.has(v.iconId)).length;

  const toggle = (iconId: string) => {
    if (selectedIds.has(iconId)) onChange(value.filter((v) => v.iconId !== iconId));
    else if (!full) onChange([...value, { iconId }]);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next);
  };

  const setLabel = (idx: number, label: string) => {
    onChange(value.map((v, i) => (i === idx ? { ...v, label } : v)));
  };

  const grid = (icons: IconDef[]) => (
    <div className="palette">
      {icons.map((icon) => {
        const on = selectedIds.has(icon.id);
        return (
          <button
            key={icon.id}
            type="button"
            className={`pal-tile${on ? ' on' : ''}`}
            style={{ background: iconColor(icon) }}
            onClick={() => toggle(icon.id)}
            disabled={!on && full}
            title={icon.label.replace(/\n/g, '')}
            aria-pressed={on}
          >
            <span className="pal-lbl">{icon.label}</span>
            <span className="pal-ico" dangerouslySetInnerHTML={{ __html: iconSvgMarkup(icon) }} />
            {on && <span className="pal-check">✓</span>}
          </button>
        );
      })}
      {icons.length === 0 && <p className="hint">該当する装備がありません。</p>}
    </div>
  );

  return (
    <div className="equip-picker">
      {/* 選択中の装備 */}
      {value.length === 0 ? (
        <p className="hint empty-sel">まだ選択されていません。下の「主要装備」から選んでください。</p>
      ) : (
        <ol className="selected">
          {value.map((item, idx) => {
            const icon = ICON_MAP[item.iconId];
            if (!icon) return null;
            return (
              <li key={item.iconId}>
                <span className="sel-no">{idx + 1}</span>
                <span className="sel-ico" style={{ background: iconColor(icon) }} dangerouslySetInnerHTML={{ __html: iconSvgMarkup(icon) }} />
                <textarea
                  rows={2}
                  value={item.label ?? icon.label}
                  onChange={(e) => setLabel(idx, e.target.value)}
                  aria-label="表示名"
                  title="表示名（改行できます）"
                />
                <div className="sel-btns">
                  <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="前へ">↑</button>
                  <button type="button" onClick={() => move(idx, 1)} disabled={idx === value.length - 1} aria-label="後ろへ">↓</button>
                  {item.label !== undefined && item.label !== icon.label && (
                    <button type="button" onClick={() => setLabel(idx, icon.label)} title="表示名を元に戻す">元</button>
                  )}
                  <button type="button" className="danger" onClick={() => toggle(item.iconId)} aria-label="外す">✕</button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <input
        type="search"
        className="icon-search"
        placeholder="装備名で検索（主要・細かい装備の両方から探します）"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {full && <p className="hint warn">上限の{MAX_EQUIPMENT}個に達しています。追加するには先にどれかを外してください。</p>}

      {q ? (
        <>
          <h3 className="pal-head">検索結果（{searchResults.length}件）</h3>
          {grid(searchResults)}
        </>
      ) : (
        <>
          {/* 主要装備：常に表示 */}
          <h3 className="pal-head">主要装備</h3>
          {grid(MAIN_ICONS)}

          {/* 細かい装備：普段は折りたたみ */}
          <div className={`detail-box${detailOpen ? ' open' : ''}`}>
            <button type="button" className="detail-toggle" onClick={() => setDetailOpen((o) => !o)} aria-expanded={detailOpen}>
              <span className="detail-arrow">{detailOpen ? '▼' : '▶'}</span>
              細かい装備から選ぶ（{DETAIL_ICONS.length}項目）
              {detailSelectedCount > 0 && <span className="detail-badge">{detailSelectedCount}個選択中</span>}
            </button>
            {detailOpen && (
              <div className="detail-body">
                <div className="cat-tabs">
                  <button type="button" className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')}>すべて</button>
                  {ICON_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={cat === c.id ? 'on' : ''}
                      style={{ '--cat': c.color } as React.CSSProperties}
                      onClick={() => setCat(c.id)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
                {grid(detailFiltered)}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
