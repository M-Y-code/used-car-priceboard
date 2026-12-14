'use client';

import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

interface Props {
  text: string;
  /** 数字の右に並べる単位（「万円（税込）」など） */
  unit?: ReactNode;
  className?: string;
  unitClassName?: string;
  /** 数字と単位の間隔(px) */
  gap?: number;
  /** 文字間隔（em。マイナスで詰める） */
  letterSpacing?: number;
}

interface Metrics {
  size: number;
  dy: number;
  inkH: number;
  H: number;
}

let canvas: HTMLCanvasElement | null = null;

/**
 * 数字を枠の縦横いっぱいまで大きく表示する
 *  - 通常の文字サイズ合わせは「行の高さ（上下の余白込み）」で収めるため、数字の見た目は枠の半分程度になる
 *  - ここでは数字そのものの形（インクの範囲）を測り、枠の高さ・幅のどちらかいっぱいになるサイズにする
 */
export default function FitNumber({ text, unit, className = '', unitClassName = '', gap = 10, letterSpacing = -0.02 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const unitRef = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<Metrics | null>(null);
  const [fontsReady, setFontsReady] = useState(0);

  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady((n) => n + 1));
    return () => {
      alive = false;
    };
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (!W || !H || !text) return;
      const cs = getComputedStyle(el);
      canvas ??= document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
      const t = ctx.measureText(text);
      const perPx = (t.width + letterSpacing * 100 * text.length) / 100; // 1pxあたりの幅
      // 上下の位置は数字だけの形で決める（カンマは数字より下に出るので、含めると数字が上に寄って見える）
      const core = text.replace(/[,，.．]/g, '') || text;
      const c = ctx.measureText(core);
      const inkA = c.actualBoundingBoxAscent / 100;
      const inkD = Math.max(0, c.actualBoundingBoxDescent / 100);
      const tailD = Math.max(0, t.actualBoundingBoxDescent / 100 - inkD); // カンマのはみ出し分
      const fA = t.fontBoundingBoxAscent / 100;
      const fD = t.fontBoundingBoxDescent / 100;
      const uw = unitRef.current ? unitRef.current.offsetWidth + gap : 0;
      // 数字を上下中央に置いても、カンマの先が枠の内側に収まる大きさまで（わずかに余白へ入るのは許容）
      const size = Math.max(8, Math.min((W - uw) / perPx, H / (inkA + inkD + 1.8 * tailD)));
      // 行の中央に置いたときの数字の中心を、枠の中央にそろえるためのずれ
      const dy = (-(fA - fD) / 2 + (inkA - inkD) / 2) * size;
      const next = { size, dy, inkH: (inkA + inkD) * size, H };
      setM((prev) =>
        prev && Math.abs(prev.size - next.size) < 0.25 && Math.abs(prev.dy - next.dy) < 0.25 && prev.H === next.H ? prev : next,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text, fontsReady, gap, letterSpacing]);

  return (
    <div ref={box} className={`fitnum ${className}`}>
      <span
        className="fitnum-val"
        style={
          m
            ? { fontSize: m.size, lineHeight: `${m.H}px`, height: m.H, transform: `translateY(${m.dy}px)`, letterSpacing: `${letterSpacing}em` }
            : { visibility: 'hidden' }
        }
      >
        {text}
      </span>
      {unit && (
        <div ref={unitRef} className={`fitnum-unit ${unitClassName}`} style={{ marginLeft: gap, marginBottom: m ? (m.H - m.inkH) / 2 : 0 }}>
          {unit}
        </div>
      )}
    </div>
  );
}
