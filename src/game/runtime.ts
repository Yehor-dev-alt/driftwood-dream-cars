import { makeCar, type CarState } from './sim/driving';
export type Mode='menu'|'running'|'paused';
export type GameRuntime={ car:CarState; keys:Set<string>; touch:{throttle:number;steer:number;handbrake:boolean};mode:Mode; camera:'chase'|'wide';reset:number;loaded:boolean; };
export function makeRuntime():GameRuntime{return {car:makeCar(),keys:new Set(),touch:{throttle:0,steer:0,handbrake:false},mode:'menu',camera:'chase',reset:0,loaded:false};}
