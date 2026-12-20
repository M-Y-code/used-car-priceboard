// ビルド結果の index.html を分かりやすい名前に変える
import { renameSync } from 'node:fs';
const dir = new URL('./dist/', import.meta.url);
renameSync(new URL('index.html', dir), new URL('プライスボード.html', dir));
console.log('作成しました: desktop/dist/プライスボード.html');
