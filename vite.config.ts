import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

export default defineConfig({
 base:'./',
 plugins:[react(),{
  name:'canonical-app-version',
  transformIndexHtml(html){
   const version=readFileSync('index.html','utf8').match(/<!-- app-version:start -->[\s\S]*?<!-- app-version:end -->/)?.[0];
   if(!version)throw new Error('index.html の正式バージョン表示がありません。');
   return html.replace('<!-- APP_VERSION -->',version);
  }
 }],
 build:{rollupOptions:{input:'app.html'}},
 server:{host:'0.0.0.0',port:3001,strictPort:true},
 preview:{host:'0.0.0.0',port:3001,strictPort:true}
});
