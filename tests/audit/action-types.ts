import type {Page} from '@playwright/test'

// Each adapter operates normal, visible controls, then asserts the accepted
// action. It may read visible clues but must not read a game's hidden state.
export type ActionResult={accepted:string,nextPhase:string,disallowed:string}
export type GameAction=(page:Page)=>Promise<ActionResult>
export type GameActions=Record<string,GameAction>
