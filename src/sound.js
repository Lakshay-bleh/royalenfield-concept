/* The thump, made in the browser from one oscillator and a little noise. Nothing recorded. Off until asked for. */
let ctx=null,out=null,noise=null
export const sound={on:false}
function init(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;ctx=new A()
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400
  out=ctx.createGain();out.gain.value=.55;out.connect(lp);lp.connect(comp);comp.connect(ctx.destination)
  const n=ctx.sampleRate,b=ctx.createBuffer(1,n,n),d=b.getChannelData(0);let last=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;last=(last+.06*w)/1.06;d[i]=last*3.2}noise=b;return true}
export function toggle(){if(!ctx&&!init())return false;sound.on=!sound.on;if(sound.on)ctx.resume();else ctx.suspend();return sound.on}
/* one power stroke. k: 0 idle .. 1 flat out. lag: seconds from now */
export function thump(k=0,lag=0){if(!sound.on||!ctx||ctx.state!='running')return;const t=ctx.currentTime+.02+lag
  const o=ctx.createOscillator(),g=ctx.createGain(),f0=62+k*55;o.type='triangle';o.frequency.setValueAtTime(f0*1.9,t);o.frequency.exponentialRampToValueAtTime(f0,t+.03);o.frequency.exponentialRampToValueAtTime(f0*.55,t+.16)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.2-k*.08);o.connect(g);g.connect(out);o.start(t);o.stop(t+.22)
  const s=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),h=ctx.createGain();s.buffer=noise;bp.type='bandpass';bp.frequency.value=240+k*260;bp.Q.value=1.1
  h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(.7,t+.003);h.gain.exponentialRampToValueAtTime(.001,t+.11);s.connect(bp);bp.connect(h);h.connect(out);s.start(t,Math.random()*.8,.13)
  const tk=ctx.createBufferSource(),hp=ctx.createBiquadFilter(),q=ctx.createGain();tk.buffer=noise;hp.type='highpass';hp.frequency.value=3200;q.gain.setValueAtTime(.12,t+.05);q.gain.exponentialRampToValueAtTime(.001,t+.08);tk.connect(hp);hp.connect(q);q.connect(out);tk.start(t+.05,Math.random()*.8,.04)}
/* the kick that does not catch: a dry cough */
export function cough(){if(!sound.on||!ctx||ctx.state!='running')return;const t=ctx.currentTime+.02,s=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),h=ctx.createGain();s.buffer=noise;bp.type='bandpass';bp.frequency.value=160;bp.Q.value=.8
  h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(.5,t+.01);h.gain.exponentialRampToValueAtTime(.001,t+.25);s.connect(bp);bp.connect(h);h.connect(out);s.start(t,Math.random()*.6,.3)}
