import { renameSync, copyFileSync, cpSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
// Pages serves main's root. Keep index.html as the canonical, visible version source.
renameSync('dist/app.html','dist/index.html');
mkdirSync('assets',{recursive:true});
for(const old of readdirSync('assets'))if(/^(index|app)-.*\.(js|css)$/.test(old))unlinkSync('assets/'+old);
copyFileSync('dist/index.html','index.html');
for(const name of ['assets','audio','midi'])cpSync('dist/'+name,name,{recursive:true});
if(existsSync('dist/catalog.json'))copyFileSync('dist/catalog.json','catalog.json');
console.log('GitHub Pages用ファイルをルートへ出力しました。');
