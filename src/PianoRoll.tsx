import { useEffect, useRef } from 'react';
import type { Note, Song } from './music';
import { noteName } from './music';
type Props={song:Song;time:number;notes:Note[];labels:boolean;allKeys:boolean;held:Set<number>;onNote:(m:number)=>void};
const black=(m:number)=>[1,3,6,8,10].includes(m%12);
export default function PianoRoll({song,time,notes,labels,allKeys,held,onNote}:Props){
 const canvas=useRef<HTMLCanvasElement>(null),layout=useRef<{m:number;x:number;w:number;black:boolean}[]>([]);
 useEffect(()=>{
  const c=canvas.current!;const ctx=c.getContext('2d')!;
  function draw(){
   const w=c.clientWidth,h=c.clientHeight,dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
   const keyH=104,line=h-keyH,lookahead=3.8,scale=line/lookahead;
   const visibleNotes=notes.length?notes:song.notes;
   let min=allKeys?21:Math.max(21,Math.floor(Math.min(...visibleNotes.map(n=>n.midi))/12)*12);
   let max=allKeys?108:Math.min(108,Math.ceil((Math.max(...visibleNotes.map(n=>n.midi))+1)/12)*12);
   while(black(min))min--;while(black(max))max++;
   const white=[];for(let m=min;m<=max;m++)if(!black(m))white.push(m);
   const kw=w/white.length;layout.current=[];
   for(let m=min;m<=max;m++){const idx=white.filter(n=>n<m).length;layout.current.push({m,x:black(m)?idx*kw-kw*.32:idx*kw,w:black(m)?kw*.64:kw,black:black(m)});}
   const bg=ctx.createLinearGradient(0,0,0,line);bg.addColorStop(0,'#182a29');bg.addColorStop(1,'#233d38');ctx.fillStyle=bg;ctx.fillRect(0,0,w,line);
   for(const k of layout.current){if(k.black){ctx.fillStyle='rgba(0,0,0,.095)';ctx.fillRect(k.x,0,k.w,line);}if(!k.black){ctx.strokeStyle=k.m%12===0?'rgba(233,245,232,.10)':'rgba(233,245,232,.025)';ctx.beginPath();ctx.moveTo(k.x,0);ctx.lineTo(k.x,line);ctx.stroke();}}
   for(let i=0;i<song.bars.length;i++){const y=line-(song.bars[i]-time)*scale;if(y<0||y>line)continue;ctx.strokeStyle='rgba(215,233,217,.12)';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();ctx.font='10px monospace';ctx.fillStyle='#94aaa1';ctx.fillText(String(i+1).padStart(2,'0'),10,y-7);}
   const active=new Map<number,string>();
   const barLabels:{name:string;x:number;y:number;color:string}[]=[];
   for(const n of notes){
    const end=n.time+n.duration;if(end<time||n.time>time+lookahead)continue;
    const k=layout.current.find(k=>k.m===n.midi);if(!k)continue;
    const y=line-(end-time)*scale,bottom=line-(n.time-time)*scale;const color=n.hand==='right'?'#b6d79c':'#e8b19a';
    const x=k.x+1.6,nw=k.w-3.2,top=Math.max(-12,y),nh=Math.max(4,Math.min(line,bottom)-top-2);
    if(bottom>0&&top<line){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,top,nw,nh,Math.min(4,nw/3));ctx.fill();ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x+2,top+2,Math.max(0,nw-4),2);if(labels)barLabels.push({name:noteName(n.midi),x:x+nw/2,y:Math.max(14,Math.min(line-6,bottom-7)),color});}

    if(n.time<=time&&end>time)active.set(n.midi,color);
   }
   // Draw labels last so that short or neighbouring bars never cover the text.
   ctx.save();ctx.font='600 12px sans-serif';ctx.textAlign='center';ctx.lineJoin='round';
   const occupied:{x:number;y:number;half:number}[]=[];
   for(const label of barLabels){
    const half=ctx.measureText(label.name).width/2+2;
    const x=Math.max(half,Math.min(w-half,label.x));
    let y=label.y;
    while(y>28&&occupied.some(p=>Math.abs(p.x-x)<p.half+half&&Math.abs(p.y-y)<15))y-=16;
    occupied.push({x,y,half});
    if(y!==label.y){ctx.strokeStyle=label.color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(label.x,label.y+2);ctx.lineTo(x,y+3);ctx.stroke();}
    ctx.strokeStyle='#182a29';ctx.lineWidth=3;ctx.strokeText(label.name,x,y);
    ctx.fillStyle='#fffdf5';ctx.fillText(label.name,x,y);
   }
   ctx.restore();
   for(const m of held)active.set(m,'#dfdb9c');
   ctx.fillStyle='#adc99b';ctx.shadowColor='#d5eebb';ctx.shadowBlur=12;ctx.fillRect(0,line-2,w,2);ctx.shadowBlur=0;
   for(const isBlack of [false,true])for(const k of layout.current.filter(k=>k.black===isBlack)){
    const color=active.get(k.m),height=k.black?keyH*.61:keyH-5;
    if(k.black){const g=ctx.createLinearGradient(0,line,0,line+height);g.addColorStop(0,color||'#26312e');g.addColorStop(1,color||'#111c18');ctx.fillStyle=g;}
    else ctx.fillStyle=color||'#f4f4eb';
    ctx.beginPath();ctx.roundRect(k.x+.6,line+1,k.w-1.2,height,[0,0,3,3]);ctx.fill();
    if(!k.black){ctx.fillStyle=color?'rgba(25,60,40,.12)':'#d8dcd2';ctx.fillRect(k.x+1,line+height-5,k.w-2,4);}
    if((labels&&!k.black)||k.m%12===0){ctx.fillStyle=k.black?'#a8b3aa':color?'#2a4737':'#7c857c';ctx.font=`${k.m===60?'bold ':''}${Math.max(8,Math.min(10,k.w*.45))}px sans-serif`;ctx.textAlign='center';ctx.fillText(labels?noteName(k.m):'C'+(k.m/12-1),k.x+k.w/2,line+height-14);if(labels&&k.m%12===0){ctx.font='8px sans-serif';ctx.fillText('C'+(k.m/12-1),k.x+k.w/2,line+height-28);}ctx.textAlign='left';}
   }
  }
  draw();const observer=new ResizeObserver(draw);observer.observe(c);return()=>observer.disconnect();
 },[song,time,notes,labels,allKeys,held]);
 return <canvas ref={canvas} className="piano-canvas" aria-label="音符が上から鍵盤へ落ちるピアノロール。緑は右手、オレンジは左手。" onPointerDown={e=>{const c=canvas.current!,r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(y<c.clientHeight-104)return;const key=[...layout.current].sort((a,b)=>Number(b.black)-Number(a.black)).find(k=>x>=k.x&&x<=k.x+k.w&&(!k.black||y<c.clientHeight-104+64));if(key)onNote(key.m);}}/>;
}
