'use client';

import { CSSProperties, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

interface Props {
  /** 最大フォントサイズ(px) */
  max: number;
  /** 最小フォントサイズ(px) */
  min?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** 枠からはみ出さないよう文字サイズを自動で縮める */
export default function FitText({ max, min = 8, className = '', style, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [fontsReady, setFontsReady] = useState(0);

  // Webフォント読み込み後に再計測
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady((n) => n + 1));
    return () => {
      alive = false;
    };
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let size = max;
    el.style.fontSize = `${size}px`;
    while (size > min && (el.scrollWidth > el.clientWidth + 0.5 || el.scrollHeight > el.clientHeight + 0.5)) {
      size -= 1;
      el.style.fontSize = `${size}px`;
    }
  });

  return (
    <div ref={ref} className={`fit ${className}`} style={style} data-f={fontsReady}>
      {children}
    </div>
  );
}
