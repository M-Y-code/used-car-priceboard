/*
 * デスクトップ版（オフライン・HTMLファイル1つ）の入り口
 *  - サイト版と同じ components / lib をそのまま使う
 *  - フォント（Noto Sans JP）もファイルの中に埋め込むので、ネットなしで同じ見た目になる
 *  - パスワード画面はない（自分のPCのファイルなので不要）
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/noto-sans-jp';
import '../app/globals.css';
import PriceBoardApp from '../components/PriceBoardApp';

// サイト版では next/font が --font-noto を設定している。同じ名前で埋め込みフォントを指す
document.documentElement.style.setProperty('--font-noto', "'Noto Sans JP Variable'");

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PriceBoardApp showLogout={false} />
  </StrictMode>,
);
