import { Midi } from '@tonejs/midi';
import { unzipSync, strFromU8 } from 'fflate';
export type Hand='right'|'left';
export type Note={id:number;midi:number;time:number;duration:number;velocity:number;hand:Hand;track:number};
export type SongInfo={id:string;title:string;artist:string;arranger:string;level:string;source?:string;file:string;kind:'rolling'|'joy'|'import';pdf?:string;verifiedHands?:boolean};
export type Song=SongInfo&{notes:Note[];duration:number;bpm:number;bars:number[];beats:number[];tracks:{name:string;hand:Hand}[];warnings:string[];midi:Midi};
export const BUILTINS:SongInfo[]=[
 {id:'rolling-girl',title:'ローリンガール',artist:'wowaka',arranger:'marasy8 / 採譜 chris3169512',level:'原譜：上級',source:'https://ichigos.com/sheets/v',file:'./midi/rolling-girl.mid',kind:'rolling',verifiedHands:true},
 {id:'joy',title:'よろこびの歌',artist:'L. v. Beethoven',arranger:'はじめてのピアノ・練習用アレンジ',level:'はじめて',file:'./midi/ode-to-joy.mid',kind:'joy',verifiedHands:true}
];
export const noteName=(m:number,japanese=true)=> (japanese?['ド','ド♯','レ','レ♯','ミ','ファ','ファ♯','ソ','ソ♯','ラ','ラ♯','シ']:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'])[m%12];
export const clock=(v:number)=>`${Math.floor(Math.max(0,v)/60)}:${String(Math.floor(Math.max(0,v)%60)).padStart(2,'0')}`;
export function parseMidi(data:ArrayBuffer|Uint8Array,info:SongInfo):Song {
 const bytes=data instanceof Uint8Array?data:new Uint8Array(data);
 if(new TextDecoder().decode(bytes.subarray(0,4))!=='MThd')throw new Error('有効なMIDIファイルではありません。ピアノ用の .mid ファイルを選んでください。');
 let midi:Midi;
 try{midi=new Midi(data);}catch(e){throw new Error('MIDIを読み取れませんでした。ファイルが壊れていないか確認してください。');}
 const warnings:string[]=[];
 const tracks=midi.tracks.filter(t=>t.notes.length&&!t.instrument.percussion&&t.instrument.family==='piano');
 if(!tracks.length)throw new Error('ピアノのパートがありません。ピアノ独奏用のMIDIを選んでください。');
 if(tracks.reduce((sum,t)=>sum+t.notes.length,0)>100000)throw new Error('音符の数が多すぎます。10万音以内のMIDIを選んでください。');
 if(midi.tracks.some(t=>t.notes.length&&!tracks.includes(t)))warnings.push('ピアノ以外のパートは読み込みから除外しました。');
 const averages=tracks.map(t=>t.notes.reduce((s,n)=>s+n.midi,0)/t.notes.length);
 const lower=averages.indexOf(Math.min(...averages));
 const descriptors=tracks.map((t,i)=>({name:t.name||`パート ${i+1}`,hand:(info.verifiedHands?(i===0?'right':'left'):(tracks.length>1&&i===lower?'left':'right')) as Hand}));
 if(!info.verifiedHands)warnings.push(tracks.length===1?'左右の手は中央ド（C4）を境に推定しています。設定から変更できます。':'左右の手はパートの音域から推定しています。設定から変更できます。');
 let id=0;
 const notes=tracks.flatMap((t,i)=>t.notes.map(n=>({id:id++,midi:n.midi,time:n.time,duration:n.duration,velocity:n.velocity,track:i,hand:tracks.length===1&&!info.verifiedHands?(n.midi<60?'left':'right') as Hand:descriptors[i].hand}))).filter(n=>Number.isFinite(n.time)&&Number.isFinite(n.duration)&&n.duration>0&&n.midi>=21&&n.midi<=108).sort((a,b)=>a.time-b.time);
 if(!notes.length||notes.length>100000)throw new Error('音符がないか、練習用として大きすぎるデータです。');
 const duration=Math.max(...notes.map(n=>n.time+n.duration));
 if(duration>7200)throw new Error('2時間以内のMIDIを読み込んでください。');
 const endTick=midi.header.secondsToTicks(duration), ppq=midi.header.ppq;
 const sigs=midi.header.timeSignatures.length?midi.header.timeSignatures:[{ticks:0,timeSignature:[4,4]}];
 const bars:number[]=[],beats:number[]=[];
 let tick=0,bar=0;
 while(tick<=endTick&&bar<20000){
  const sig=[...sigs].reverse().find(s=>s.ticks<=tick)||sigs[0];
  const step=ppq*4/sig.timeSignature[1];bars.push(midi.header.ticksToSeconds(tick));
  for(let i=0;i<sig.timeSignature[0];i++)beats.push(midi.header.ticksToSeconds(tick+i*step));
  const next=sigs.find(s=>s.ticks>tick&&s.ticks<tick+step*sig.timeSignature[0]);
  tick=next?.ticks??tick+step*sig.timeSignature[0];bar++;
 }
 bars.push(duration);
 return {...info,notes,duration,bpm:Math.round(midi.header.tempos[0]?.bpm||120),bars:[...new Set(bars)].sort((a,b)=>a-b),beats,tracks:descriptors,warnings,midi};
}
export async function parseUpload(file:File):Promise<Song>{
 if(file.size>4*1024*1024)throw new Error('4MB以下のMIDIまたはMusicXMLを選んでください。');
 const data=new Uint8Array(await file.arrayBuffer());
 const info:SongInfo={id:crypto.randomUUID(),title:file.name.replace(/\.(mid|midi|musicxml|xml|mxl)$/i,''),artist:'マイピアノ譜',arranger:'読み込んだファイル',level:'難易度未確認',file:'',kind:'import'};
 if(/\.midi?$/i.test(file.name))return parseMidi(data,info);
 let xml:string;
 if(/\.mxl$/i.test(file.name)){
  const files=unzipSync(data,{filter:f=>f.originalSize<8*1024*1024});
  const container=files['META-INF/container.xml'];
  const filename=container?new DOMParser().parseFromString(strFromU8(container),'text/xml').querySelector('rootfile')?.getAttribute('full-path'):undefined;
  const chosen=filename&&files[filename]?filename:Object.keys(files).find(n=>/\.(xml|musicxml)$/i.test(n)&&!n.startsWith('META-INF'));
  if(!chosen)throw new Error('MXL内に楽譜が見つかりません。');xml=strFromU8(files[chosen]);
 }else if(/\.(xml|musicxml)$/i.test(file.name))xml=new TextDecoder().decode(data);
 else throw new Error('MIDI（.mid）またはMusicXML（.musicxml / .mxl）を選んでください。PDF・画像の譜面は、このチャットで曲の追加をご依頼ください。');
 const {midi,warnings}=musicXmlToMidi(xml);
 const song=parseMidi(midi.toArray(),{...info,verifiedHands:true});song.warnings.push(...warnings);return song;
}
export function musicXmlToMidi(xml:string){
 const doc=new DOMParser().parseFromString(xml,'text/xml');
 if(doc.querySelector('parsererror')||!doc.querySelector('score-partwise'))throw new Error('有効なMusicXML（score-partwise）ではありません。');
 if(doc.querySelector('repeat, ending, sound[da-capo], sound[dal-segno]'))throw new Error('繰り返し記号のあるMusicXMLです。楽譜ソフトで繰り返しを展開してMIDIを書き出すか、このチャットで変換をご依頼ください。');
 const midi=new Midi();midi.header.setTempo(120);
 const right=midi.addTrack(),left=midi.addTrack();right.name='Right hand';left.name='Left hand';
 const warnings:string[]=[];const ties=new Map<string,{midi:number;ticks:number;durationTicks:number;velocity:number}>();
 let count=0;
 for(const part of doc.querySelectorAll('score-partwise > part')){
  const def=[...doc.querySelectorAll('score-part')].find(p=>p.id===part.id);
  const program=Number(def?.querySelector('midi-program')?.textContent||1);
  if(program>8)continue;
  let divisions=1,cursor=0,lastStart=0,barEnd=0;
  for(const measure of part.querySelectorAll(':scope > measure')){
   cursor=barEnd;
   for(const el of measure.children){
    if(el.tagName==='attributes'){
     divisions=Number(el.querySelector('divisions')?.textContent||divisions);
     const beats=Number(el.querySelector('time > beats')?.textContent),unit=Number(el.querySelector('time > beat-type')?.textContent);
     if(beats&&unit)midi.header.timeSignatures.push({ticks:cursor,timeSignature:[beats,unit]});
    }else if(el.tagName==='direction'){
     const tempo=Number(el.querySelector('sound')?.getAttribute('tempo')||el.querySelector('per-minute')?.textContent);
     if(tempo>0)midi.header.tempos.push({ticks:cursor,bpm:tempo});
    }else if(el.tagName==='backup'||el.tagName==='forward')cursor+=(el.tagName==='backup'?-1:1)*Number(el.querySelector('duration')?.textContent||0)/divisions*midi.header.ppq;
    else if(el.tagName==='note'){
     if(el.querySelector('grace')){if(!warnings.includes('装飾音は省略しています。'))warnings.push('装飾音は省略しています。');continue;}
     const duration=Number(el.querySelector('duration')?.textContent||0)/divisions*midi.header.ppq;
     const start=el.querySelector('chord')?lastStart:cursor;
     const pitch=el.querySelector('pitch');
     if(pitch&&duration>0){
      const offsets:Record<string,number>={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
      const number=(Number(pitch.querySelector('octave')?.textContent)+1)*12+offsets[pitch.querySelector('step')?.textContent||'C']+Number(pitch.querySelector('alter')?.textContent||0);
      const staff=Number(el.querySelector('staff')?.textContent||1),track=staff===2?left:right;
      const key=`${part.id}-${staff}-${el.querySelector('voice')?.textContent}-${number}`;
      const prev=ties.get(key),stop=el.querySelector('tie[type="stop"]'),startTie=el.querySelector('tie[type="start"]');
      if(stop&&prev){prev.durationTicks+=duration;if(!startTie){track.addNote(prev);ties.delete(key);}}
      else {const note={midi:number,ticks:Math.round(start),durationTicks:Math.round(duration),velocity:0.7};if(startTie)ties.set(key,note);else track.addNote(note);}
      count++;
     }
     if(!el.querySelector('chord')){lastStart=start;cursor+=duration;}barEnd=Math.max(barEnd,cursor);
    }
   }
  }
 }
 if(!count)throw new Error('ピアノの音符を読み取れませんでした。');
 if(ties.size)throw new Error('つながりを解決できないタイがあります。楽譜ソフトからMIDIを書き出してください。');
 midi.header.tempos.sort((a,b)=>a.ticks-b.ticks);midi.header.update();return {midi,warnings};
}
