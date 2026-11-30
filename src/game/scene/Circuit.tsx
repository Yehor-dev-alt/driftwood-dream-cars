import { useMemo, useLayoutEffect, useRef, Suspense } from 'react';
import { BufferGeometry, Float32BufferAttribute, CanvasTexture, RepeatWrapping, SRGBColorSpace, InstancedMesh, Object3D } from 'three';
import { useGLTF } from '@react-three/drei';
import treeModel from '@/assets/models/circuit-tree.glb.asset.json';
import { TRACK } from '../sim/driving';
import { sceneColor } from './palette';
export function ringGeometry(rx: number, rz: number, width: number) {
  const geo=new BufferGeometry(), p:number[]=[], uv:number[]=[], ids:number[]=[];
  for(let i=0;i<=256;i++){const a=i/256*Math.PI*2; for(const side of [-1,1]){p.push((rx+side*width/2)*Math.cos(a),0,(rz+side*width/2)*Math.sin(a));uv.push(i/8,(side+1)/2); } if(i<256){const k=i*2;ids.push(k,k+2,k+1,k+1,k+2,k+3);} }
  geo.setAttribute('position',new Float32BufferAttribute(p,3));geo.setAttribute('uv',new Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals();return geo;
}
function surfaceTexture(grass=false) {
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const ctx=canvas.getContext('2d');if(!ctx)return new CanvasTexture(canvas);
  const base=sceneColor(grass?'--scene-grass':'--scene-road');ctx.fillStyle=`#${base.getHexString()}`;ctx.fillRect(0,0,512,512);
  let seed=42; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<22000;i++){const shade=grass?60+random()*45:75+random()*65;ctx.fillStyle=`rgba(${shade},${shade},${shade},${0.1+random()*0.15})`;ctx.fillRect(random()*512,random()*512,grass?2:1,grass?4:1);}
  const t=new CanvasTexture(canvas);t.wrapS=t.wrapT=RepeatWrapping;t.colorSpace=SRGBColorSpace;t.anisotropy=4;return t;
}
function Curbs({inner=false}:{inner?:boolean}) {
  const ref=useRef<InstancedMesh>(null);const count=180;
  useLayoutEffect(()=>{if(!ref.current)return;const obj=new Object3D();for(let i=0;i<count;i++){const a=i/count*Math.PI*2;const extra=(inner?-1:1)*(TRACK.width/2+0.5);obj.position.set((TRACK.x+extra)*Math.cos(a),0.035,(TRACK.z+extra)*Math.sin(a));obj.rotation.y=-Math.atan2((TRACK.z+extra)*Math.cos(a),-(TRACK.x+extra)*Math.sin(a));obj.scale.set(1.7,0.07,1.1);obj.updateMatrix();ref.current.setMatrixAt(i,obj.matrix);ref.current.setColorAt(i,sceneColor(i%2?'--scene-blue':'--scene-white'));}ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;},[inner]);
  return <instancedMesh ref={ref} args={[undefined,undefined,count]} receiveShadow><boxGeometry/><meshStandardMaterial roughness={0.85}/></instancedMesh>;
}
function Barriers() {
 const ref=useRef<InstancedMesh>(null);
 useLayoutEffect(()=>{if(!ref.current)return;const o=new Object3D();for(let i=0;i<140;i++){const a=i/140*Math.PI*2;o.position.set(64*Math.cos(a),0.6,47*Math.sin(a));o.rotation.y=-Math.atan2(47*Math.cos(a),-64*Math.sin(a));o.scale.set(2.3,1.2,0.75);o.updateMatrix();ref.current.setMatrixAt(i,o.matrix);ref.current.setColorAt(i,sceneColor(i%8<4?'--scene-white':'--scene-blue'));}ref.current.instanceMatrix.needsUpdate=true;},[]);
 return <instancedMesh ref={ref} args={[undefined,undefined,140]} castShadow receiveShadow><boxGeometry/><meshStandardMaterial roughness={0.85}/></instancedMesh>;
}
function Trees() {
 const {scene}=useGLTF(treeModel.url);
 const trees=useMemo(()=>Array.from({length:42},(_,i)=>{const tree=scene.clone(true);const a=i/42*Math.PI*2;const r=1+(i%3)*0.08;tree.position.set(87*r*Math.cos(a),0,72*r*Math.sin(a));tree.scale.setScalar(20+i%3*3);return tree;}),[scene]);
 return <group>{trees.map((tree,i)=><primitive key={i} object={tree}/>)}</group>;
}
function CircuitSign(){const texture=useMemo(()=>{const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');if(x){x.fillStyle=`#${sceneColor('--scene-dark').getHexString()}`;x.fillRect(0,0,1024,256);x.fillStyle=`#${sceneColor('--scene-white').getHexString()}`;x.font='italic bold 100px sans-serif';x.textAlign='center';x.fillText('DRIFTLINE',512,138);x.fillStyle=`#${sceneColor('--paint-orange').getHexString()}`;x.font='25px sans-serif';x.fillText('MOTORSPORT PARK   /   CIRCUIT 01',512,205);}const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;},[]);return <group position={[0,0,-46]}><mesh position={[0,6,0]}><boxGeometry args={[22,5.5,0.3]}/><meshStandardMaterial map={texture}/></mesh>{[-8,8].map(x=><mesh key={x} position={[x,3,0]}><boxGeometry args={[0.4,6,0.4]}/><meshStandardMaterial color={sceneColor('--scene-metal')}/></mesh>)}</group>;}
export function Circuit(){
 const road=useMemo(()=>ringGeometry(TRACK.x,TRACK.z,TRACK.width),[]), asphalt=useMemo(()=>surfaceTexture(),[]), grass=useMemo(()=>{const t=surfaceTexture(true);t.repeat.set(35,35);return t;},[]);
 const edgeIn=useMemo(()=>ringGeometry(TRACK.x-7.6,TRACK.z-7.6,0.16),[]),edgeOut=useMemo(()=>ringGeometry(TRACK.x+7.6,TRACK.z+7.6,0.16),[]);
 const worn=useMemo(()=>ringGeometry(TRACK.x+1,TRACK.z+1,0.22),[]);
 return <group>
 <mesh rotation={[-Math.PI/2,0,0]} receiveShadow position={[0,-0.06,0]}><planeGeometry args={[650,650]}/><meshStandardMaterial map={grass} roughness={1}/></mesh>
 <mesh geometry={road} receiveShadow><meshStandardMaterial map={asphalt} roughness={0.92}/></mesh>
 <mesh geometry={edgeIn} position={[0,0.012,0]}><meshStandardMaterial color={sceneColor('--scene-white')}/></mesh><mesh geometry={edgeOut} position={[0,0.012,0]}><meshStandardMaterial color={sceneColor('--scene-white')}/></mesh>
 <mesh geometry={worn} position={[0,0.013,0]}><meshStandardMaterial color={sceneColor('--scene-dark')} transparent opacity={0.22}/></mesh>
 <Curbs/><Curbs inner/><Barriers/><Suspense fallback={null}><Trees/></Suspense><CircuitSign/>
 {Array.from({length:12},(_,i)=><mesh key={i} position={[(i%2)*0.65-0.32,0.018,TRACK.z-7+Math.floor(i/2)*2.7]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.65,2.7]}/><meshStandardMaterial color={sceneColor(i%2?'--scene-white':'--scene-dark')}/></mesh>)}
 {Array.from({length:14},(_,i)=><mesh key={i} position={[Math.cos(i*0.58)*240,-7,Math.sin(i*0.58)*240]} rotation={[0,i*0.8,0]} scale={[50+i%4*15,32+i%5*10,40]}><coneGeometry args={[1,1,5]}/><meshStandardMaterial color={sceneColor('--scene-mountain')} flatShading roughness={1}/></mesh>)}
 </group>;
}
