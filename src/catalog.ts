import { BUILTINS } from './music';
export type SearchResult={id:string;title:string;displayTitle?:string;artist?:string;transcriber:string;hasMidi:boolean;source:string;file:string;pdf:string|null;verifiedHands?:boolean;aliases?:string[]};
let pending:Promise<{results:SearchResult[]}>|null=null;
const normalize=(text:string)=>text.normalize('NFKC').toLowerCase().replace(/を?(弾いてみたい|弾きたいです|弾きたい|練習したい|探して|ピアノ|のmidi|ください)|[「」『』]/g,'').trim();
export async function searchCatalog(query:string){
 if(!pending)pending=fetch('./catalog.json').then(async r=>{if(!r.ok)throw new Error('曲のカタログを読み込めませんでした。再度お試しください。');return r.json();}).catch(e=>{pending=null;throw e;});
 const data=await pending,q=normalize(query),tokens=q.split(/\s+/).filter(Boolean);
 if(!tokens.length)return [];
 const joy=BUILTINS.find(s=>s.id==='joy')!;
 const entries:SearchResult[]=[...data.results,{id:joy.id,title:joy.title,artist:joy.artist,transcriber:'練習用アレンジ',hasMidi:true,source:'',file:joy.file.replace(/^\.\//,''),pdf:null,verifiedHands:true,aliases:['よろこびの歌','喜びの歌','ode to joy','ベートーヴェン']}];
 return entries.filter(item=>{const value=normalize([item.title,item.displayTitle,item.artist,...(item.aliases||[])].filter(Boolean).join(' '));return tokens.every(token=>value.includes(token));});
}
