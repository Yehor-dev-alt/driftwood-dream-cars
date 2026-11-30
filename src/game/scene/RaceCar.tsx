import { useMemo, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Vector3, Mesh, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, MeshPhysicalMaterial, Float32BufferAttribute } from 'three';
import model from '@/assets/models/drift-sedan.glb.asset.json';
import { sceneColor } from './palette';
export type Paint='purple'|'orange'|'lime';
export function RaceCar({paint,onLoaded}:{paint:Paint;onLoaded:()=>void}){
 const {scene}=useGLTF(model.url);
 const clone=useMemo(()=>{
  const car=scene.clone(true);car.updateMatrixWorld(true);const box=new Box3().setFromObject(car),size=box.getSize(new Vector3()),center=box.getCenter(new Vector3());const scale=4.8/size.z;car.scale.setScalar(scale);car.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
  car.traverse(o=>{if(!(o instanceof Mesh))return;o.castShadow=true;o.receiveShadow=true;const original=Array.isArray(o.material)?o.material[0]:o.material;if(!(original instanceof MeshStandardMaterial))return;
   const mat=original.clone();mat.roughness=0.3;mat.metalness=0.32;
   if(original.map && (original.map.image instanceof HTMLImageElement || original.map.image instanceof HTMLCanvasElement || original.map.image instanceof ImageBitmap)){const image=original.map.image;const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');if(ctx){ctx.drawImage(image,0,0);const data=ctx.getImageData(0,0,c.width,c.height);const color=sceneColor(`--paint-${paint}`).convertLinearToSRGB();for(let i=0;i<data.data.length;i+=4){const r=data.data[i]??0,g=data.data[i+1]??0,b=data.data[i+2]??0;const max=Math.max(r,g,b),min=Math.min(r,g,b);if(max-min>28&&max>70){const brightness=0.7+max/255*0.3;data.data[i]=color.r*255*brightness;data.data[i+1]=color.g*255*brightness;data.data[i+2]=color.b*255*brightness;}}ctx.putImageData(data,0,0);const tex=new CanvasTexture(c);tex.flipY=original.map.flipY;tex.colorSpace=SRGBColorSpace;tex.magFilter=original.map.magFilter;tex.minFilter=original.map.minFilter;mat.map=tex;}}
   if(o.name==='body' && mat.map){
    const texImage=mat.map.image;
    if(texImage instanceof HTMLCanvasElement){const cx=texImage.getContext('2d');if(cx){const colors:number[]=[];const geometry=o.geometry.clone();const positions=geometry.getAttribute('position'),uvs=geometry.getAttribute('uv');const pixels=cx.getImageData(0,0,texImage.width,texImage.height);for(let v=0;v<positions.count;v++){const u=Math.min(texImage.width-1,Math.max(0,Math.floor(uvs.getX(v)*texImage.width)));const y=Math.min(texImage.height-1,Math.max(0,Math.floor((1-uvs.getY(v))*texImage.height)));const at=(y*texImage.width+u)*4;let r=pixels.data[at]??0,g=pixels.data[at+1]??0,b=pixels.data[at+2]??0;const height=positions.getY(v);if(r>190&&g>190&&b>190&&height>0.53&&height<0.94){const glass=sceneColor('--scene-dark').convertLinearToSRGB();r=glass.r*255;g=glass.g*255;b=glass.b*255;}colors.push(r/255,g/255,b/255);}geometry.setAttribute('color',new Float32BufferAttribute(colors,3));o.geometry=geometry;mat.vertexColors=true;mat.map=null;}}
   }
   o.material=mat;
  });return car;
 },[scene,paint]);
 useEffect(()=>{onLoaded();return()=>{clone.traverse(o=>{if(o instanceof Mesh){const mat=Array.isArray(o.material)?o.material:[o.material];mat.forEach(m=>{if(m instanceof MeshStandardMaterial)m.map?.dispose();m.dispose();});}});};},[clone,onLoaded]);
 const stripe=useMemo(()=>{const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');if(x){x.fillStyle=`#${sceneColor('--scene-white').getHexString()}`;x.beginPath();x.moveTo(0,0);x.lineTo(86,0);x.lineTo(256,512);x.lineTo(160,512);x.closePath();x.fill();x.fillStyle=`#${sceneColor('--paint-lime').getHexString()}`;x.beginPath();x.moveTo(160,0);x.lineTo(222,0);x.lineTo(256,180);x.closePath();x.fill();}const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;},[]);
 return <group><primitive object={clone}/>
 <mesh position={[0,1.16,1.57]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[1.7,0.9]}/><meshStandardMaterial map={stripe} transparent polygonOffset polygonOffsetFactor={-1} roughness={0.3}/></mesh>
 <mesh position={[0,1.9,-1.88]} rotation={[0.08,0,0]} castShadow><boxGeometry args={[2.5,0.07,0.4]}/><meshPhysicalMaterial color={sceneColor('--scene-dark')} metalness={0.5} roughness={0.3} clearcoat={1}/></mesh>
 {[-0.75,0.75].map(x=><mesh key={x} position={[x,1.55,-1.88]} castShadow><boxGeometry args={[0.06,0.48,0.12]}/><meshStandardMaterial color={sceneColor('--scene-dark')} metalness={0.7} roughness={0.3}/></mesh>)}
 <mesh position={[0,0.25,2.4]}><boxGeometry args={[2.2,0.055,0.26]}/><meshStandardMaterial color={sceneColor('--scene-dark')} roughness={0.5}/></mesh>
 </group>;
}
