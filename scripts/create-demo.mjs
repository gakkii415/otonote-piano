import midiPackage from '@tonejs/midi';
const { Midi } = midiPackage;
import { writeFileSync } from 'node:fs';
const m=new Midi();m.header.name='Ode to Joy — beginner piano arrangement';m.header.setTempo(88);m.header.timeSignatures.push({ticks:0,timeSignature:[4,4]});
const rh=m.addTrack(),lh=m.addTrack();rh.name='Right hand';lh.name='Left hand';
const melody=[[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[64,1.5],[62,.5],[62,2],[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[62,1.5],[60,.5],[60,2]];
let beat=0;for(const [midi,duration] of melody){rh.addNote({midi,ticks:beat*m.header.ppq,durationTicks:(duration-.08)*m.header.ppq,velocity:.7});beat+=duration;}
const bass=[48,55,48,55,48,55,48,48];bass.forEach((midi,i)=>lh.addNote({midi,ticks:i*4*m.header.ppq,durationTicks:3.75*m.header.ppq,velocity:.55}));
writeFileSync(new URL('../public/midi/ode-to-joy.mid',import.meta.url),Buffer.from(m.toArray()));
