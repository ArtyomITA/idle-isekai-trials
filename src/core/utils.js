// @file utils.js - Helpers: uid, clamp, lerp, formattazione numeri
export function uid(){return crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`}
export function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
export function lerp(a,b,t){return a+(b-a)*t}
export function pct(v){return(v*100).toFixed(1)+"%"}
export function abbr(n){if(n>=1e9)return(n/1e9).toFixed(1)+"B";if(n>=1e6)return(n/1e6).toFixed(1)+"M";if(n>=1e3)return(n/1e3).toFixed(1)+"K";return n.toFixed(0)}
