export function audio(){
 let ctx,master,fx,background,noise,wind,windGain,on=true,engine,hull,beam,magnet,atmos,rumor,speed,lp
 let chapter=0,where='deck',nextAudio=0,throttle=0
 function atmosphere(zone,index,pace,cut){
  chapter=index;where=zone
  if(!ctx||ctx.state!=='running'||nextAudio>ctx.currentTime)return
  const t=ctx.currentTime
  nextAudio=t+.06
  const transit=zone==='rail'||zone==='truck'||zone==='descent',vacuum=zone==='orbit'||zone==='eva'
  const v=transit?Math.min(1.08,Math.abs(pace)/32):0
  const set=(param,val,k=.12)=>param.setTargetAtTime(val,t,k)
  set(engine.frequency,zone==='truck'?44+v*95:63+v*142)
  set(speed.frequency,zone==='truck'?89+v*192:128+v*279)
  set(hull.gain,transit?.022+v*.031:0)
  set(rumor.frequency,transit?135+v*715:vacuum?174:420)
  set(atmos.gain,transit?.086+v*.17:vacuum?.041:0)
  set(beam.frequency,cut?153+Math.sin(t*22)*16:111)
  set(magnet.gain,cut?.026:0,.04)
  set(windGain.gain,transit?.036:vacuum?.012:where==='pause'?.009:chapter===3?.143:.078)
  set(lp.frequency,chapter===3?1478:chapter===1?710:385)
  if(zone==='rail'&&v>.3&&t>throttle){
    throttle=t+.62/(.16+v)
    rumble(.179,.2,380,131,.013);tone(143,.136,.024,'triangle',88)
  }
 }
 function gain(parent,v){
  const g=ctx.createGain();g.gain.value=v;g.connect(parent);return g
 }
 function tone(f,duration,v=.08,type='sine',to=f,offset=0,dest=fx,attack=.013){
  const t=ctx.currentTime+offset,o=ctx.createOscillator(),g=gain(dest,0)
  o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(to,t+duration)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g);o.start(t);o.stop(t+duration+.04)
 }
 function rumble(length,v,low,high,attack){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=gain(fx,0),t=ctx.currentTime
  src.buffer=noise;src.loop=true;filter.type='lowpass'
  filter.frequency.setValueAtTime(low,t);filter.frequency.exponentialRampToValueAtTime(high,t+length)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+length)
  src.connect(filter).connect(g);src.start(t);src.stop(t+length)
 }
 function init(){
   if(!window.AudioContext)return
   if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
   ctx=new AudioContext()
   const limiter=ctx.createDynamicsCompressor();limiter.connect(ctx.destination)
   master=gain(limiter,0);fx=gain(master,1);background=gain(master,1)
   noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
   const arr=noise.getChannelData(0)
   for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
   wind=ctx.createBufferSource();wind.buffer=noise;wind.loop=true
   hull=gain(background,0);magnet=gain(fx,0)
   function continuous(to,hz,type){
    const src=ctx.createOscillator();src.type=type;src.frequency.value=hz;src.connect(to);src.start()
    return src
   }
   engine=continuous(hull,50,'sine')
   speed=continuous(gain(hull,.31),110,'triangle')
   beam=continuous(magnet,111,'triangle')
   atmos=gain(background,0);rumor=ctx.createBiquadFilter();rumor.type='lowpass';rumor.frequency.value=185
   wind.connect(rumor).connect(atmos)
   windGain=gain(background,.079)
   lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=385
   wind.connect(lp).connect(windGain);wind.start()
 }
 function sync(options,start=false){
   on=options.volume>0&&!document.hidden
   if(start&&on)init()
   if(ctx){
    master.gain.setTargetAtTime(on?options.volume*.009:0,ctx.currentTime,.05)
    background.gain.setTargetAtTime(options.ambience?1:0,ctx.currentTime,.21)
   }
 }
 function play(k){
   if(!ctx||!on)return
   switch(k){
    case 'touchdown':rumble(.84,1.02,378,42,.04);tone(111,.38,.19,'triangle',31);break
    case 'goaround':rumble(1.7,1.5,490,132,.28);tone(240,.23,.08,'triangle',125);break
    case 'forge':rumble(.57,.73,1060,153,.04);tone(101,.53,.084,'triangle',287);tone(180,.18,.11,'triangle',74,.51);rumble(.83,.37,3400,192,.68);tone(991,.23,.049,'sine',881,1.18);break
    case 'cell':rumble(.53,.35,1230,90,.023);tone(146,.25,.083,'triangle',319);break
    case 'start':rumble(.58,.27,190,1440,.063);tone(92,.38,.077,'triangle',196);break
    case 'launch':rumble(4.9,2.2,280,1100,.81);rumble(5,1.82,118,38,.91);tone(83,4,.38,'sine',27,0,fx,.4);tone(740,.18,.08);tone(740,.18,.08,'sine',740,.26);break
    case 'ping':tone(1170,.18,.079,'sine',990);break
    case 'whistle':rumble(2.4,.35,1250,380,.35);tone(249,3,.098,'triangle',227,0,fx,.34);break
    case 'whale':tone(323,4.3,.12,'sine',553,0,fx,1.3);tone(245,4.7,.085,'sine',163,.4,fx,2.2);rumble(3.8,.26,380,1500,1.55);break
    case 'clock':for(let i=0;i<5;i++)tone(i%2?860:940,.14,.043,'triangle',320,i*.5);break
    case 'wave':rumble(5,.52,1320,280,1.7);tone(329,3,.021,'sine',494,.54);break
    case 'win':rumble(3.2,.38,2940,230,.7);tone(108,.61,.098,'sine',72);break
    case 'lost':tone(186,3,.19,'sine',62);break
    case 'harvest':tone(426,.113,.047,'triangle',832);tone(1170,.21,.023,'sine',1554,.067);break
    case 'step':rumble(.22,.31,400,150,.018);tone(110,.17,.082,'sine',55);break
    case 'error':tone(146,.18,.09,'triangle',86);break
    case 'buy':tone(428,.153,.053,'triangle',891);rumble(.23,.18,1680,380,.017);break
    default:tone(650,.089,.053,'sine',490)
   }
 }
 return {play,sync,atmosphere}
}
