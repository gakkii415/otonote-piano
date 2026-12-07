import {readFileSync,writeFileSync} from 'node:fs';
import midiPackage from '@tonejs/midi';
import {melody,bass} from './sources/itomori.mjs';
const {Midi}=midiPackage;
const source=(name)=>JSON.parse(readFileSync(new URL(`./sources/${name}.json`,import.meta.url)));
const pitch=(n)=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return (+m[3]+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]])+(m[2]==='#'?1:m[2]==='b'?-1:0);};
const fold=(p,low,high)=>{while(p<low)p+=12;while(p>high)p-=12;return p;};
function write(name,bpm,timeSig,right,left){
 const midi=new Midi();midi.name=name+' / simplified piano practice';midi.header.setTempo(bpm);midi.header.timeSignatures=[{ticks:0,timeSignature:[timeSig,4]}];
 for(const [hand,notes] of [['Right hand',right],['Left hand',left]]){
  const track=midi.addTrack();track.name=hand;track.instrument.number=0;
  notes.sort((a,b)=>a.beat-b.beat);
  for(let i=0;i<notes.length;i++){
   const n=notes[i],next=notes[i+1]?.beat??Infinity;
   const length=Math.min(n.length,next-n.beat);
   if(length<=0)continue;
   track.addNote({midi:n.pitch,ticks:Math.round(n.beat*midi.header.ppq),durationTicks:Math.max(1,Math.round(length*midi.header.ppq)),velocity:hand==='Right hand'?.78:.55});
  }
 }
 writeFileSync(`public/midi/${name}.mid`,midi.toArray());
 console.log(name,`${bpm} BPM`,midi.tracks.map(t=>t.notes.length),`${midi.duration.toFixed(1)} sec`);
}
// Deterministic piano reduction: keep the highest right-hand voice at each
// eighth-note onset and the lowest available accompaniment tone every two beats.
// Chord doublings, fast ornamental runs, accompaniment arpeggios are removed.
function reduce(notes,{rightFilter,leftFilter,grid=.5,leftGrid=2}){
 const select=(filter,step,high,lo,hi)=>{
  const groups=new Map();
  for(const n of notes.filter(filter)){
   const beat=Math.round(n.beat/step)*step,old=groups.get(beat);
   if(!old||(high?n.pitch>old.pitch:n.pitch<old.pitch))groups.set(beat,{...n,beat});
  }
  const ordered=[...groups.values()].sort((a,b)=>a.beat-b.beat);
  let previousSource,previousPitch;
  return ordered.map(n=>{
   let adjusted=fold(n.pitch,lo,hi);
   if(high&&previousSource!==undefined){
    // Keep small melodic intervals intact, and reduce wide ornamental jumps.
    // A fixed per-note octave fold would turn B3 -> C#4 into B4 -> C#4.
    const interval=n.pitch-previousSource;
    const target=previousPitch+(Math.abs(interval)<=12?interval:0);
    const choices=[];for(let p=lo;p<=hi;p++)if(p%12===n.pitch%12)choices.push(p);
    adjusted=choices.sort((a,b)=>Math.abs(a-target)-Math.abs(b-target))[0];
   }
   previousSource=n.pitch;previousPitch=adjusted;
   return {...n,pitch:adjusted,length:high?Math.max(step,n.length):leftGrid*.9};
  });
 };
 return [select(rightFilter,grid,true,55,88),select(leftFilter,leftGrid,false,48,59)];
}
const original=new Midi(readFileSync(new URL('./sources/rolling-girl-original.mid',import.meta.url)));
const rolling=original.tracks.flatMap((t,track)=>t.notes.map(n=>({pitch:n.midi,beat:n.ticks/original.header.ppq,length:n.durationTicks/original.header.ppq,track})));
write('rolling-girl',104,4,...reduce(rolling,{rightFilter:n=>n.track===0,leftFilter:n=>n.track===1}));
for(const [id,bpm] of [['mitsuha',80],['sparkle',76]]){
 const data=source(id),notes=data.notes.map(n=>({pitch:n.pitch,beat:n.time/4,length:n.duration/4,instrument:n.instrument}));
 const opts=id==='mitsuha'?{rightFilter:n=>n.instrument===41,leftFilter:n=>n.instrument===43}:{rightFilter:n=>n.pitch>=59,leftFilter:n=>n.pitch<59};
 write(id,bpm,4,...reduce(notes,opts));
}
if(melody.length!==67||bass.length!==67)throw Error('Incomplete Itomori transcription');
const rh=[],lh=[];
for(let i=0;i<67;i++){
 let beat=i*3;
 for(const token of melody[i].split(' ')){
  const [name,len]=token.split(':'),length=len?Number(len):1;
  if(name!=='r')rh.push({pitch:pitch(name),beat,length:length*.92});
  beat+=length;
 }
 if(Math.abs(beat-(i+1)*3)>.001)throw Error(`Itomori measure ${i+1} is not 3 beats`);
 if(bass[i]!=='r')lh.push({pitch:fold(pitch(bass[i]),48,59),beat:i*3,length:2.7});
}
write('itomori',108,3,rh,lh);
