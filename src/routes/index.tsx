import { createFileRoute } from '@tanstack/react-router';
import { Game } from '@/game/ui/Game';
export const Route=createFileRoute('/')({
 ssr:false,
 head:()=>({meta:[{title:'Driftline — 3D Drift Session'},{name:'description',content:'Drive a customized race car at Motorsport Park. Slide through corners, build drift combos, and make the circuit your own.'},{property:'og:title',content:'Driftline — 3D Drift Session'},{property:'og:description',content:'A playable 3D drifting experience with custom liveries, tire smoke, and an open circuit.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Game,
});
