import { load } from 'cheerio';
import midiPackage from '@tonejs/midi';
import { writeFileSync, mkdirSync } from 'node:fs';
const {Midi}=midiPackage;
const source='https://ichigos.com/sheets/v';
const html=await(await fetch(source,{signal:AbortSignal.timeout(20000)})).text();
const known={
 '2562':{displayTitle:'ローリンガール',artist:'wowaka',aliases:['ローリンガール','rolling girl','wowaka','まらしぃ'],verifiedHands:true},
 '2854':{displayTitle:'メルト',artist:'ryo',aliases:['メルト','melt','ryo']},
 '1945':{displayTitle:'ダブルラリアット',artist:'アゴアニキ',aliases:['ダブルラリアット','double lariat']}
};
const result=[];mkdirSync('public/midi',{recursive:true});
const pattern=/([^<>\n]+)<br>\s*<i>([^<]+)<\/i>\s*\|([\s\S]*?)(?=<br><br>)/g;
for(const match of html.matchAll(pattern)){
 const instrument=load(match[2]).text().trim();
 if(!/^(for |solo |simplif[i]?ed |simplified )?piano( solo)?\s*$/i.test(instrument))continue;
 const $=load(match[3]),href=$('a').toArray().map(a=>$(a).attr('href')).find(h=>h?.includes('type=midi'));
 if(!href)continue;
 const title=load(match[1]).text().trim(),id=new URL(href,'https://ichigos.com').searchParams.get('id');
 try{
  const response=await fetch(new URL(href,'https://ichigos.com'),{signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw new Error('HTTP '+response.status);
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(bytes.length>4*1024*1024||Buffer.from(bytes.subarray(0,4)).toString()!=='MThd')throw new Error('invalid MIDI');
  const midi=new Midi(bytes),tracks=midi.tracks.filter(t=>t.notes.length);
  if(!tracks.length||tracks.length>2||tracks.some(t=>t.instrument.family!=='piano'||t.instrument.percussion))continue;
  const file=id==='2562'?'midi/rolling-girl.mid':`midi/ichigo-${id}.mid`;
  writeFileSync('public/'+file,bytes);
  result.push({id,title:title.replace(/ \(Transcribed by .*\)$/,''),transcriber:title.match(/Transcribed by (.*)\)$/)?.[1]||'',instrument,hasMidi:true,source,file,pdf:null,duration:midi.duration,notes:tracks.reduce((s,t)=>s+t.notes.length,0),...(known[id]||{})});
 }catch(e){console.warn('Skipped',id,e.message);}
}
if(!result.some(x=>x.id==='2562'))throw new Error('ローリンガールが取得できなかったためカタログは更新しません。');
writeFileSync('public/catalog.json',JSON.stringify({provider:"Ichigo’s Sheet Music",source,updatedAt:new Date().toISOString().slice(0,10),results:result},null,2)+'\n');
console.log(`ピアノ独奏MIDI ${result.length}曲を検証して保存しました。`);
