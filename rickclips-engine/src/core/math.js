export function hashStr(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
export function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const rng=(seed)=>mulberry32(typeof seed==='string'?hashStr(seed):seed>>>0);
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smootherstep=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
export const easeOut=(t,p=3.2)=>{t=clamp(t,0,1);return 1-Math.pow(1-t,p)};
export const easeInOut=t=>{t=clamp(t,0,1);return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
export const back=t=>{const c=1.70158;return 1+ (c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
export const spring=t=>{t=clamp(t,0,1);return 1-Math.exp(-5*t)*Math.cos(9*t)};
export const hash2=(a,b)=>hashStr(a+'|'+b);
