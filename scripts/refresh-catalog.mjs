// Regenerate source-faithful MIDI and compare every source note after decoding.
import './create-practice.mjs';
import assert from 'node:assert/strict';
import midiPackage from '@tonejs/midi';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const {Midi}=midiPackage;
const tupleSort=(a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3];
assert.ok(readFileSync('public/midi/rolling-girl.mid').equals(readFileSync('scripts/sources/rolling-girl-original.mid')),'Rolling Girl must be the unchanged original MIDI');
for(const id of ['mitsuha','sparkle']){
 const source=JSON.parse(readFileSync(`scripts/sources/${id}.json`)),midi=new Midi(readFileSync(`public/midi/${id}.mid`));
 const programs={0:4,41:0,43:5};
 const expected=source.notes.map(n=>[programs[n.instrument],n.pitch,n.time/4,n.duration/4,Math.min(127,Math.floor(n.volume*50))]).sort(tupleSort);
 const actual=midi.tracks.flatMap(t=>t.notes.map(n=>[t.instrument.number,n.midi,n.ticks/midi.header.ppq,n.durationTicks/midi.header.ppq,Math.round(n.velocity*127)])).sort(tupleSort);
 assert.equal(actual.length,expected.length,`${id}: removed/added notes`);
 for(let i=0;i<expected.length;i++){
  for(const j of [0,1,4])assert.equal(actual[i][j],expected[i][j],`${id}: changed program, pitch or velocity at note ${i}`);
  for(const j of [2,3])assert.ok(Math.abs(actual[i][j]-expected[i][j])<=1/midi.header.ppq,`${id}: changed timing at note ${i}: ${actual[i]} vs ${expected[i]}`);
 }
 assert.ok(Math.abs(midi.header.tempos[0].bpm-source.bpm)<.001);
 assert.equal(midi.header.timeSignatures[0].timeSignature[0],source.timeSignature);
 console.log(`${id}: ${expected.length} source notes match (pitch, onset, duration, velocity, tempo, meter)`);
}
const score=new Midi(readFileSync('public/midi/itomori.mid')),ppq=score.header.ppq;
const pitchesAt=(track,beat)=>score.tracks[track].notes.filter(n=>n.ticks===Math.round(beat*ppq)).map(n=>n.midi).sort((a,b)=>a-b);
// Independently checked against the printed score: RH chord, LH octave leap,
// rapid cross-bar run, grace notes, natural F, and tied closing bass.
assert.deepEqual(pitchesAt(0,3),[69,76]);
assert.deepEqual(pitchesAt(1,24),[45]);
assert.deepEqual(pitchesAt(1,25),[57]);
assert.deepEqual(pitchesAt(1,26),[64]);
assert.deepEqual(pitchesAt(0,21),[65,69,71]);
assert.deepEqual(pitchesAt(0,22.5),[65]);
assert.deepEqual(pitchesAt(0,0),[64]);
assert.deepEqual(pitchesAt(0,1/16),[69]);
assert.deepEqual(pitchesAt(0,113.75),[74]);
assert.deepEqual(pitchesAt(0,114),[76]);
assert.deepEqual(pitchesAt(0,114.25),[80]);
assert.deepEqual(pitchesAt(0,114.5),[83]);
const tie=score.tracks[1].notes.find(n=>n.ticks===Math.round((192+2/3)*ppq));
assert.equal(tie.midi,52);assert.equal(tie.durationTicks,Math.round((8+1/3)*ppq));
assert.ok(Math.abs(score.duration-201*60/143)<.001);
console.log('itomori: score chords, accompaniment, accidentals, ornaments, runs and ties verified');
const {results}=JSON.parse(readFileSync('public/catalog.json','utf8'));
for(const source of JSON.parse(readFileSync('scripts/sources/additional-midi.json','utf8'))){
 const entry=results.find(song=>song.id===source.id);
 assert.ok(entry,source.id+' missing from the catalogue');
 const bytes=readFileSync('public/'+entry.file),midi=new Midi(bytes);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),source.sha256,source.id+': changed downloaded MIDI');
 const notes=midi.tracks.flatMap(t=>t.notes);
 assert.equal(notes.length,source.noteCount);
 assert.ok(Math.abs(midi.duration-source.duration)<.001);
 assert.ok(notes.every(n=>n.midi>=21&&n.midi<=108&&n.duration>0),source.id+': notes would be discarded by the player');
 console.log(source.id+': original downloaded bytes, note count, duration and piano range verified');
}
for(const song of results){
 const midi=new Midi(readFileSync('public/'+song.file));
 const tracks=midi.tracks.filter(t=>t.notes.length);
 assert.ok(tracks.length>0&&tracks.every(t=>t.instrument.family==='piano'&&!t.instrument.percussion),song.id+' must contain piano only');
 console.log(song.title,tracks.reduce((n,t)=>n+t.notes.length,0),'notes');
}
