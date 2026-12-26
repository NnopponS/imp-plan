declare module '*.openui' {
 type Step={icon:string;en:string;th:string}
 const guides:Record<import('./engine').Game|'episode'|'hold',Step[]>
 export default guides
}
