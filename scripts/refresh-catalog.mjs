// Curated difficulty is deliberate. Never replace practice arrangements with
// ungraded source MIDIs when refreshing the catalogue.
import './create-practice.mjs';
import midiPackage from '@tonejs/midi';
import {readFileSync} from 'node:fs';
const {Midi}=midiPackage;
const {results}=JSON.parse(readFileSync('public/catalog.json','utf8'));
for(const song of results){
 if(!/^(初級|中級)/.test(song.level))throw Error(`Unreviewed difficulty: ${song.id}`);
 const midi=new Midi(readFileSync('public/'+song.file));
 const tracks=midi.tracks.filter(t=>t.notes.length);
 if(tracks.length!==2||tracks.some(t=>t.instrument.number!==0||t.instrument.percussion))throw Error(`Not a two-hand piano arrangement: ${song.id}`);
 for(const track of tracks){
  const notes=track.notes;
  for(let i=1;i<notes.length;i++)if(notes[i].ticks<notes[i-1].ticks+notes[i-1].durationTicks-1)throw Error(`Overlapping notes: ${song.id}`);
 }
 console.log(song.title,song.level,tracks.reduce((n,t)=>n+t.notes.length,0),'notes');
}
