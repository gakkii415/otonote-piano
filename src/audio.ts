const SAMPLES=['A1','C2','Ds2','Fs2','A2','C3','Ds3','Fs3','A3','C4','Ds4','Fs4','A4','C5','Ds5','Fs5','A5','C6','Ds6','Fs6','A6','C7'];
const pitch=(n:string)=>({C:0,D:2,F:5,A:9}[n[0]]!+(n.includes('s')?1:0)+12*(Number(n.at(-1))+1));
export class PianoAudio{
 ctx:AudioContext|null=null;gain:GainNode|null=null;buffers=new Map<number,AudioBuffer>();active=new Set<AudioBufferSourceNode|OscillatorNode>();ready=false;loading:Promise<void>|null=null;
 async init(){
  if(!this.ctx){this.ctx=new AudioContext();this.gain=this.ctx.createGain();this.gain.gain.value=0.65;this.gain.connect(this.ctx.destination);}
  await this.ctx.resume();if(this.ready)return;
  if(!this.loading)this.loading=(async()=>{try{await Promise.all(SAMPLES.map(async n=>{const r=await fetch(`./audio/${n}.mp3`);if(!r.ok)throw new Error('ピアノ音源を読み込めませんでした。');const b=await this.ctx!.decodeAudioData(await r.arrayBuffer());this.buffers.set(pitch(n),b);}));this.ready=true;}catch(e){this.loading=null;throw e;}})();
  await this.loading;
 }
 volume(value:number){if(this.gain)this.gain.gain.value=value*0.8;}
 stop(){for(const source of this.active){try{source.stop();}catch{}}this.active.clear();}
 note(midi:number,duration:number,velocity:number,delay=0){
  if(!this.ready||!this.ctx||!this.gain)return;
  const sample=[...this.buffers.keys()].reduce((a,b)=>Math.abs(a-midi)<Math.abs(b-midi)?a:b);
  const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=this.buffers.get(sample)!;s.playbackRate.value=2**((midi-sample)/12);
  const at=this.ctx.currentTime+Math.max(0,delay),end=at+Math.max(0.025,duration);
  g.gain.setValueAtTime(velocity*0.55,at);g.gain.setValueAtTime(velocity*0.55,end);g.gain.exponentialRampToValueAtTime(0.0001,end+0.18);
  s.connect(g);g.connect(this.gain);s.start(at);s.stop(end+0.2);this.active.add(s);s.onended=()=>{this.active.delete(s);s.disconnect();g.disconnect();};
 }
 click(accent:boolean,delay=0){if(!this.ctx||!this.gain)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime+Math.max(0,delay);o.frequency.value=accent?1250:850;g.gain.setValueAtTime(0.16,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.045);o.connect(g);g.connect(this.gain);o.start(t);o.stop(t+0.05);this.active.add(o);o.onended=()=>{this.active.delete(o);o.disconnect();g.disconnect();};}
}
