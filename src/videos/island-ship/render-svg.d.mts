export const SHOTS: ReadonlyArray<{id:string;s:number;e:number}>;
export const SHOT_STARTS: ReadonlyArray<number>;
export function captions(t:number):string;
export function renderSVG(t:number,options?:{cover?:boolean;noCaptions?:boolean}):string;
