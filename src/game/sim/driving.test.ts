import { describe, expect, it } from 'vitest';
import { makeCar, stepCar, inputFromKeys } from './driving';
describe('drifting', () => {
  it('drives forward down the starting straight', () => { const s = makeCar(); for(let i=0;i<120;i++) stepCar(s,{throttle:1,steer:0,handbrake:false},1/60); expect(s.x).toBeGreaterThan(20); expect(s.speed).toBeGreaterThan(15); });
  it('maps left and right consistently', () => { expect(inputFromKeys(new Set(['KeyA'])).steer).toBe(1); expect(inputFromKeys(new Set(['ArrowRight'])).steer).toBe(-1); });
  it('does not score when parked', () => { const s=makeCar(); for(let i=0;i<120;i++) stepCar(s,{throttle:0,steer:1,handbrake:true},1/60); expect(s.score).toBe(0); });
  it('scores a moving handbrake drift', () => { const s=makeCar(); s.vx=18; for(let i=0;i<40;i++) stepCar(s,{throttle:1,steer:1,handbrake:true},1/60); expect(s.score).toBeGreaterThan(0); expect(s.slip).toBeGreaterThan(0.13); });
  it('stays inside the safety barrier', () => { const s=makeCar(); s.x=65; s.vx=40; stepCar(s,{throttle:1,steer:0,handbrake:false},1/60); expect(Math.hypot(s.x/64,s.z/47)).toBeLessThanOrEqual(1.00001); });
});
