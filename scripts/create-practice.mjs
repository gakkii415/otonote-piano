// Source-preserving conversion only. Never simplify, transpose, quantize or
// reduce polyphony in a supplied score/MIDI to make a difficulty label fit.
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import midiPackage from '@tonejs/midi';
import {measures,graceNotes,pedalBars} from './sources/itomori.mjs';
const {Midi}=midiPackage;
export const PPQ=9600;
const pitch=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);if(!m)throw Error(`Invalid pitch: ${n}`);return (+m[3]+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]])+(m[2]==='#'?1:m[2]==='b'?-1:0);};
const fraction=s=>{const [a,b]=s.split('/').map(Number);return a/(b||1);};
function create(name,bpm,numerator){
 const midi=new Midi();midi.header.fromJSON({...midi.header.toJSON(),ppq:PPQ,name,tempos:[{ticks:0,bpm}],timeSignatures:[{ticks:0,timeSignature:[numerator,4]}]});return midi;
}
function save(id,midi){writeFileSync(`public/midi/${id}.mid`,midi.toArray());console.log(id,midi.tracks.map(t=>t.notes.length),midi.duration.toFixed(3)+' sec');}
// Preserve the original downloadable MIDI byte for byte (including tempo map).
copyFileSync(new URL('./sources/rolling-girl-original.mid',import.meta.url),'public/midi/rolling-girl.mid');
// Online Sequencer uses 4 sequence units per quarter note. Pitch numbers are
// the same as its public MIDI exporter. Programs and velocities follow exporter.
export const programs={0:4,41:0,43:5};
for(const id of ['mitsuha','sparkle']){
 const source=JSON.parse(readFileSync(new URL(`./sources/${id}.json`,import.meta.url)));
 const midi=create(id,source.bpm,source.timeSignature);
 for(const instrument of [...new Set(source.notes.map(n=>n.instrument))].sort((a,b)=>a-b)){
  if(programs[instrument]===undefined)throw Error(`Unmapped piano instrument ${instrument}`);
  // MIDI note-off events cannot identify nested notes of the same pitch on
  // the same channel. Separate only those overlaps into additional lanes;
  // every note, onset, duration and velocity remains unchanged.
  const lanes=[];
  const ordered=source.notes.filter(n=>n.instrument===instrument).sort((a,b)=>a.time-b.time);
  for(const n of ordered){
   let lane=lanes.find(l=>(l.ends.get(n.pitch)??-Infinity)<=n.time);
   if(!lane){const track=midi.addTrack();track.name=`Source piano ${instrument} / voice ${lanes.length+1}`;track.instrument.number=programs[instrument];track.channel=midi.tracks.length-1;lane={track,ends:new Map()};lanes.push(lane);}
   lane.track.addNote({midi:n.pitch,ticks:Math.round(n.time/4*PPQ),durationTicks:Math.round(n.duration/4*PPQ),velocity:Math.min(127,Math.floor(n.volume*50))/127});
   lane.ends.set(n.pitch,n.time+n.duration);
  }
 }
 save(id,midi);
}
if(measures.length!==67)throw Error('Incomplete score transcription');
const midi=create('Itomori High School / noeli piano score',143,3);
midi.header.keySignatures=[{ticks:0,key:'A',scale:'major'}];
for(const hand of [0,1]){
 const track=midi.addTrack();track.name=hand===0?'Right hand':'Left hand';track.instrument.number=0;
 const notes=[],ties=new Map();
 for(let bar=0;bar<measures.length;bar++){
  let beat=bar*3;
  const grace=hand===0?graceNotes.find(g=>g.bar===bar+1):undefined;
  for(const token of measures[bar][hand].split(' ')){
   const [names,raw]=token.split(':'),tied=raw.endsWith('~'),length=fraction(raw.replace('~',''));
   const staccato=names.includes('!');
   let start=beat,duration=length;
   if(grace&&beat===bar*3){
    grace.pitches.forEach((name,i)=>notes.push({midi:pitch(name),beat:beat+i/16,length:1/16}));
    start+=grace.pitches.length/16;duration-=grace.pitches.length/16;
   }
   if(names!=='r')for(const name of names.replace('!','').split('+')){
    const number=pitch(name),prior=ties.get(number);
    if(prior){prior.length+=length;if(!tied)ties.delete(number);}
    else {const n={midi:number,beat:start,length:duration*(staccato?.5:1)};notes.push(n);if(tied)ties.set(number,n);}
   }
   beat+=length;
  }
  if(Math.abs(beat-(bar+1)*3)>.00001)throw Error(`Bar ${bar+1}, staff ${hand+1}: ${beat-bar*3} beats`);
 }
 if(ties.size)throw Error('Unresolved score ties');
 for(const n of notes)track.addNote({midi:n.midi,ticks:Math.round(n.beat*PPQ),durationTicks:Math.round(n.length*PPQ),velocity:.7});
 // Keep notated pedal sections in the downloadable MIDI. Pedale simile is
 // interpreted as a pedal change at each bar; unmeasured rubato is not invented.
 for(const bar of pedalBars){
  if(!pedalBars.includes(bar-1)||bar<33){track.addCC({number:64,ticks:(bar-1)*3*PPQ,value:1});}
  if(!pedalBars.includes(bar+1)||bar<32){track.addCC({number:64,ticks:bar*3*PPQ-1,value:0});}
 }
}
save('itomori',midi);
