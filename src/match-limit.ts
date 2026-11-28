export const matchLimitMin=60
export const matchLimitMax=5_400
export const formatMatchTime=(seconds:number)=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
export type MatchClock={deadline:number,expired:boolean}
