import React,{ useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {createRoot} from 'react-dom/client';
import { ArrowDown, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, ChevronDown, CircleHelp, Download, ExternalLink, FileMusic, Headphones, KeyboardMusic, Library, LoaderCircle, Maximize2, Music2, Pause, Play, Plus, Repeat2, RotateCcw, Search, Settings2, SlidersHorizontal, Sparkles, Timer, Upload, Volume2, VolumeX, X } from 'lucide-react';
import {BUILTINS,clock,parseMidi,parseUpload,type Hand,type Song,type SongInfo} from './music';
import {PianoAudio} from './audio';
import PianoRoll from './PianoRoll';
import './style.css';
import {searchCatalog,type SearchResult} from './catalog';
const audio=new PianoAudio();
function App(){
 const [song,setSong]=useState<Song|null>(null),[library,setLibrary]=useState<SongInfo[]>(BUILTINS),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [playing,setPlaying]=useState(false),[time,setTime]=useState(0),[speed,setSpeed]=useState(.5),[hand,setHand]=useState<'both'|Hand>('right'),[labels,setLabels]=useState(true),[allKeys,setAllKeys]=useState(false);
 const [volume,setVolume]=useState(.7),[metronome,setMetronome]=useState(false),[countIn,setCountIn]=useState(true),[loop,setLoop]=useState(false),[fromBar,setFromBar]=useState(1),[toBar,setToBar]=useState(4),[epoch,setEpoch]=useState(0);
 const [modal,setModal]=useState<'search'|'help'|'settings'|null>(null),[query,setQuery]=useState(''),[results,setResults]=useState<SearchResult[]|null>(null),[searching,setSearching]=useState(false),[searchError,setSearchError]=useState('');
 const [held,setHeld]=useState<Set<number>>(new Set()),[midiStatus,setMidiStatus]=useState('電子ピアノを接続'),[waitMode,setWaitMode]=useState(false),[waiting,setWaiting]=useState<number[]>([]),[sessionSeconds,setSessionSeconds]=useState(0);
 const current=useRef(0),fileInput=useRef<HTMLInputElement>(null),piano=useRef<HTMLElement>(null),notesHeld=useRef(new Set<number>()),midiAccess=useRef<any>(null),searchId=useRef(0),loadId=useRef(0);
 const imports=useRef(new Map<string,Song>()),gate=useRef(-Infinity),waitingRef=useRef<number[]>([]),started=useRef(false);
 const stop=useCallback(()=>{setPlaying(false);audio.stop();},[]);
 const seek=useCallback((t:number)=>{audio.stop();current.current=t;setTime(t);gate.current=t-.03;waitingRef.current=[];setWaiting([]);setEpoch(n=>n+1);},[]);
 const useSong=useCallback((s:Song)=>{stop();setSong(s);setHand('right');setSpeed(.5);setFromBar(1);setToBar(Math.min(4,s.bars.length-1));setLoop(false);seek(0);setModal(null);setError('');},[stop,seek]);
 const loadSong=useCallback(async(info:SongInfo)=>{const id=++loadId.current;stop();setLoading(true);setError('');try{const saved=imports.current.get(info.id);let s:Song;if(saved)s=saved;else{const r=await fetch(info.file);if(!r.ok)throw new Error('曲を読み込めませんでした。もう一度お試しください。');s=parseMidi(await r.arrayBuffer(),info);}if(loadId.current!==id)return;useSong(s);return true;}catch(e){if(loadId.current===id)setError(e instanceof Error?e.message:String(e||'処理に失敗しました。もう一度お試しください。'));}finally{if(loadId.current===id)setLoading(false);}},[stop,useSong]);
 useEffect(()=>{loadSong(BUILTINS[0]);},[loadSong]);
 useEffect(()=>{audio.volume(volume);},[volume]);
 const notes=useMemo(()=>song?.notes.filter(n=>hand==='both'||n.hand===hand)||[],[song,hand]);
 const maxBar=Math.max(1,(song?.bars.length||2)-1),bar=Math.min(maxBar,Math.max(1,song?.bars.findIndex(t=>t>Math.max(0,time))||1));
 const loopStart=song?.bars[fromBar-1]||0,loopEnd=song?.bars[toBar]||song?.duration||0;
 useEffect(()=>{
  if(!playing||!song)return;
  let raf=0,last=performance.now(),lastUI=0;const scheduled=new Set<number>(),beats=new Set<number>();
  let resume=true;
  const frame=(now:number)=>{
   const delta=Math.min((now-last)/1000,.15);last=now;
   let next=current.current+delta*speed;
   if(waitMode&&current.current>=0){
    if(waitingRef.current.length){next=current.current;}
    else{const target=notes.find(n=>n.time>gate.current+.015&&n.time<=next+.01);if(target){const chord=notes.filter(n=>Math.abs(n.time-target.time)<.025).map(n=>n.midi);const missing=[...new Set(chord)].filter(n=>!notesHeld.current.has(n));gate.current=target.time;if(missing.length){next=target.time;waitingRef.current=missing;setWaiting(missing);}}}
   }
   if(loop&&next>=loopEnd){next=loopStart;audio.stop();scheduled.clear();beats.clear();gate.current=loopStart-.03;waitingRef.current=[];setWaiting([]);resume=true;}
   if(next>=song.duration){current.current=song.duration;setTime(song.duration);setPlaying(false);audio.stop();return;}
   current.current=next;
   const horizon=next+(waitMode?0:.1*speed),limit=loop?loopEnd:song.duration;
   for(const n of notes){if(n.time>horizon)break;if(n.time>=limit||scheduled.has(n.id))continue;
    const audible=n.time>=next-.04||(resume&&n.time<=next&&n.time+n.duration>next);
    if(audible){audio.note(n.midi,Math.min(n.duration-Math.max(0,next-n.time),limit-Math.max(next,n.time))/speed,n.velocity,Math.max(0,(n.time-next)/speed));scheduled.add(n.id);}
   }
   if(metronome&&next>=0)for(let i=0;i<song.beats.length;i++){const t=song.beats[i];if(t>horizon)break;if(t>=next-.025&&t<limit&&!beats.has(i)){audio.click(song.bars.some(b=>Math.abs(b-t)<.01),(t-next)/speed);beats.add(i);}}
   if(next<0){const beat=60/song.bpm;for(let i=1;i<=4;i++){const t=-i*beat;if(t>=next-.03&&t<=horizon&&!beats.has(-i)){audio.click(i===4,(t-next)/speed);beats.add(-i);}}}
   resume=false;
   if(now-lastUI>30){setTime(next);lastUI=now;}
   raf=requestAnimationFrame(frame);
  };
  raf=requestAnimationFrame(frame);return()=>{cancelAnimationFrame(raf);audio.stop();};
 },[playing,song,speed,notes,metronome,loop,loopStart,loopEnd,epoch,waitMode]);
 useEffect(()=>{if(!playing)return;const id=setInterval(()=>setSessionSeconds(s=>s+1),1000);return()=>clearInterval(id);},[playing]);
 useEffect(()=>{const hide=()=>{if(document.hidden)stop();};document.addEventListener('visibilitychange',hide);return()=>document.removeEventListener('visibilitychange',hide);},[stop]);
 const togglePlay=useCallback(async()=>{
  if(playing){stop();return;}if(!song||loading)return;
  setError('');try{setLoading(true);await audio.init();audio.volume(volume);if(current.current>=song.duration)seek(loop?loopStart:0);if(loop&&(current.current<loopStart||current.current>=loopEnd))seek(loopStart);if(countIn&&current.current===0)seek(-4*60/song.bpm);started.current=true;setPlaying(true);}catch(e){setError(e instanceof Error?e.message:String(e||'処理に失敗しました。もう一度お試しください。'));}finally{setLoading(false);}
 },[playing,song,loading,stop,volume,seek,loop,loopStart,loopEnd,countIn]);
 const inputNote=useCallback(async(m:number,release=false)=>{
  if(release){notesHeld.current.delete(m);setHeld(new Set(notesHeld.current));return;}
  notesHeld.current.add(m);setHeld(new Set(notesHeld.current));
  if(waitingRef.current.includes(m)){waitingRef.current=waitingRef.current.filter(n=>n!==m);setWaiting([...waitingRef.current]);}
  try{await audio.init();audio.note(m,.45,.8);}catch(e){setError(e instanceof Error?e.message:String(e||'処理に失敗しました。もう一度お試しください。'));}
 },[]);
 useEffect(()=>{
  const keys:Record<string,number>={a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72};
  const event=(e:KeyboardEvent)=>{if((e.target as HTMLElement).closest('input,textarea,select')||modal)return;if(e.code==='Space'){e.preventDefault();if(e.type==='keydown'&&!e.repeat)togglePlay();}else if(keys[e.key.toLowerCase()]&&!e.repeat){inputNote(keys[e.key.toLowerCase()],e.type==='keyup');}};
  const blur=()=>{notesHeld.current.clear();setHeld(new Set());};window.addEventListener('keydown',event);window.addEventListener('keyup',event);window.addEventListener('blur',blur);return()=>{window.removeEventListener('keydown',event);window.removeEventListener('keyup',event);window.removeEventListener('blur',blur);};
 },[modal,togglePlay,inputNote]);
 useEffect(()=>{
  if(!modal)return;const previous=document.activeElement as HTMLElement,dialog=document.querySelector('[role="dialog"]')!;
  const selectors='button:not(:disabled),a[href],input,select';
  const focusables=()=>Array.from(dialog.querySelectorAll<HTMLElement>(selectors));
  if(!dialog.contains(document.activeElement))focusables()[0]?.focus();
  const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setModal(null);if(e.key==='Tab'){const elements=focusables(),first=elements[0],last=elements.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};
  document.addEventListener('keydown',close);return()=>{document.removeEventListener('keydown',close);previous?.focus();};
 },[modal]);
 async function connectMidi(){
  try{const nav=navigator as any;if(!nav.requestMIDIAccess)throw new Error('このブラウザはMIDI接続に対応していません。ChromeまたはEdgeを使ってください。');midiAccess.current=await nav.requestMIDIAccess({sysex:false});const update=()=>{let n=0;for(const input of midiAccess.current.inputs.values()){if(input.state!=='connected')continue;n++;input.onmidimessage=(event:any)=>{const [status,note,velocity]=event.data;if((status&0xf0)===0x90&&velocity>0)inputNote(note);else if((status&0xf0)===0x80||((status&0xf0)===0x90&&velocity===0))inputNote(note,true);};}setMidiStatus(n?`${n}台のピアノに接続済み`:'ピアノ未検出・再接続');};update();midiAccess.current.onstatechange=update;}catch(e){setError(e instanceof Error?e.message:String(e||'処理に失敗しました。もう一度お試しください。'));}
 }
 async function upload(file?:File){if(!file)return;const id=++loadId.current;stop();setLoading(true);setError('');try{const s=await parseUpload(file);if(id!==loadId.current)return;imports.current.set(s.id,s);setLibrary(l=>[...l,s]);useSong(s);}catch(e){setError(e instanceof Error?e.message:String(e||'処理に失敗しました。もう一度お試しください。'));}finally{if(id===loadId.current)setLoading(false);if(fileInput.current)fileInput.current.value='';}}
 async function search(q=query){if(!q.trim())return;setQuery(q);const id=++searchId.current;setSearching(true);setSearchError('');setResults(null);try{const found=await searchCatalog(q);if(id===searchId.current)setResults(found);}catch(e){if(id===searchId.current)setSearchError(e instanceof Error?e.message:String(e||'検索できませんでした。'));}finally{if(id===searchId.current)setSearching(false);}}
 async function importResult(item:SearchResult){if(item.id==='joy'){await loadSong(BUILTINS[1]);return;}if(item.id==='2562'){await loadSong(BUILTINS[0]);return;}const info:SongInfo={id:'ichigo-'+item.id,title:item.displayTitle||item.title,artist:item.artist||'ピアノ独奏',arranger:'採譜 '+item.transcriber,level:'難易度未確認',file:'./'+item.file,source:item.source,pdf:item.pdf||undefined,kind:'import',verifiedHands:item.verifiedHands};if(await loadSong(info))setLibrary(l=>l.some(s=>s.id===info.id)?l:[...l,info]);}
 function exportMidi(){if(!song)return;const blob=new Blob([new Uint8Array(song.midi.toArray())],{type:'audio/midi'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=song.title+'.mid';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
 const openSearch=()=>{stop();setModal('search');};
 return <div className="app" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files[0]);}}>
  <input ref={fileInput} type="file" accept=".mid,.midi,.xml,.musicxml,.mxl" className="sr-only" onChange={e=>upload(e.target.files?.[0])}/>
  <aside className="sidebar">
   <a href="#" className="brand" onClick={e=>{e.preventDefault();setModal(null);}}><span className="brand-icon"><i/><i/><i/></span>otonote<span className="brand-dot">.</span></a>
   <div className="sidebar-caption">小さな一歩が、音になる。</div>
   <nav><button className="nav-item active" onClick={()=>setModal(null)}><KeyboardMusic size={19}/>練習ルーム<span className="tiny-dot"/></button><button className="nav-item" onClick={openSearch}><Library size={19}/>曲を探す<Plus size={15} className="push"/></button></nav>
   <div className="sidebar-label">MY LIBRARY <button aria-label="ライブラリに曲を追加" onClick={openSearch}><Plus size={15}/></button></div>
   <div className="song-list">{library.map(item=><button key={item.id} className={`side-song ${song?.id===item.id?'selected':''}`} onClick={()=>loadSong(item)}><span className={`mini-cover ${item.kind}`}><Music2 size={17}/></span><span><strong>{item.title}</strong><small>{item.artist}</small></span>{song?.id===item.id&&<AudioLines size={16} className="push"/>}</button>)}</div>
   <button className="import-side" onClick={()=>fileInput.current?.click()}><Upload size={16}/> MIDI・楽譜を読み込む</button>
   <div className="sidebar-bottom"><div className="practice-note"><span className="leaf">✳</span><strong>今日は、ひとフレーズから。</strong><p>うまく弾くより、音を楽しもう。<br/>あなたのペースで大丈夫。</p></div><button className="help-button" onClick={()=>setModal('help')}><CircleHelp size={17}/>使い方ガイド<ArrowRight size={15}/></button><div className="personal"><span>Y</span><div>あなたの練習室<small>PERSONAL PIANO SPACE</small></div></div></div>
  </aside>
  <main>
   <header className="topbar"><span><span className="status-dot"/> YOUR PIANO, YOUR PACE</span><button onClick={connectMidi} className={midiStatus.includes('接続済み')?'connected':''}><KeyboardMusic size={16}/><span>{midiStatus}</span><span className="connection-dot"/></button></header>
   <div className="content"><div className="page-heading"><div><div className="eyebrow">LET’S MAKE A LITTLE MUSIC</div><h1>好きな曲を、あなたのペースで。</h1><p>音符を追いかけて、ひとつずつ。今日もピアノを楽しもう。</p></div><div className="session"><Timer size={17}/><div>今回の練習<span>{Math.floor(sessionSeconds/60)}<small>分</small></span></div></div></div>
   {error&&<div role="alert" className="error-banner"><span>{error}</span><button aria-label="エラーを閉じる" onClick={()=>setError('')}><X size={17}/></button></div>}
   <section className="song-heading"><div className={`cover ${song?.kind||'rolling'}`}><span className="cover-orbit orbit-one"/><span className="cover-orbit orbit-two"/><span className="cover-stem"/><Music2 size={29}/><small>PIANO SOLO</small></div><div className="song-details"><div className="song-kicker">NOW PRACTICING <span>ピアノ独奏</span></div><h2>{song?.title||'ピアノを準備しています'}<span className={`level ${song?.kind==='joy'?'easy':''}`}>{song?.level||'読み込み中'}</span></h2><p>{song?.artist||'…'} <span>·</span> {song?.arranger||''}</p></div><button className="change-song" onClick={openSearch}><Search size={16}/>曲を変更<ChevronDown size={14}/></button></section>
   <section className="practice-panel" ref={piano}>
    <div className="roll-toolbar"><div><span className="live-dot"/><strong>ピアノロール</strong><span className="roll-subtitle">落ちてくる音符に合わせて弾こう</span></div><div className="roll-tools"><span className="legend right">右手</span><span className="legend left">左手</span><i/><button aria-label="表示設定" onClick={()=>setModal('settings')}><SlidersHorizontal size={17}/></button><button aria-label="ピアノロールを全画面にする" onClick={()=>{if(document.fullscreenElement)document.exitFullscreen();else piano.current?.requestFullscreen().catch(()=>setError('このブラウザでは全画面表示を利用できません。'));}}><Maximize2 size={17}/></button></div></div>
    <div className="roll-wrap">{song?<PianoRoll song={song} time={time} notes={notes} labels={labels} allKeys={allKeys} held={held} onNote={m=>{inputNote(m);setTimeout(()=>inputNote(m,true),350);}}/>:<div className="roll-loading"><LoaderCircle className="spin"/> 楽曲を読み込み中</div>}<div className="roll-top"><span>{String(bar).padStart(2,'0')} <small>/ {maxBar} 小節</small></span><span><ArrowDown size={11}/>音符が鍵盤に着いたら弾く</span></div>{time<0&&playing&&<div className="count-in"><span>せーの、</span>{Math.ceil(-time/(60/(song?.bpm||120)))}</div>}{waiting.length>0&&waitMode&&<div className="waiting-badge">次の音を弾くと進みます</div>}{loading&&song&&<div className="loading-pill"><LoaderCircle size={15} className="spin"/>ピアノを準備中</div>}</div>
    <div className="transport"><div className="seek-row"><time>{clock(time)}</time><input aria-label="再生位置" type="range" min="0" max={song?.duration||1} step="0.01" value={Math.max(0,time)} onChange={e=>seek(Number(e.target.value))}/><time>{clock(song?.duration||0)}</time></div><div className="transport-row"><div className="transport-left"><button className="icon-button" aria-label="最初に戻る" title="最初に戻る" onClick={()=>seek(loop?loopStart:0)}><RotateCcw size={19}/></button><button aria-label={playing?'一時停止':'再生'} className="play-button" disabled={!song||loading} onClick={togglePlay}>{loading?<LoaderCircle size={22} className="spin"/>:playing?<Pause size={22} fill="currentColor"/>:<Play size={22} fill="currentColor"/>}</button><button className={`icon-button ${loop?'is-on':''}`} aria-label="区間リピート" aria-pressed={loop} title="区間リピート" onClick={()=>setLoop(!loop)}><Repeat2 size={21}/></button><span className="space-tip">space <span>で再生・停止</span></span></div><div className="transport-center"><span className="mini-dot"/> {hand==='right'?'右手':hand==='left'?'左手':'両手'}で練習中 <span className="divider">/</span> {Math.round(speed*100)}% の速さ</div><div className="volume"><button aria-label={volume?'ミュート':'音を出す'} onClick={()=>setVolume(volume?0:.7)}>{volume?<Volume2 size={18}/>:<VolumeX size={18}/>}</button><input aria-label="音量" type="range" min="0" max="1" step=".01" value={volume} onChange={e=>setVolume(Number(e.target.value))}/></div></div></div>
   </section>
   <div className="practice-settings"><section className="setting-card speed-card"><div className="setting-title"><Timer size={16}/><h3>練習の速さ</h3><span>{Math.round((song?.bpm||120)*speed)} BPM</span></div><div className="speed-value">{Math.round(speed*100)}<small>%</small><span>{speed<=.5?'ゆっくり、ていねいに':speed<1?'少しずつ慣れていこう':'原曲のテンポで'}</span></div><input aria-label="練習速度" type="range" min=".25" max="1.25" step=".05" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/><div className="speed-labels"><span>ゆっくり</span><button onClick={()=>setSpeed(1)}>原速 100%</button></div></section>
   <section className="setting-card hand-card"><div className="setting-title"><KeyboardMusic size={16}/><h3>練習する手</h3></div><div className="segmented">{(['both','right','left'] as const).map(h=><button key={h} onClick={()=>setHand(h)} className={hand===h?'selected':''} aria-pressed={hand===h}>{h==='both'?'両手':h==='right'?'右手':'左手'}{hand===h&&<Check size={13}/>}</button>)}</div><div className="setting-foot"><span className={`hand-dot ${hand}`}/>{hand==='right'?'まずはメロディから弾いてみよう':hand==='left'?'伴奏だけをじっくり練習しよう':'ふたつの手で音を重ねよう'}</div></section>
   <section className={`setting-card loop-card ${loop?'enabled':''}`}><div className="setting-title"><Repeat2 size={16}/><h3>くり返し練習</h3><button className={`switch ${loop?'on':''}`} role="switch" aria-checked={loop} aria-label="くり返し練習" onClick={()=>setLoop(!loop)}><span/></button></div><div className="loop-fields"><label><input aria-label="開始小節" type="number" min="1" max={toBar} value={fromBar} onChange={e=>setFromBar(Math.max(1,Math.min(toBar,Number(e.target.value)||1)))}/><span>小節</span></label><ArrowRight size={14}/><label><input aria-label="終了小節" type="number" min={fromBar} max={maxBar} value={toBar} onChange={e=>setToBar(Math.max(fromBar,Math.min(maxBar,Number(e.target.value)||fromBar)))}/><span>小節</span></label></div><div className="setting-foot">好きな区間を、何度でも。</div></section></div>
   <div className="bottom-strip"><div><span className="tip-icon"><Sparkles size={17}/></span><p><strong>小さく区切ると、弾けるようになる。</strong><span>{song?.kind==='rolling'?'この編曲は上級向け。まずは右手・50%速度で、1〜4小節から。':'まずは右手のメロディから。慣れたら左手を合わせてみよう。'}</span></p></div><button onClick={()=>{setHand('right');setSpeed(.5);setFromBar(1);setToBar(Math.min(4,maxBar));setLoop(true);seek(0);}}>4小節から練習<ArrowRight size={14}/></button></div>
   <footer><span>MADE FOR THE JOY OF PLAYING</span><div>{song?.source&&<a href={song.source} target="_blank" rel="noreferrer">楽譜・MIDIの出典<ExternalLink size={11}/></a>}<button onClick={exportMidi} disabled={!song}><Download size={12}/>MIDIを保存</button><button onClick={()=>setModal('settings')}><Settings2 size={12}/>練習設定</button></div></footer>
   </div>
  </main>
  {modal&&<div className="modal-backdrop" onClick={()=>setModal(null)}><section className={`modal ${modal==='search'?'search-modal':''}`} role="dialog" aria-modal="true" aria-label={modal==='search'?'弾きたい曲を探す':modal==='help'?'使い方ガイド':'練習設定'} onClick={e=>e.stopPropagation()}><button className="modal-close" aria-label="閉じる" onClick={()=>setModal(null)}><X size={21}/></button>
   {modal==='search'?<><div className="modal-eyebrow"><Music2 size={17}/> FIND YOUR NEXT SONG</div><h2>次は、何を弾こう？</h2><p>収録済みのピアノ独奏曲から、次の一曲を探そう。</p><form className="search-form" onSubmit={e=>{e.preventDefault();search();}}><Search size={19}/><input autoFocus placeholder="例：ローリンガールを弾きたい" value={query} onChange={e=>setQuery(e.target.value)}/><button disabled={searching||!query.trim()} type="submit">{searching?<LoaderCircle size={16} className="spin"/>:'探す'}</button></form><div className="search-chips">{['ローリンガール','メルト','ダブルラリアット'].map(q=><button key={q} onClick={()=>search(q)}>{q}<ArrowRight size={11}/></button>)}</div><div className="provider-note"><span className="status-dot"/>収録曲を検索 · 配布元：Ichigo’s Sheet Music<span>英語の曲名でも検索できます</span></div>
    {searchError&&<p role="alert" className="error-text">{searchError}</p>}{searching&&<div className="search-state"><LoaderCircle className="spin"/>曲のカタログを読み込み中…</div>}{results&&<div className="search-results">{results.length?<><div className="result-count">{results.length}件のピアノ曲が見つかりました</div>{results.map(item=><div className="search-result" key={item.id}><span className="result-icon"><FileMusic size={22}/></span><div><strong>{item.title}</strong><small>採譜：{item.transcriber||'記載なし'} · {item.hasMidi?'MIDIあり':'PDF楽譜のみ'}</small></div>{item.hasMidi?<button disabled={loading} onClick={()=>importResult(item)}>この曲を練習<ArrowRight size={14}/></button>:<a href={item.pdf||item.source} target="_blank" rel="noreferrer">楽譜を見る<ExternalLink size={13}/></a>}</div>)}</>:<div className="empty-result"><Search size={25}/><h3>まだ収録されていない曲です</h3><p>英語の曲名でも試せます。新しい曲を追加したいときは、<br/>作成を依頼したチャットで「曲名を弾きたい」と伝えてください。</p></div>}</div>}
    {!results&&!searching&&<div className="ready-songs"><div className="sidebar-label">すぐに弾ける曲</div>{BUILTINS.map(s=><button key={s.id} onClick={()=>loadSong(s)}><span className={`mini-cover ${s.kind}`}><Music2 size={19}/></span><div><strong>{s.title}</strong><small>{s.artist} · {s.level}</small></div><Play size={15}/></button>)}</div>}
    <button className="upload-zone" onClick={()=>fileInput.current?.click()}><Upload size={22}/><span><strong>持っているMIDI・ピアノ譜を使う</strong><small>クリック、またはドラッグ＆ドロップ · MIDI / MusicXML / MXL</small></span><Plus size={17}/></button><p className="modal-fine">MusicXMLはMIDIに変換します。PDF・画像はこのチャットで採譜をご依頼ください。<br/>配布元のデータは個人・非商用の練習用です。難易度は編曲によって異なります。</p></>:
    modal==='help'?<><div className="modal-eyebrow"><BookOpen size={17}/> A LITTLE GUIDE</div><h2>ひとつずつ、音にしよう。</h2><div className="guide-step"><b>01</b><div><h3>まずは右手、ゆっくりから。</h3><p>緑の音符は右手、オレンジは左手。音符の下端が鍵盤に着いたら弾き、音符の長さだけ押さえます。</p></div></div><div className="guide-step"><b>02</b><div><h3>4小節を、何度でも。</h3><p>「くり返し練習」で範囲を決めましょう。慣れたら少しずつ速くしたり、両手で弾いてみましょう。</p></div></div><div className="guide-step"><b>03</b><div><h3>好きな曲を、次の一曲に。</h3><p>収録曲を曲名で検索し、そのまま練習できます。未収録の曲やPDF譜からの作成は、このアプリを作ったチャットに曲名を伝えてください。</p></div></div><div className="guide-keyboard"><KeyboardMusic size={22}/><p>電子ピアノをUSBでつなぐと、弾いた音が鍵盤に表示されます。PCの <kbd>A S D F G H J K</kbd> でもド〜ドを弾けます。<br/>Space：再生・停止 / Esc：画面を閉じる</p></div></>:
    <><div className="modal-eyebrow"><Settings2 size={17}/> MAKE IT YOURS</div><h2>弾きやすい練習室に。</h2>{[{label:'音名（ドレミ）を表示',desc:'音符と鍵盤に音名を表示します',value:labels,set:setLabels},{label:'88鍵すべてを表示',desc:'オフにすると練習する手の音域に合わせます',value:allKeys,set:setAllKeys},{label:'メトロノーム',desc:'曲の拍に合わせて音を鳴らします',value:metronome,set:setMetronome},{label:'はじめに4拍カウント',desc:'再生前に手を置く時間をつくります',value:countIn,set:setCountIn},{label:'弾くまで待つ',desc:'USB MIDI・PCキー・画面の鍵盤で入力すると進みます',value:waitMode,set:setWaitMode}].map(o=><label className="option-row" key={o.label}><span><strong>{o.label}</strong><small>{o.desc}</small></span><button role="switch" aria-label={o.label} aria-checked={o.value} className={`switch ${o.value?'on':''}`} onClick={()=>{o.set(!o.value);if(o.label==='弾くまで待つ'){waitingRef.current=[];setWaiting([]);gate.current=current.current-.03;}}}><span/></button></label>)}{song?.warnings.map(w=><p className="import-warning" key={w}>{w}</p>)}{song?.kind==='import'&&song.tracks.map((t,i)=><label key={i} className="option-row"><span>{t.name}</span><select aria-label={`${t.name}の手`} value={t.hand} onChange={e=>{const hand=e.target.value as Hand;setSong({...song,tracks:song.tracks.map((t,j)=>j===i?{...t,hand}:t),notes:song.notes.map(n=>n.track===i?{...n,hand}:n)});}}><option value="right">右手</option><option value="left">左手</option></select></label>)}<p className="modal-fine">音源：Salamander Grand Piano / Alexander Holm（CC BY 3.0）<br/>読み込んだファイルはブラウザ内で処理します。再読み込み時は再度追加してください。</p></>}
  </section></div>}
 </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
