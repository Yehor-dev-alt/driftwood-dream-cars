import { Suspense, useRef, useMemo, useCallback, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Group, Vector3, InstancedMesh, Object3D, BufferGeometry, BufferAttribute } from 'three';
import type { GameRuntime } from '../runtime';
import { inputFromKeys, stepCar } from '../sim/driving';
import { Circuit } from './Circuit';
import { RaceCar, type Paint } from './RaceCar';
import { sceneColor } from './palette';
function World({runtime,paint,wrapper}:{runtime:GameRuntime;paint:Paint;wrapper:RefObject<HTMLDivElement|null>}){
 const carRef=useRef<Group>(null), smoke=useRef<InstancedMesh>(null), ready=useRef(false), timer=useRef(0), reset=useRef(-1);
 const particles=useMemo(()=>Array.from({length:32},()=>({x:0,z:0,y:0,age:10})),[]);const particleCursor=useRef(0),lastStamp=useRef(0),lastPoints=useRef<{x:number;z:number}[]>([]);
 const trails=useMemo(()=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(2400*18),3));g.setDrawRange(0,0);return g;},[]);const trailCursor=useRef(0);
 const target=useMemo(()=>new Vector3(),[]),look=useMemo(()=>new Vector3(),[]),o=useMemo(()=>new Object3D(),[]);
 const loaded=useCallback(()=>{runtime.loaded=true;},[runtime]);
 useFrame((state,delta)=>{
  const dt=Math.min(delta,0.05);timer.current+=dt;
  if(reset.current!==runtime.reset){reset.current=runtime.reset;trailCursor.current=0;trails.setDrawRange(0,0);lastPoints.current=[];particles.forEach(p=>p.age=10);}
  if(runtime.mode==='running'){
   const keyboard=inputFromKeys(runtime.keys);const pad=navigator.getGamepads?.()[0];const axis=pad?.axes[0]??0;
   const input={throttle:runtime.touch.throttle||keyboard.throttle||((pad?.buttons[7]?.value??0)-(pad?.buttons[6]?.value??0)),steer:runtime.touch.steer||keyboard.steer||(Math.abs(axis)>0.15?-axis:0),handbrake:runtime.touch.handbrake||keyboard.handbrake||!!pad?.buttons[0]?.pressed};stepCar(runtime.car,input,dt);
  }
  const s=runtime.car,fx=Math.sin(s.yaw),fz=Math.cos(s.yaw);
  if(carRef.current){carRef.current.position.set(s.x,0.025,s.z);carRef.current.rotation.y=s.yaw;}
  if(runtime.mode==='menu'){
   const angle=timer.current*0.06;const mobile=state.size.width<700;
   target.set(s.x+(mobile?14:12)*Math.cos(angle),mobile?9:7,s.z+12*Math.sin(angle)+9);look.set(s.x-(mobile?0:4.8),mobile?4.4:0.6,s.z);
  }else{
   const wide=runtime.camera==='wide';target.set(s.x-fx*(wide?14:9)+fz*2.2,wide?9:4.6,s.z-fz*(wide?14:9)-fx*2.2);look.set(s.x+fx*3,0.9,s.z+fz*3);
  }
  state.camera.position.lerp(target,1-Math.exp(-4*dt));state.camera.lookAt(look);
  if(runtime.loaded&&!ready.current){ready.current=true;if(wrapper.current)wrapper.current.dataset['sceneReady']='true';}
  const pos=trails.getAttribute('position') as BufferAttribute;
  if(runtime.mode==='running'&&s.drifting&&timer.current-lastStamp.current>0.035){
   const points=[-0.85,0.85].map(side=>({x:s.x-fx*1.45+fz*side,z:s.z-fz*1.45-fx*side}));
   points.forEach((p,i)=>{const prev=lastPoints.current[i];if(prev){const at=trailCursor.current%2400;const v=[prev.x-fz*0.09,0.023,prev.z+fx*0.09,prev.x+fz*0.09,0.023,prev.z-fx*0.09,p.x-fz*0.09,0.023,p.z+fx*0.09,prev.x+fz*0.09,0.023,prev.z-fx*0.09,p.x+fz*0.09,0.023,p.z-fx*0.09,p.x-fz*0.09,0.023,p.z+fx*0.09];(pos.array as Float32Array).set(v,at*18);trailCursor.current++;}}
   );lastPoints.current=points;pos.needsUpdate=true;trails.setDrawRange(0,Math.min(trailCursor.current,2400)*6);
   const p=particles[particleCursor.current%particles.length];if(p){p.x=s.x-fx*1.5;p.z=s.z-fz*1.5;p.y=0.3;p.age=0;}particleCursor.current++;lastStamp.current=timer.current;
  }else if(!s.drifting)lastPoints.current=[];
  if(smoke.current){particles.forEach((p,i)=>{if(runtime.mode!=='paused')p.age+=dt;p.y+=p.age<2?dt*0.55:0;const size=p.age<2?0.3+p.age*0.7:0;o.position.set(p.x,p.y,p.z);o.scale.setScalar(size*Math.max(0,1-p.age/2));o.updateMatrix();smoke.current?.setMatrixAt(i,o.matrix);});smoke.current.instanceMatrix.needsUpdate=true;}
 });
 return <>
 <color attach="background" args={[sceneColor('--scene-sky')]}/><fog attach="fog" args={[sceneColor('--scene-fog'),90,290]}/>
 <hemisphereLight args={[sceneColor('--scene-white'),sceneColor('--scene-grass'),1.5]}/>
 <directionalLight position={[30,65,25]} intensity={2.2} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={60} shadow-camera-bottom={-60} shadow-bias={-0.0004}/>
 <Environment resolution={128}><Lightformer intensity={2} position={[0,15,0]} rotation-x={Math.PI/2} scale={[30,30,1]}/><Lightformer intensity={1.6} color={sceneColor('--scene-white')} position={[-20,5,0]} rotation-y={Math.PI/2} scale={[20,10,1]}/></Environment>
 <Circuit/>
 <group ref={carRef} position={[runtime.car.x,0.025,runtime.car.z]}><Suspense fallback={null}><RaceCar paint={paint} onLoaded={loaded}/></Suspense></group>
 <mesh geometry={trails} frustumCulled={false}><meshBasicMaterial color={sceneColor('--scene-dark')} transparent opacity={0.6} depthWrite={false}/></mesh>
 <instancedMesh ref={smoke} args={[undefined,undefined,32]} frustumCulled={false}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color={sceneColor('--scene-white')} transparent opacity={0.17} depthWrite={false} roughness={1}/></instancedMesh>
 </>;
}
export function GameScene({runtime,paint,wrapper}:{runtime:GameRuntime;paint:Paint;wrapper:RefObject<HTMLDivElement|null>}){
 return <div className="game-canvas"><Canvas shadows dpr={[1,1.5]} camera={{position:[13,7,43],fov:48,near:0.1,far:500}} gl={{antialias:true,alpha:false}}><World runtime={runtime} paint={paint} wrapper={wrapper}/></Canvas></div>;
}
