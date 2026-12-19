import { copyFileSync } from 'node:fs';
const out = new URL('../承典家族資產傳承顧問-Dashboard.html', import.meta.url);
copyFileSync(new URL('../dist-single/index.html', import.meta.url), out);
console.log('單一 HTML 已輸出：承典家族資產傳承顧問-Dashboard.html');
