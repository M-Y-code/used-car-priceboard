import type { Metadata } from 'next';
import { Noto_Sans_JP } from 'next/font/google';
import './globals.css';

const noto = Noto_Sans_JP({
  weight: ['500', '700', '900'],
  subsets: ['latin'],
  preload: false,
  display: 'swap',
  variable: '--font-noto',
});

export const metadata: Metadata = {
  title: '中古車プライスボード作成',
  description: '車両情報を入力して中古車のプライスボードを作成・印刷するアプリ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={noto.variable}>
      <body>{children}</body>
    </html>
  );
}
