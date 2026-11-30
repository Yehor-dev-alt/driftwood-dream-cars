import { Color } from 'three';
export function sceneColor(token: string): Color {
  const canvas = document.createElement('canvas'); canvas.width=1;canvas.height=1;
  const ctx=canvas.getContext('2d'); if(!ctx) return new Color();
  ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(token).trim();ctx.fillRect(0,0,1,1);
  const p=ctx.getImageData(0,0,1,1).data;
  return new Color(`rgb(${p[0] ?? 0},${p[1] ?? 0},${p[2] ?? 0})`);
}
