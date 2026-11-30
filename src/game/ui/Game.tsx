import { useRef, useState, useEffect, useCallback } from 'react';
import { ArrowUpRight, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Pause, Play, RotateCcw, Camera, Flag, MapPin, Gauge, X, Paintbrush, ChevronRight, Maximize, Minimize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GameScene } from '../scene/GameScene';
import { makeRuntime, type Mode } from '../runtime';
import { makeCar } from '../sim/driving';
import type { Paint } from '../scene/RaceCar';
function clock(seconds:number){return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;}
export function Game(){
 const runtime=useRef(makeRuntime()).current,wrapper=useRef<HTMLDivElement>(null);
 const [mode,setMode]=useState<Mode>('menu'),[paint,setPaint]=useState<Paint>('purple'),[garage,setGarage]=useState(false),[full,setFull]=useState(false);
 const [hud,setHud]=useState({...runtime.car}),[loaded,setLoaded]=useState(false);
 const switchMode=useCallback((next:Mode)=>{runtime.mode=next;runtime.keys.clear();runtime.touch={throttle:0,steer:0,handbrake:false};setMode(next);},[runtime]);
 const reset=useCallback(()=>{runtime.car=makeCar();runtime.reset++;setHud({...runtime.car});},[runtime]);
 const start=()=>{reset();switchMode('running');};
 useEffect(()=>{
  const interval=setInterval(()=>{setHud({...runtime.car});setLoaded(runtime.loaded);},100);
  const down=(e:KeyboardEvent)=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){if(runtime.mode==='running')switchMode('paused');else if(runtime.mode==='paused')switchMode('running');}else if(e.code==='KeyR')reset();else if(e.code==='KeyC')runtime.camera=runtime.camera==='chase'?'wide':'chase';else runtime.keys.add(e.code);};
  const up=(e:KeyboardEvent)=>runtime.keys.delete(e.code);
  const blur=()=>{runtime.keys.clear();runtime.touch={throttle:0,steer:0,handbrake:false};if(runtime.mode==='running')switchMode('paused');};
  const fullscreen=()=>setFull(!!document.fullscreenElement);
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('fullscreenchange',fullscreen);
  return()=>{clearInterval(interval);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('fullscreenchange',fullscreen);};
 },[runtime,switchMode,reset]);
 const fullscreen=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await wrapper.current?.requestFullscreen();}catch{setFull(false);}};
 const touch=(control:'left'|'right'|'gas'|'brake'|'drift',pressed:boolean)=>{if(control==='left')runtime.touch.steer=pressed?1:0;if(control==='right')runtime.touch.steer=pressed?-1:0;if(control==='gas')runtime.touch.throttle=pressed?1:0;if(control==='brake')runtime.touch.throttle=pressed?-1:0;if(control==='drift')runtime.touch.handbrake=pressed;};
 const touchButton=(control:'left'|'right'|'gas'|'brake'|'drift',label:string,icon:React.ReactNode)=><Button key={control} variant="ghost" aria-label={label} className={control==='drift'?'touch-drift':''} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);touch(control,true);}} onPointerUp={()=>touch(control,false)} onPointerCancel={()=>touch(control,false)} onLostPointerCapture={()=>touch(control,false)}>{icon}</Button>;
 return <main ref={wrapper} className="game-shell" aria-label="Driftline 3D drifting game">
  <GameScene runtime={runtime} paint={paint} wrapper={wrapper}/>
  <div className="game-hud">
   <header className="game-header"><div className="brand"><i className="brand-mark"/><div>DRIFT<span>LINE</span></div></div><div className="header-middle"><i className="live-dot"/>FREE DRIFT <span className="text-muted-foreground">/</span> CIRCUIT 01</div><div className="header-actions">
   {mode!=='menu'&&<><Button variant="ghost" size="icon" className="hud-icon" title="Restart session (R)" aria-label="Restart session" onClick={reset}><RotateCcw/></Button><Button variant="ghost" size="icon" className="hud-icon" title="Change camera (C)" aria-label="Change camera" onClick={()=>{runtime.camera=runtime.camera==='chase'?'wide':'chase';}}><Camera/></Button><Button variant="ghost" size="icon" className="hud-icon" title="Pause (Esc)" aria-label="Pause game" onClick={()=>switchMode(mode==='paused'?'running':'paused')}><Pause/></Button></>}
   <Button variant="ghost" size="icon" className="hud-icon" title={full?'Exit fullscreen':'Fullscreen'} aria-label="Toggle fullscreen" onClick={fullscreen}>{full?<Minimize/>:<Maximize/>}</Button></div></header>
   {mode==='menu'?<><section className="session-menu"><div className="eyebrow">PURE DRIVING. NO LIMITS.</div><h1 className="session-title">DRIFT<br/><span>SESSION.</span></h1><div className="session-details"><span><Flag size={14}/>Free drift</span><span><MapPin size={14}/>Motorsport Park</span></div><div className="menu-actions"><Button className="race-cta" onClick={start} disabled={!loaded}>Start engine <ArrowUpRight/></Button><Button variant="secondary" className="race-cta race-secondary" onClick={()=>setGarage(true)}><Paintbrush/>Garage</Button></div></section><div className="menu-bottom"><div className="car-badge"><strong>R-SPEC // COUPE</strong><small>RWD <span className="text-primary">/</span> 420 HP <span className="text-primary">/</span> DRIFT TUNED</small></div></div></>:<>
    <section className="score-hud" aria-label="Drift score"><div className="hud-label">TOTAL DRIFT SCORE</div><div className="score-number">{Math.floor(hud.score).toLocaleString('en-US')}</div>{hud.drifting&&<div className="drift-indicator">DRIFT +{Math.floor(hud.chain)} <span className="text-foreground">×{hud.multiplier}</span></div>}</section>
    <div className="session-time"><div className="hud-label">SESSION TIME</div><div className="font-display text-2xl font-semibold">{clock(hud.time)}</div></div>
    <svg className="minimap" viewBox="0 0 180 130" role="img" aria-label="Circuit map and car position"><ellipse className="minimap-track" cx="90" cy="65" rx="68" ry="42"/><ellipse className="minimap-line" cx="90" cy="65" rx="68" ry="42"/><circle className="minimap-dot" cx={90+hud.x/48*68} cy={65+hud.z/31*42} r="4"/></svg>
    <div className="speed-hud"><Gauge size={18} className="text-muted-foreground"/><div className="speed-number">{Math.round(hud.speed*3.6)}</div><div className="speed-unit"><div className="gear">{hud.speed<1?'N':Math.min(5,1+Math.floor(hud.speed/10))}</div>KM/H</div></div>
    <div className="touch-controls"><div className="touch-group">{touchButton('left','Steer left',<ArrowLeft/>)}{touchButton('right','Steer right',<ArrowRight/>)}</div><div className="touch-group">{touchButton('drift','Handbrake','DRIFT')}{touchButton('brake','Brake and reverse',<ArrowDown/>)}{touchButton('gas','Accelerate',<ArrowUp/>)}</div></div>
   </>}
   <footer className="game-footer"><div className="key-controls"><span><kbd>W A S D</kbd> DRIVE</span><span><kbd>SPACE</kbd> HANDBRAKE</span><span><kbd>R</kbd> RESET</span><span><kbd>C</kbd> CAMERA</span></div><div className="footer-location"><strong>MOTORSPORT PARK <span className="text-primary">↗</span></strong><span className="text-muted-foreground">CIRCUIT 01 · DAY SESSION</span></div></footer>
   {!loaded&&<div className="loading-indicator">Preparing your car…</div>}
   {garage&&<div className="modal-shade"><section className="game-dialog" role="dialog" aria-modal="true" aria-label="Garage"><div className="dialog-top"><h2>SPEC R.</h2><Button variant="ghost" size="icon" aria-label="Close garage" onClick={()=>setGarage(false)}><X/></Button></div><div className="hud-label">LIVERY / {paint.toUpperCase()}</div><div className="paint-options">{(['purple','orange','lime'] as const).map(p=><Button key={p} variant="ghost" className={`paint-swatch paint-${p} ${paint===p?'selected':''}`} title={p} aria-label={`${p} paint`} aria-pressed={paint===p} onClick={()=>setPaint(p)}/>)}</div><div className="dialog-stat"><span>Engine</span><strong>420 HP / TURBO</strong></div><div className="dialog-stat"><span>Drivetrain</span><strong>REAR-WHEEL DRIVE</strong></div><div className="dialog-stat"><span>Setup</span><strong>DRIFT SPECIFICATION</strong></div><Button className="race-cta w-full mt-5" onClick={()=>setGarage(false)}>Ready to roll <ChevronRight/></Button></section></div>}
   {mode==='paused'&&<div className="modal-shade"><section className="game-dialog" role="dialog" aria-modal="true" aria-label="Session paused"><div className="eyebrow mb-4">TAKE A BREATHER</div><h2>SESSION PAUSED.</h2><div className="dialog-stat"><span>Drift score</span><strong>{Math.floor(hud.score)}</strong></div><div className="dialog-stat mb-5"><span>Best chain</span><strong>{Math.floor(hud.best)}</strong></div><div className="pause-actions"><Button className="race-cta" onClick={()=>switchMode('running')}><Play/>Resume</Button><Button className="race-cta race-secondary" variant="secondary" onClick={start}><RotateCcw/>New session</Button><Button variant="ghost" onClick={()=>switchMode('menu')}>Back to paddock</Button></div></section></div>}
  </div>
 </main>;
}
