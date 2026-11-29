import {gemAct,gemRules,gemStart,gemTick,gemView,type GemAction,type GemMarketState} from './gem-market'
import {zooStart,zooTick,zooAct,zooView,zooMaxSeats,type ZooState,type ZooAction} from './zoo'
import {sigilApply,sigilClose,sigilRules,sigilStandings,sigilStart,sigilTick,sigilView,type SigilAction,type SigilState} from './sigil-deduction'
import {monsterStart,monsterAct,monsterTick,monsterView,monsterRules,type MonsterMatch,type MonsterAction} from './halloween-monster'
import {virusStart,virusAct,virusTick,virusView,virusScores,virusRules,type VirusState,type VirusAction} from './virus-game'
import {raceStart,raceAct,raceTick,raceView,raceRules,type Race,type RaceAction} from './rules-race'
import {vaultStart,vaultStep,vaultTick,vaultView,type Vault,type VaultAction} from './secret-vault'
import {pokerApply,pokerClose,pokerRules,pokerStart,pokerTick,pokerView,type PokerAction,type PokerState} from './dice-poker'
import {prisonStart,prisonPlay,prisonTick,prisonView,type Prison,type PrisonAction,type PrisonSize} from './prison-puzzle'
import {sniperApply,sniperClose,sniperRules,sniperStart,sniperTick,sniperView,type SniperAction,type SniperState} from './sniper-holdem'
import {eitherStart,eitherApply,eitherTick,eitherView,type EitherAction,type EitherState} from './either-or'
import {dealTruth,seededTruthIndex,truthStart,truthApply,truthTick,truthView,type TruthAction,type TruthState} from './question-truth'
import {wellStart,wellPlay,wellTick,wellView,wellRules,type Well,type WellAction} from './hidden-well'
import {chamberApply,chamberClose,chamberDone,chamberRules,chamberStandings,chamberStart,chamberTick,chamberView,type ChamberAction,type ChamberState} from './chamber-unlock'
import {hitApply,hitRules,hitStart,hitTick,hitView,type HitAction,type HitState} from './hit-stay'
import {islandOpen,islandAccept,islandTick,islandView,type IslandState,type IslandAction} from './treasure-island'
import {doubtStart,doubtStep,doubtTick,doubtView,doubtMaxSeats,type DoubtAction,type DoubtState} from './doubt-bet'
import {wallGo2Bot,wallGo2Fallback,wallGo2Play,wallGo2Score,wallGo2Start,wallGo2View,type WallGo2} from './wall-go2'
import {equationStart as highLowStart, equationStep as highLowStep,equationTick as highLowTick,equationView as highLowView,type EquationAction,type EquationState} from './equation-high-low'
import {unknownStart,unknownAct,unknownTick,unknownView,unknownMaxSeats,type UnknownMove,type UnknownState} from './unknown'
import {hiddenStart,hiddenStep,hiddenTick,hiddenView,type HiddenAction,type HiddenState} from './hidden-word'
import {relayStart,relayStep,relayTick,relayFilled,type Relay,type RelayAction} from './coop-puzzle'
import {piggyStart,piggyApply,piggyTick,piggyView,piggyRules,type PiggyBank,type PiggyCommand} from './piggy-bank'
import {equationTowerStart,equationTowerApply,equationTowerTick,equationTowerView,type EquationTower,type EquationTowerMode,type TowerCommand} from './equation-tower'
import {gradationStart,gradationLock,gradationTick,gradationView,type Gradation} from './gradation'
import {bigSmallStart,bigSmallStep,bigSmallView,type BigSmallAction,type BigSmallState} from './big-small'
import {marketStart,marketApply,marketAdvance,marketView,type MarketAction,type MarketState} from './mystery-market'
import {copsStart,copsApply,copsAdvance,copsMin,copsView,type CopsAction,type CopsState} from './crooked-cops'
import {bingoStart,bingoApply,bingoAdvance,bingoView,type BingoAction,type BingoState} from './auction-bingo'
import {diceStart,diceLock,diceTick,diceView,type DiceBand,type DiceState} from './triple-dice'
import {flagsStart,flagsStep,flagsTick,flagsView,type FlagsMode,type FlagsState} from './flags'
import {applyThreeRow,createThreeRow,threeRowView,tickThreeRow,type ThreeRowAction,type ThreeRowState} from './three-row'
import {compareSymmetryScores,symmetryStart,symmetryStep,symmetryTime,symmetryTimeout,symmetryView,type SymmetryAxis,type SymmetryBoard} from './symmetry'
import {janggiAct,janggiStart,janggiTick,janggiView,type JanggiState,type JanggiAction} from './card-janggi'
import {colorLinkAct,colorLinkStart,colorLinkTick,colorLinkView,type ColorLink,type LinkAction} from './color-link'
import {heavy13Action,heavy13Bot,heavy13Start,heavy13Tick,heavy13View,type Heavy13} from './heavy-13'
import {montageAdvance,montageBuzz,montageOpenRound,montageStart,montageView,type Montage,type MontageCommand} from './montage'
import {wallGoBot,wallGoFallback,wallGoPlay,wallGoStart,wallGoTerritory,wallGoView,type WallGo} from './wall-go'
import {timeHoldStart,timeHoldAdvance,timeHoldView,type TimeHold} from './time-hold'
import {memoryDuelAction,memoryDuelRedeal,memoryDuelStart,memoryDuelTick,memoryDuelView,type MemoryDuelDeal,type MemoryDuelState} from './memory-duel'
import {memoryPokerAction,memoryPokerStart,memoryPokerStudy,memoryPokerTick,memoryPokerView,type MemoryPoker} from './memory-poker'
import {pieceClue,pieceHintCost,pieceResult,pieceStart,pieceStep,pieceTime,pieceView,type Piece} from './piece'
import {towerStart,towerEdit,towerCheck,towerView,towerTime,type Tower} from './tower'
import {fenceStart,fencePlay,fenceView,fenceScores,fenceTime,type Fence} from './fence'
import {scaleStart,scaleMove,scaleView,scaleWindow,type Scale} from './scale'
import {spotStart,spotView,spotPlay,spotScore,spotClosed,spotWindow,type Spot} from './spot'
import {fragmentStart,fragmentView,fragmentNeed,type FragmentCount,type Fragments} from './fragments'
import {pyramidStart,pyramidAnswer,pyramidView,pyramidRounds,type Pyramid} from './pyramid'
import {codeStart,codeClosed,codeMove,codeScores,codeView,type CodeLock} from './code-lock'
import {equationStart,equationPlay,equationView,equationBot,equationMarks,equationPool,type Equations} from './equations'
import {divineInit,divinePlay,divineView,magicCheck,type Divine,type DivineSide} from './divine'
import {canPlace,footprint,grassBot,grassRank,grassStart,grassStep,isGrass,orient,placeCode,square,type Grass,type GrassGame} from './grass'
import {baghActions,baghInit,baghStep,type Bagh} from './bagh'
import {buyer,candidates,clue,contactAction,guessAction,initSecret,secretScore,secretStep,secretView,type Secret} from './secret'
import {balance,compare,makeMancala,pitType,plant,sow,total,type Mancala} from './mancala'
import {puzzleRounds,countRectangles,hexLines,isPuzzle,puzzle as makePuzzle,type PuzzleGame} from './puzzles'
import {deal,lowestUnique,tourRoute,tourLegal,type Card,type TourSize} from './season-two'
export type Game='gemMarket'|'zoo'|'sigilDeduction'|'halloweenMonster'|'crookedCops'|'virusGame'|'rulesRace'|'chamberUnlock'|'hiddenWell'|'questionTruth'|'mysteryMarket'|'eitherOr'|'sniperHoldem'|'prisonPuzzle'|'cardJanggi'|'dicePoker'|'secretVault'|'treasureIsland'|'blind'|'morris'|'auction'|'point'|'remove'|'knight'|PuzzleGame|GrassGame|'mancala'|'bagh'|'secret'|'divine'|'equations'|'codeLock'|'pyramid'|'fragments'|'spot'|'scale'|'fence'|'tower'|'piece'|'memoryPoker'|'wallGo'|'montage'|'heavy13'|'colorLink'|'symmetry'|'threeRow'|'flags'|'coopPuzzle'|'gradation'|'bigSmall'|'tripleDice'|'wallGo2'|'auctionBingo'|'equationHighLow'|'hiddenWord'|'unknown'|'doubtBet'|'equationTower'|'hitStay'|'piggyBank'
export const botLevels=['easy','normal','hard'] as const
export type BotLevel=typeof botLevels[number]
export const titles={gemMarket:'Gem Black Market',zoo:'Zoo',sigilDeduction:'Sigil Deduction',halloweenMonster:'Halloween Monster',crookedCops:'Crooked Cops',virusGame:'The Virus Game',rulesRace:'Rules Race',chamberUnlock:'Piece / Secret Chamber Unlock',hiddenWell:'The Hidden Well',questionTruth:'Question & Truth',mysteryMarket:'Mystery Stock Market',eitherOr:'Either Or',sniperHoldem:'Sniper Hold’em',prisonPuzzle:'Prison Puzzle',cardJanggi:'Card Janggi',dicePoker:'Dice Poker',secretVault:'Secret Vault',treasureIsland:'Treasure Island',blind:'Blind Gomoku',morris:'Nine Men’s Morris',auction:'Time Auction',point:'Point Gomoku',remove:'Remove One',knight:'Knight’s Tour',hex:'Hexagon',rectangles:'Count the Rectangles',cubes:'Count the Cubes',exile:'Exile Rectangle Counting',mancala:'Balance Mancala',bagh:'Bagh Chal',secret:'Secret Number',grass1:'Laying Grass',grass3:'Lay the Grass',divine:'Divine Test',equations:'Equation Lights',codeLock:'Secret Code',pyramid:'Equation Pyramid',fragments:'Fragments of Memory',spot:'Spot the Difference',scale:'Scale Game',fence:'Loop Fence Puzzle',tower:'Word Tower',piece:'Piece Puzzle',memoryPoker:'Memory Poker',wallGo:'Wall Go',montage:'Montage',heavy13:'Heavy 13',colorLink:'Color Link',symmetry:'Symmetrical Puzzle',threeRow:'Four-Player Three in a Row',flags:'Flags Around the World',gradation:'Gradation',coopPuzzle:'Cooperative Puzzle',bigSmall:'Big Small',tripleDice:'Triple Dice',wallGo2:'Wall Go II',auctionBingo:'Auction Bingo',equationHighLow:'Equation High-Low',hiddenWord:'Hidden Word',unknown:'Unknown',doubtBet:'Doubt and Bet',equationTower:'Tower of Equations',hitStay:'Hit, Stay',piggyBank:'Piggy Bank'}
export const tutorials={
 gemMarket:'Seal a Piece bid for first exchange. Hold one hidden card and make one compulsory swap in each direction. Gems score by matching their kind in the three buyer slots; bombs deduct points but pay the holder +3 if another seat takes them. Your final score is your total times that of your secret friend.',
 zoo:'Order a secret three-animal trail and show just one species. Bid in secret on one of two four-tile lots, and pre-plan its columns. The lower combined total wins; its unique high bidder’s plan is dropped onto the shared 5 × 5 reserve. Everyone pays on success. Tied totals, tied high bids or an empty lower lot refund and retry once. Score each straight trail in either direction. Your private count condition can double the score. Five rounds; joint leads share the result.',
 sigilDeduction:'Original abstract Fan Mode. Twelve folios hide nine Crests and three Echoes. Every player starts with 16 influence. Secretly choose to inspect a folio for 1, survey an adjacent pair for 1, exchange two folios for 2, or pass. Purchases resolve from the rotating priority seat. Private notes and public survey counts follow the folios after an exchange. Then nominate a folio in secret or abstain. Only nominated glyphs are revealed, and more than one player can pick the same folio. A Crest grants 2 influence. An Echo or abstention adds 1 suspicion. After six rounds, lowest suspicion wins, then highest influence. No player is removed and nothing has real value.',
 halloweenMonster:'Start with five victory points and one Moonblade. Match the same invitation with up to two allies; that team stays for the game. Teammates can offer gifts before each round, but donors must keep a point. Seal one attack with a reusable Dagger (1) or a single-use Moonblade (3). Higher points act first. A finishing hit gains the monster’s reward and the next monster fills that lane immediately. After six rounds or an empty reserve and battlefield, allies share their exact average score.',
 crookedCops:'Read your private dossier. Thieves secretly travel up to two links and collect caches. Every officer can move one link and scan, or stay to attempt an arrest. Scans look for recent traces, not confirmed positions. Crooked officers privately see the live thieves and their arrests fail. Review arrests before escapes. When the chase ends, precincts seal their accusations. Ties expose no one. All loot and scores are fictional.',
 virusGame:'Read your secret role and lock one order per round. One opening marker moves around numbered seats, skipping seats that leave. Only aggregate marker counts are public. Citizens can collaborate on two workshop steps; Saboteurs, Marshal and Wildcard have separate goals. This is a fictional hidden-role tabletop game.',
 secretVault:'This is an original fan puzzle, not the TV clue trail. Inspect the room objects and read the route and shift notes. Add the shift to each engraved number and keep only its ones digit. Enter the four digits in route order, then align the three dials to collect one virtual seal for the whole team. You share five minutes and five code attempts. One private hint per stage costs the team twenty seconds.',
 dicePoker:'Dice Poker — original fan variant (unaired slot). Start with 20 fictional chips and pay 1 chip per round. You get five private dice. Reroll any selection once, or keep the original roll, then lock your hand. In the next phase, wager a fixed 2 chips or fold. A short stack can play just its ante. Only players still in reveal. Strongest to weakest: five of a kind, four of a kind, full house, straight, three of a kind, two pair, one pair, high dice. Compare repeated values first, then high remaining dice; a 2–6 straight beats 1–5. Exact ties split the pot; odd chips follow the rotating opener. If all fold, antes are returned. Timeouts lock the dice or fold. After ten rounds or when just one seat has chips left, the most chips wins. No real money.',
 prisonPuzzle:'This is an original fan puzzle, not a televised prison board. Choose an enamel piece, rotate it, then place it to cover its matching numbered pin without covering any other pin or tile. Flipping is available only when enabled. Fill the entire window within three minutes. Race on private boards, or enable shared turns for one cooperative board.',
 sniperHoldem:'Fan adaptation of the Season 2 prison match. Use four copies each of numbers 1 to 10. Start with 20 fictional chips and ante 1 per hand. See two private cards and two shared cards, then check, call, raise or fold. Two more shared cards open the second betting street. At most 3 chips per street, or less if a live seat cannot match, and one raise after the opening bet. Then each contender can declare a category plus rank to mark matching opponents last, without changing their cards or finding a backup hand. For example, 8 Straight means 4–8; a full house names the triple. Compare category, main number, top private card, then private sum. Tied leaders, or all contenders if all are sniped, split the pot. Folded cards stay hidden. After 8 hands or when one seat has chips, the highest stack wins. No real money.',
 eitherOr:'Seal ten private decisions across four linked games. Count cubes for tie priority, buzz on rectangles, fit a grass tile, then climb the Memory Poker ladder. Scores and fictional Pieces carry through. Short browser rounds, original puzzle boards and resized tables are fan adaptations.',
 rulesRace:'Draft a private condition and benefit. Optionally exchange your rule with a willing player. Roll, escape jail, and use dice-landed offices to take a ticket, roll again, or set a rule for everyone. Race 32 spaces; first to finish wins. This fan table uses bounded English blocks and fictional rewards.',
 questionTruth:'Each player privately arranges eight different cards; ranks rise left to right within each suit (A is low). Start with ten fictional tokens and seal a bid in 30 seconds. Both pay; ties start a new auction. The higher bidder asks a factual clue or submits the entire eight-rank order without suits. A wrong call gives no feedback. Each new auction adds two tokens. In this fan table, take two minutes to set up and one minute to act; after 36 auctions without a solution, draw.',
 hiddenWell:'An original digital fan puzzle. Examine four objects in each of three galleries. First place the four sigils in order. Then use the sum and difference to set Level and Flow. Finally trace six marked channels from A4 to D1 and recover the virtual Atlas Key. You have five minutes; using the private hint in a gallery costs thirty seconds. A party can race on private boards or share rotating turns.',
 chamberUnlock:'Fan adaptation of the Season 1 chamber discovery. Select one of three fragments, rotate it, then place its marked pin on a legal cell. Fill the entire outline without overlap. Read the four ordered number clues that appear and enter their digits at the fictional safe, keeping any initial zero. The five-minute clock covers all stages. Each wrong code costs ten seconds, up to five tries. In a party, each seat has its own tray; order successful unlocks by time including penalties. Solo players can continue into separate Blind Gomoku practice. No season Pieces or stakes.',
 hitStay:'Start with 20 fictional chips. Every hand costs two chips. Hit to draw a private card or stay to lock your total; the seventh card locks automatically. Aces count as 1 or 11, face cards as 10. Closest to 21 without going over takes the pot. Ties split it; if all bust, return the antes. Most chips after eight hands wins. A timed-out turn stays.',
 treasureIsland:'Start at E5 with 15 fictional chips and a one-square arrow. Secretly bid or pass on each of the two lots per seat. Only the winner pays; equal high bids use rotating seat priority. For each of up to five expeditions, rotate and join owned arrows without reusing a tile or crossing water, reefs or your own route. Only the endpoint is dug. The four squares beside E5 always hold clue caches; the treasure is two to four grid steps from E5. Caches give a private distance and row-parity clue. Find the treasure for a 10-point bonus and a win; same-round finders share it. Otherwise rank by unique caches, then closest dig. No loans.',
 piggyBank:'Each bank starts with one black and one white coin. Add one to five coins to your lower bank and pass it to another seat. The deposit is public, but the bank stays closed. The receiver claims the count of the requested color; black and white alternate each exchange. The first rival to doubt opens the bank. A wrong claim earns the caller one point and costs the receiver one; doubting an exact claim costs the caller one. The point loser starts again with a new bank. Up to four times, all but one seat can request fresh banks. The holdout may seal both counts for every bank: +3 for all correct, −2 otherwise. First to five points or the leader after 24 exchanges wins; ties share the lead. Fan table for 3–8 seats; solo seats you with three bots.',
 doubtBet:'Count a color across the table without seeing other hands. Wild cards count for the claimed color. In turn, accept and name a larger count, or doubt and match or counter the wager. On a match, reveal all hands; an exact or greater count defends the claim. On a fold, the challenger or claimant wins without revealing cards. Use fictional points or risk future card slots, but the final slot is protected. Most points plus remaining slots after four deals wins.',
 equationHighLow:'Start with twelve fictional chips; every dealt seat antes one per round. Your first card is private. Two open cards begin the first betting pass; a third starts the second. Check or call, raise to the table cap, or fold. Before the reveal, use all four numbers and one each of +, − and ÷; division happens first. Seal Low (closest to 1), High (closest to 20), or Swing with two arrangements that must win both lanes. Tied distances compare the strongest High or weakest Low card, by number then suit. The two lanes split the pot, odd chip to High; one winning lane or the last seat standing gets it all. Highest stack after four rounds wins; equal stacks share the lead.',
 unknown:'Roll a six-faced cube toward the center. Roll into one neighboring cube to push it if its landing is clear. Observe what sends a cube home, shifts its face, or earns an extra roll. Every two circuits the chamber opens a seal and names one hidden law. First to the center wins; after ten circuits, closest cubes share the lead.',
 equationTower:'Lift one or more blocks from the top of a stack, with an optional flip. Read a tower top down: start with a plain number, then use signed blocks and standard arithmetic precedence. Match both the height and the value. In a party, declare a move count, let rivals undercut it, then prove the lowest declaration in exactly that many moves. First to seven points or the leader after twelve rounds wins. Practice has three untimed puzzles.',
 hiddenWord:'Pick one private noun from your envelope. Every seat sets once in each of two rounds. On your setter turn, publish a related clue; each later stage gives a closer clue. Everyone else seals an answer or passes. You can use one of your two bonus seals to submit a second answer, once per defended word. All answers open together. Each correct reader earns a point; if nobody solves it, the setter earns 1, 2 or 3 for the current stage. Round 2 doubles the points. Highest total wins; ties share a rank.',
 coopPuzzle:'Fill the entire rectangular frame with the tray pieces: each covers three to five squares. Choose a piece, turn it, and aim its top-left corner; flipping is only allowed when enabled in setup. On your twenty-second turn, place one piece without overlap or remove one placed piece; everyone may suggest a fit without spending a turn. The team scores one point per covered square and clears the frame only when every square is filled, before five minutes or the turn limit of twenty plus three per player.',
 gradation:'Arrange the seven weights in secret, using each number once. Seal both trays to open the gates from left to right; the larger weight earns one point and a tie earns neither side a point. Win three gates in a row for one extra point, once per side per round. If marked gates are on, secretly choose one gate to earn an extra point if you win it. The higher total after five rounds wins; play one extra round if tied, then share a draw.',
 bigSmall:'Start with ten fictional chips and cards numbered 0–10. When the dealer shows a reference, the duelist seals an unused card and calls Big or Small. The bettor predicts its rank relative to the reference and stakes up to three chips. At reveal, the duelist earns the gap for a correct call, and the bettor gains or loses their stake for a correct or wrong prediction; equal cards refund the stake. Swap roles each round; play eighteen rounds or stop at an empty stack, with most chips winning and a two-round tiebreak for equal stacks.',
 mysteryMarket:'Start with 100 fictional chips. Use the three-step sample tape and round signals to infer the five price rules. Lock one ticket per round: buy or sell up to five shares per stock at the posted price. Only sell shares you own; sale proceeds can fund buys. Unsealed tickets do not trade. Demand can move prices after clearing. Before round seven, spend five chips once for a private rule dossier. Public hints arrive in rounds four and seven. After eight rounds, cash plus shares at final prices decides rank. Shared totals share rank.',
 auctionBingo:'In seven rounds, secretly choose a triangle, circle, or star. See where everyone chose, then seal a bid with whole coins from your 30-coin purse, or pass. Everyone pays their bid; the highest positive bid earns one shape per ticket, splitting ties evenly and discarding leftovers. The most expensive lots stay sealed and shapes are revealed after round seven. Rank by completed rows, columns and diagonals, then filled cells, then coin value left. Coins have no value outside this game.',
 tripleDice:'Two dice are open, one is private to you, and one stays blind. Choose three dice from your tray. Forecast your base points and seal. Triple beats straight, double, then high dice. Base is seats minus rank, averaging ties; a correct forecast adds three, a miss subtracts one, and points stop at zero. Highest total after eight rounds wins; points have no value outside the game.',
 flags:'Study twelve named flags for forty seconds. In Recall, select up to twelve of the previously seen flags from twenty options. In Name match, pair the study names to the twenty flags; in either mode you have sixty seconds. Seal once: hits add one, mistakes subtract one, scores cannot go below zero, and higher score then faster seal wins with exact ties shared.',
 threeRow:'Stamp an empty square and make a line of three Laurels for three Ally points. Saboteur scores three for a Thorn line or no Laurel line after twelve turns; each Ally may bluff with Thorn twice. Every seat seals a private ballot for another player. A strict majority of Allies must find the Saboteur for two Ally points; otherwise Saboteur gets two.',
 symmetry:'Rotate the tiles and place all of them on your private board. Do not overlap. The whole shape must be connected edge to edge, and the occupied cells must match across the marked mirror line. You have four minutes. Fastest full solve wins; otherwise, most tiles in a connected symmetric shape wins. Exact ties share a rank.',
 cardJanggi:'Secretly arrange the animal cards. Lock five cards if you start or four if you play second; after the opening, each reload uses all five. Both reveal their first card together. Use the face-up move on any one of your pieces and reveal the next card. Capture the rival great piece or take yours to its starting square. Win two rounds to take the match. You have 3 minutes to order cards and 90 seconds to move, or the rival takes your turn. This fan table skips a card with no legal move, defaults expired layouts, and draws rounds after 100 turns. The rival gets 30 seconds to choose for you, after which the host makes a legal move.',
 colorLink:'Place a matching pair on any two open cells. Accept your opponent’s pair to keep playing, or challenge if the pairs cannot all connect. Every route needs at least six cells, including both endpoints. Routes use horizontal and vertical steps and never share a cell. If you challenge a connectable board, the placer wins the round. Accept six pairs to race; the first complete valid set of paths wins. Win two rounds to take the match.',
 heavy13:'Private rounds start by locking one number and one color. Reveal together: rainbow first, then descending numbers, with equal numbers called clockwise from the marker. On your call, place on the matching stand or choose any stand with rainbow. You can defer once, except on the final regular call. Deferred players place in reverse pass order. At 13 or more, take every old cube as one penalty each; your new cube remains. Both hands refill after seven rounds. After 14 rounds, fewest penalties wins, then older most recent penalty.',
 montage:'Watch one portrait every three seconds. Buzz before a portrait disappears if you have seen it earlier in this round. The first correct buzz earns one fictional Piece and clears the round. An incorrect buzz adds one team error; the eleventh error or any missed repeat ends the match. Clear all five rounds together.',
 wallGo2:'Draft a square and a round in a three-player game; duelists draft two squares and start with two rounds on the board. Move a square 1–2 tiles straight or move a round 1 tile, optionally turning for a second step. Then build on an open edge beside your piece. Three-player tables grant one wall breach per seat. Only rooms with one owner score. The most tiles wins; the largest single room breaks a tie. Each action has 90 seconds.',
 wallGo:'Stay or move up to two open orthogonal steps without passing through the other pawn. Pick a square, then a marked edge to place the wall and end your turn. When your pawns are separated, the larger connected territory wins. If the board is still shared after 40 turns, or territories are equal, draw. If your turn clock expires, your pawn stays and the table places an adjacent wall.',
 memoryPoker:'Memorize twenty cards in twenty-five seconds. When the cards turn over, choose five positions and lock your hand in thirty seconds. Standard poker ranks decide each round; tied hands split rank points. Play four rounds with no betting.',
 piece:'Fill the silhouette with the pieces in the tray. Select, rotate and place one piece at a time; it cannot overlap another or extend beyond the target. You have four minutes, and a clue costs twenty seconds. In a party, each action passes control to the next seat.',
 tower:'Build distinct words from the given theme. Read each column from top to bottom and use every letter. Take turns to add, return or swap up to two tiles. The team has four minutes or a shared turn limit.',
 fence:'Draw a single closed fence. Every number says how many of its four borders belong to the loop. Cross out edges to keep notes. Everyone gets four minutes and a private grid.',
 scale:'Four mineral weights are hidden. Compare them with the brass reference, then submit one team answer. You have five minutes and up to twelve weighings.',
 spot:'Compare the two specimen trays. Select each changed region only once. Wrong regions deduct five seconds. You have 90 seconds; most differences found wins, then time to the last find plus penalties.',
 fragments:'Study the exhibit. After it disappears, take turns answering. Default clocks are 45 seconds to study and 20 seconds per question. In casual play the team needs five out of six correct; strict mode ends at the first miss.',
 pyramid:'Build the target using one tile with its two immediate lower neighbors. Choose the tiles in expression order, then select two operators and a grouping. Each of eight puzzles lasts up to 45 seconds; the first correct answer earns two points, and other correct answers earn one.',
 codeLock:'Deduce the order of four different cards from the clue sheet. In a room, you have three tries in three minutes; each miss deducts 15 seconds from your clock. Practice gives feedback and retries. First exact answer wins, or the highest positional score at the end.',
 equations:'Hide a true eight-character equation. Take turns guessing your rival’s equation. Patterned lights show which symbols match. You each get up to eight guesses. Both players get the same number of attempts.',
 divine:'Arrange the symbolic tiles so every row, column and both diagonals have the same sum. The engraved tile is fixed. Tap a tile, then a cell, or drag it into place.',
 grass1:'Draft and rotate tiles to build the largest solid square. You have one redraw in nine rounds.',
 grass3:'Trade draft spots by mutual agreement or keep your position. Draft tiles, expand your territory and cover marked bonus cells over four rounds.',
 bagh:'A traditional Nepali duel. Goats place twenty pieces, then slide on marked lines. Four tigers can step or jump a goat along a straight line. Tigers win with five captures; goats win by trapping every tiger. The next leg swaps roles.',
 secret:'Nobody sees even their own number. Agree with another player to spend matching tickets and learn a private math clue. After four contact rounds, lock a guess for yourself and optionally two other seats. Correct self earns four; each correct other earns two, each wrong other costs one.',

 mancala:'Take turns placing four stones per player, at most two per pit during setup. Then choose a pit containing one of your stones and sow its entire stack clockwise, bottom first. The owner of the last stone earns points in the destination color. Keep all three scores high; your lowest color score ranks first.',
 exile:'Count every axis-aligned rectangle that totals zero on a signed grid. Single tiles and squares count. Each of three grids gives you 90 seconds and one private answer. Most correct wins; ties go to the lower cumulative time on correct answers.',
 cubes:'Count every unit cube, including ones supporting other cubes. Switch between three table angles or inspect each numbered layer. Lock one answer in 25 seconds; there are five stacks.',

 hex:'Memorize the numbers for 30 seconds. Then select three contiguous tiles in a straight line that add up to the target. Each correct answer earns a point. A new board appears after four of the eight targets.',
 rectangles:'Count every axis-aligned rectangle whose numbers add up to the target. Squares and single tiles count. There are four grids; each exact answer earns one point. You can highlight tiles to track your count.',
 remove:'Discard one of your two cards in secret. After the reveal, the lowest value kept by exactly one player earns two chips. Start with five chips and play eight rounds; ties can add up to three rounds.',
 knight:'Move in a chess knight’s L-shape, visiting every square once. You can undo and try another path. Finish the full board first or build the longest route before time runs out; closed tours must return within a knight move of the start.',
 point:'Place on a 13 × 13 board. A newly lengthened line scores 1 for three, 2 for four, or 5 for five or more; extensions of five-plus lines do not score again. After 20 moves each, highest score wins.',
 blind:'Take turns placing a stone on the 15 × 15 board. Choose any cover: the color on top never tells you the side underneath. Make five in a line to flip the stones and reveal each side. In solo practice, the bot echoes your last cover.',
 morris:'Place nine stones each on the marked points. A line of three on a drawn segment lets you remove an opposing stone. Once all stones are placed, slide to neighboring points; with three left, fly to any open point. A player with fewer than three stones or no legal move loses.',
 auction:'Start with a 60-second time bank. In each of eight timed rounds privately commit up to 15 seconds. Everyone pays their own bid; the highest positive bid wins the revealed reward, split across ties. Score wins, then time remaining.'
}
export const mills=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]]
export const points=[[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]]
const neighbors=(a:number,b:number)=>mills.some(m=>Math.abs(m.indexOf(a)-m.indexOf(b))===1&&m.includes(a)&&m.includes(b))
export type State={game:Game,gemMarket:GemMarketState|null,zoo:ZooState|null,sigilDeduction:SigilState|null,halloweenMonster:MonsterMatch|null,crookedCops:CopsState|null,virusGame:VirusState|null,rulesRace:Race|null,chamberUnlock:ChamberState|null,hiddenWell:Well|null,questionTruth:TruthState|null,mysteryMarket:MarketState|null,eitherOr:EitherState|null,sniperHoldem:SniperState|null,prisonPuzzle:Prison|null,cardJanggi:JanggiState|null,dicePoker:PokerState|null,secretVault:Vault|null,hitStay:HitState|null,treasureIsland:IslandState|null,piggyBank:PiggyBank|null,doubtBet:DoubtState|null,equationTower:EquationTower|null,coopPuzzle:Relay|null,gradation:Gradation|null,bigSmall:BigSmallState|null,auctionBingo:BingoState|null,tripleDice:DiceState|null,hiddenWord:HiddenState|null,unknown:UnknownState|null,flags:FlagsState|null,threeRow:ThreeRowState|null,timeHold:TimeHold|null,equationHighLow:EquationState|null,seats:string[],board:string[],blindCovers:(BlindCover|null)[]|null,turn:number,capture:boolean,placed:number[],winner:string|null,done:boolean,round:number,deadline:number,window:number,bids:Record<string,number>,scores:number[],credits:number[],last:number[]|null,plies:number,quiet:number,history:Record<string,number>,publicMoves:number[],hands:Record<string,Card[]>,seed:number,paths:Record<string,number[]>,knightBestPaths:Record<string,number[]>,tour:number[],size:TourSize,closed:boolean,reached:Record<string,number>,reveal:{round:number,winner:string|null}|null,puzzleStage:'study'|'answer',spent:number[],opened:number,mancala:Mancala|null,bagh:Bagh|null,secret:Secret|null,grass:Grass|null,divine:Divine|null,equations:Equations|null,codeLock:CodeLock|null,pyramid:Pyramid|null,fragments:Fragments|null,spot:Spot|null,scale:Scale|null,fence:Fence|null,tower:Tower|null,piece:Piece|null,memoryPoker:MemoryPoker|null,memoryDuel:MemoryDuelState|null,wallGo:WallGo|null,wallGo2:WallGo2|null,montage:Montage|null,heavy13:Heavy13|null,colorLink:ColorLink|null,symmetry:Readonly<Record<string,SymmetryBoard>>|null}
type BoardAction=number|{from:number,to:number}
export type Action=BoardAction|string
export const blindCoverIds=[0,1,2,3,4,5,6] as const
export type BlindCover=typeof blindCoverIds[number]
const blindCoverBase=299_998_000, blindCellCount=15*15
export function blindCoverAction(cell:number,cover:BlindCover){
 if(!Number.isInteger(cell)||cell<0||cell>=blindCellCount||!blindCoverIds.includes(cover))throw new RangeError('Invalid Blind Gomoku cell or cover.')
 return blindCoverBase+cell*blindCoverIds.length+cover
}
export const isDuel=(g:Game)=>g==='blind'||g==='morris'||g==='point'||g==='bagh'||g==='equations'||g==='wallGo'||g==='colorLink'||g==='bigSmall'||g==='cardJanggi'||g==='questionTruth'
export const minSeats=(g:Game,solo=false)=>g==='gemMarket'?gemRules.min:g==='zoo'?3:g==='sigilDeduction'?sigilRules.min:g==='halloweenMonster'?monsterRules.min:g==='crookedCops'?copsMin:g==='virusGame'?(solo?virusRules.practice:virusRules.min):g==='rulesRace'?raceRules.min:g==='chamberUnlock'||g==='hiddenWell'?1:g==='eitherOr'?4:g==='prisonPuzzle'?1:g==='piggyBank'?(solo?piggyRules.practiceSeats:piggyRules.min):g==='treasureIsland'||g==='montage'||g==='equationTower'?(solo?1:2):g==='knight'||g==='divine'||g==='codeLock'||g==='pyramid'||g==='fragments'||g==='spot'||g==='scale'||g==='fence'||g==='tower'||g==='piece'||g==='memoryPoker'||g==='symmetry'||g==='flags'||g==='coopPuzzle'||g==='secretVault'||isPuzzle(g)?1:g==='remove'||g==='secret'||g==='threeRow'||g==='hiddenWord'?3:2
export const simultaneous=(g:Game)=>g!=='gemMarket'&&g!=='virusGame'&&g!=='rulesRace'&&g!=='eitherOr'&&!isDuel(g)&&g!=='mancala'&&g!=='piece'&&g!=='coopPuzzle'&&g!=='montage'&&g!=='heavy13'&&g!=='threeRow'&&g!=='wallGo2'&&g!=='equationHighLow'&&g!=='doubtBet'&&g!=='hitStay'&&g!=='piggyBank'&&g!=='sniperHoldem'&&!isGrass(g)
export function start(game:Game,seats:string[],window:number,now:number,options:{gemIndex?:(upper:number)=>number,zooIndex?:(upper:number)=>number,sigilDeal?:SigilState['deal'],virusIndex?:(bound:number)=>number,wellCoop?:boolean,truthIndex?:(upper:number)=>number,eitherDeckIndex?:(n:number)=>number,sniperDeal?:SniperState['deal'],prisonSize?:PrisonSize,prisonReflect?:boolean,prisonCoop?:boolean,pokerDeal?:PokerState['deal'],hitShoes?:HitState['shoes'],seed?:number,islandIndex?:(upper:number)=>number,size?:TourSize,closed?:boolean,divineSide?:DivineSide,divineHard?:boolean,solo?:boolean,fragmentStrict?:boolean,fragmentCount?:FragmentCount,fragmentStudyMs?:number,fragmentRecallMs?:number,memoryPokerPeek?:boolean,memoryDuelDeal?:MemoryDuelDeal,holdAuction?:boolean,symmetryAxis?:SymmetryAxis,flagsMode?:FlagsMode,coopReflect?:boolean,gradationMarked?:boolean,diceDeal?:DiceState['deal'],equationDeals?:EquationState['decks'],hiddenIndex?:(upper:number)=>number,unknownIndex?:(upper:number)=>number,doubtDeals?:DoubtState['deals'],equationTowerMode?:EquationTowerMode}={}):State{
 if(new Set(seats).size!==seats.length||seats.length<minSeats(game,options.solo)||seats.length>(game==='gemMarket'?(options.solo?gemRules.solo:gemRules.max):game==='zoo'?(options.solo?3:zooMaxSeats):game==='virusGame'?(options.solo?virusRules.practice:virusRules.max):game==='rulesRace'?raceRules.max:game==='chamberUnlock'?chamberRules.max:game==='sniperHoldem'?sniperRules.max:game==='dicePoker'?pokerRules.maxSeats:game==='hitStay'?hitRules.maxSeats:game==='piggyBank'?(options.solo?piggyRules.practiceSeats:piggyRules.max):game==='doubtBet'?doubtMaxSeats:game==='unknown'?unknownMaxSeats:game==='wallGo2'?3:game==='threeRow'?4:game==='heavy13'?7:game==='mancala'||game==='tripleDice'||game==='equationHighLow'||game==='equationTower'?8:game==='grass1'?12:16)||(isDuel(game)&&seats.length!==2))throw Error('Invalid seats')
 const {size=5,closed=false,seed=31337}=options
 const symmetry=game==='symmetry'?startSymmetryBoards(seats,seed,now,options.symmetryAxis):null
 const tour=game==='knight'?tourRoute(size,closed,seed):[]
 const memoryDuel=game==='memoryPoker'&&options.memoryDuelDeal?memoryDuelStart([seats[0],seats[1]],options.memoryDuelDeal,now):null
 if(memoryDuel&&seats.length!==2)throw Error('Invalid duel seats')
 const hands=game==='remove'?Object.fromEntries(deal(seats.length,seed).map((cards,i)=>[seats[i],cards])):{}
 const timeHold=game==='auction'&&options.holdAuction?timeHoldStart(seats,now):null
 const heavy13=game==='heavy13'?heavy13Start(seats,now,{lockMs:window,actionMs:window,marker:(seed>>>0)%seats.length}):null
 const secretVault=game==='secretVault'?vaultStart(seats,seed,now):null
 const prisonPuzzle=game==='prisonPuzzle'?prisonStart(seats,seed,now,{size:options.prisonSize,reflect:options.prisonReflect,coop:options.prisonCoop}):null
 const hiddenWell=game==='hiddenWell'?wellStart(seats,seed,now,options.wellCoop):null
 const sigilDeduction=game==='sigilDeduction'?sigilStart(seats,seed,now,window,options.sigilDeal):null
 const halloweenMonster=game==='halloweenMonster'?monsterStart(seats,seed,now):null
 const coopPuzzle=game==='coopPuzzle'?relayStart(seats,seed,now,options.coopReflect):null
 const gradation=game==='gradation'?gradationStart(seats,seed,now,window,options.gradationMarked):null
 const mysteryMarket=game==='mysteryMarket'?marketStart(seats,now,window,seed):null
 const crookedCops=game==='crookedCops'?copsStart(seats,now,window,seed):null
 const auctionBingo=game==='auctionBingo'?bingoStart(seats,now,window):null
 const tripleDice=game==='tripleDice'?diceStart(seats,now,window,seed,options.diceDeal):null
 const unknown=game==='unknown'?unknownStart(seats,seed,now,window,options.unknownIndex):null
 const piggyBank=game==='piggyBank'?piggyStart(seats,seed,now,options.solo):null
 const equationTower=game==='equationTower'?equationTowerStart(seats,seed,now,options.equationTowerMode):null
 const hiddenWord=game==='hiddenWord'?hiddenStart(seats,seed,now,window,options.hiddenIndex):null
 const flags=game==='flags'?flagsStart(seats,seed,now,options.flagsMode):null
 const threeRow=game==='threeRow'?createThreeRow(seats,now,seed,window):null
 const truthIndex=game==='questionTruth'?(options.truthIndex??seededTruthIndex(seed)):null
 const questionTruth=truthIndex?truthStart(seats,now,[dealTruth(truthIndex),dealTruth(truthIndex)]):null
 const bigSmall=game==='bigSmall'?bigSmallStart(seats,seed):null
 const equationHighLow=game==='equationHighLow'?highLowStart(seats,seed,now,window,options.equationDeals):null
 const doubtBet=game==='doubtBet'?doubtStart(seats,seed,now,window,options.doubtDeals):null
 const chamberUnlock=game==='chamberUnlock'?chamberStart(seats,seed,now):null
 const sniperHoldem=game==='sniperHoldem'?sniperStart(seats,seed,now,window,options.sniperDeal):null
 const dicePoker=game==='dicePoker'?pokerStart(seats,seed,now,window,options.pokerDeal):null
 const hitStay=game==='hitStay'?hitStart(seats,seed,now,window,options.hitShoes):null
 const rulesRace=game==='rulesRace'?raceStart(seats,seed,now):null
 const treasureIsland=game==='treasureIsland'?islandOpen(seats,seed,now,window,options.islandIndex):null
 const eitherOr=game==='eitherOr'?eitherStart(seats,seed,now,window,options.eitherDeckIndex):null
 let seedForRoles=seed
 const virusGame=game==='virusGame'?virusStart(seats,now,window,options.virusIndex??(n=>{
  seedForRoles=(Math.imul(seedForRoles,1664525)+1013904223)>>>0
  return Math.floor(seedForRoles/2**32*n)
 })):null
 const result:State={gemMarket:null,zoo:null,sigilDeduction,halloweenMonster,crookedCops,virusGame,rulesRace,chamberUnlock,hiddenWell,questionTruth,mysteryMarket,eitherOr,sniperHoldem,prisonPuzzle,cardJanggi:null,dicePoker,secretVault,hitStay,treasureIsland,piggyBank,equationTower,doubtBet,equationHighLow,coopPuzzle,gradation,bigSmall,auctionBingo,tripleDice,hiddenWord,unknown,flags,threeRow,symmetry,colorLink:game==='colorLink'?colorLinkStart(seats,now,window):null,heavy13,timeHold,montage:game==='montage'?montageStart(seats,seed,now,options.solo?'practice':'match'):null,wallGo:game==='wallGo'?wallGoStart(seats):null,wallGo2:game==='wallGo2'?wallGo2Start(seats):null,memoryDuel,memoryPoker:game==='memoryPoker'&&!memoryDuel?memoryPokerStart(seed,seats,now,options.memoryPokerPeek):null,piece:game==='piece'?pieceStart(seed):null,tower:game==='tower'?towerStart(seed,seats.length):null,fence:game==='fence'?fenceStart(seed,seats):null,scale:game==='scale'?scaleStart(seed):null,spot:game==='spot'?spotStart(seed,seats):null,fragments:game==='fragments'?fragmentStart(seed,options.fragmentStrict??false,options.fragmentCount??12,options.fragmentRecallMs):null,pyramid:game==='pyramid'?pyramidStart(seed,1):null,codeLock:game==='codeLock'?codeStart(seats.length,seed,options.solo??false):null,equations:game==='equations'?equationStart():null,divine:game==='divine'?divineInit(options.divineSide??7,seed,options.divineHard??false,seats):null,grass:isGrass(game)?grassStart(game,seats.length,seed):null,bagh:game==='bagh'?baghInit():null,secret:game==='secret'?initSecret(seats.length,seed):null,mancala:game==='mancala'?makeMancala(seats.length):null,game,seats,blindCovers:game==='blind'?Array(blindCellCount).fill(null):null,board:Array(game==='blind'?blindCellCount:game==='morris'?24:game==='point'?169:0).fill(''),turn:0,capture:false,placed:[0,0],winner:null,done:false,round:1,deadline:memoryDuel?.deadline??now+(game==='memoryPoker'?memoryPokerStudy:game==='hex'?30000:game==='fragments'?(options.fragmentStudyMs??45_000):game==='spot'?spotWindow:game==='scale'?scaleWindow:game==='fence'?fenceTime:game==='tower'?towerTime:game==='piece'?pieceTime:game==='symmetry'?symmetryTime:window),window,puzzleStage:game==='hex'?'study':'answer',opened:now,spent:seats.map(()=>0),bids:{},scores:seats.map(()=>game==='remove'?5*720720:game==='knight'?720720:0),credits:seats.map(()=>60000),last:null,plies:0,quiet:0,history:{},publicMoves:[],hands,seed,paths:Object.fromEntries(seats.map(id=>[id,tour.slice(0,1)])),knightBestPaths:game==='knight'?Object.fromEntries(seats.map(id=>[id,tour.slice(0,1)])):{},tour,size,closed,reached:isPuzzle(game)?{}:Object.fromEntries(seats.map(id=>[id,now])),reveal:null}
 return game==='gemMarket'?syncGemMarket(result,gemStart(seats,window,now,seed,options.gemIndex)):game==='zoo'?syncZoo(result,zooStart(seats,seed,now,window,options.zooIndex)):sigilDeduction?syncSigil(result,sigilDeduction):halloweenMonster?syncMonster(result,halloweenMonster):crookedCops?syncCops(result,crookedCops):virusGame?syncVirus(result,virusGame):rulesRace?syncRace(result,rulesRace):chamberUnlock?syncChamberUnlock(result,chamberUnlock):hiddenWell?syncWell(result,hiddenWell):questionTruth?syncTruth(result,questionTruth):mysteryMarket?syncMarket(result,mysteryMarket):sniperHoldem?syncSniper(result,sniperHoldem):prisonPuzzle?syncPrison(result,prisonPuzzle):game==='cardJanggi'?syncJanggi(result,janggiStart(seats,now,seed)):dicePoker?syncDicePoker(result,dicePoker):secretVault?syncSecretVault(result,secretVault):eitherOr?syncEither(result,eitherOr):hitStay?syncHitStay(result,hitStay):treasureIsland?syncIsland(result,treasureIsland):piggyBank?syncPiggy(result,piggyBank):equationTower?syncEquationTower(result,equationTower):doubtBet?syncDoubt(result,doubtBet):unknown?syncUnknown(result,unknown):equationHighLow?syncHighLow(result,equationHighLow):coopPuzzle?syncRelay(result,coopPuzzle):gradation?syncGradation(result,gradation):bigSmall?syncBigSmall(result,bigSmall):auctionBingo?syncBingo(result,auctionBingo):tripleDice?syncDice(result,tripleDice):hiddenWord?syncHiddenWord(result,hiddenWord):flags?syncFlags(result,flags):threeRow?syncThreeRow(result,threeRow):result
}
export function schedule(ids:string[]):string[][] {
 const ring=[...ids]; if(ring.length%2)ring.push('')
 const rounds:string[][]=[]
 for(let k=0;k<ring.length-1;k++){
  for(let i=0;i<ring.length/2;i++){const a=ring[i],b=ring[ring.length-1-i];if(a&&b)rounds.push(k%2?[b,a]:[a,b])}
  ring.splice(1,0,ring.pop()!)
 }
 return [...rounds,...rounds.map(([a,b])=>[b,a])]
}
const inMill=(board:string[],i:number)=>mills.some(m=>m.includes(i)&&m.every(j=>board[j]===board[i]))
const complete=(g:State,winner:string|null)=>({...g,winner,done:true})
const own=(g:State,seat:string)=>g.board.reduce<number[]>((ls,v,i)=>v===seat?[...ls,i]:ls,[])
function legal(g:State,seat:string):BoardAction[]{
 if(g.done)return []
 if(g.gemMarket||g.zoo||g.sigilDeduction||g.halloweenMonster||g.crookedCops||g.virusGame||g.rulesRace||g.chamberUnlock||g.hiddenWell||g.questionTruth||g.mysteryMarket||g.eitherOr||g.sniperHoldem||g.prisonPuzzle||g.cardJanggi||g.dicePoker||g.secretVault||g.hitStay||g.treasureIsland||g.piggyBank||g.equationTower||g.doubtBet||g.equationHighLow||g.coopPuzzle||g.gradation||g.bigSmall||g.auctionBingo||g.tripleDice||g.hiddenWord||g.unknown||g.flags||g.threeRow||g.grass||g.divine||g.equations||g.codeLock||g.pyramid||g.fragments||g.spot||g.scale||g.fence||g.tower||g.piece||g.memoryPoker||g.memoryDuel||g.wallGo||g.wallGo2||g.montage||g.heavy13||g.colorLink||g.symmetry)return []
 if(g.bagh)return g.seats[g.turn]===seat?baghActions(g.bagh,g.turn):[]
 if(g.mancala){
  if(g.seats[g.turn]!==seat)return []
  const setup=g.mancala.placements<g.seats.length*4
  return g.mancala.pits.flatMap((p,i)=>(setup?p.length<2:p.includes(g.turn))?[i]:[])
 }
 if(g.game==='knight'){const path=g.paths[seat];return path?[...tourLegal(path,g.size,g.closed),...(path.length>1?[-1]:[])]:[]}
 if(g.game==='remove')return g.hands[seat]&&!Object.hasOwn(g.bids,seat)?[0,1]:[]
 if(g.game==='auction'||g.seats[g.turn]!==seat)return []
 const opens=g.board.reduce<number[]>((ls,v,i)=>v===''?[...ls,i]:ls,[])
 if(g.game==='blind'||g.game==='point')return opens
 if(g.capture){
  const opponent=own(g,g.seats[1-g.turn])
  const exposed=opponent.filter(i=>!inMill(g.board,i))
  return exposed.length?exposed:opponent
 }
 if(g.placed[g.turn]<9)return opens
 const pieces=own(g,seat)
 return pieces.flatMap(from=>opens.filter(to=>pieces.length===3||neighbors(from,to)).map(to=>({from,to})))
}
function next(g:State):State{
 g.turn=1-g.turn
 if(g.game==='morris'&&g.placed[g.turn]>=9&&(own(g,g.seats[g.turn]).length<3||!legal(g,g.seats[g.turn]).length))return complete(g,g.seats[1-g.turn])
 if(g.game==='morris'&&g.placed.every(n=>n===9)){
  const key=g.turn+':'+g.board.join(',')
  const count=(g.history[key]??0)+1
  g.history={...g.history,[key]:count}
  if(count>=3||g.quiet>=50)return complete(g,null)
 }
 return g
}
export const reward=(round:number)=>[1,2,4,3,5,3,2,5][round-1]
function settle(g:State,now:number):State {
 const bids=g.seats.map(s=>g.bids[s]??0), high=Math.max(...bids), tied=bids.filter(v=>v===high).length
 // 720720 is divisible by all possible tied counts up to 16. Score units stay exact.
 const scores=g.scores.map((score,i)=>score+(high>0&&bids[i]===high?720720*reward(g.round)/tied:0))
 const updated={...g,last:bids,scores,credits:g.credits.map((n,i)=>n-bids[i]),bids:{}}
 if(g.round===8||updated.credits.every(c=>c===0)){const leaders=g.seats.filter((_,i)=>scores[i]===Math.max(...scores));const best=Math.max(...leaders.map(s=>updated.credits[g.seats.indexOf(s)]));const tied=leaders.filter(s=>updated.credits[g.seats.indexOf(s)]===best);return complete(updated,tied.length===1?tied[0]:null)}
 return {...updated,round:g.round+1,deadline:now+g.window}
}
function settleRemove(g:State,now:number):State{
 const kept=g.seats.map(s=>Object.hasOwn(g.bids,s)?g.hands[s][1-g.bids[s]].value:0)
 const best=lowestUnique(kept),winner=best?g.seats[kept.indexOf(best)]:null
 const scores=g.scores.map((v,i)=>v+(g.seats[i]===winner?2*720720:0))
 const top=g.seats.filter((_,i)=>scores[i]===Math.max(...scores))
 const scored={...g,last:kept,scores,bids:{},reveal:{round:g.round,winner}}
 if(g.round>=8&&(top.length===1||g.round>=11))return complete(scored,top.length===1?top[0]:null)
 const seed=(Math.imul(g.seed^g.round,1664525)+1013904223)>>>0
 return {...scored,round:g.round+1,deadline:now+g.window,seed,hands:Object.fromEntries(deal(g.seats.length,seed).map((cards,i)=>[g.seats[i],cards]))}
}
function settlePuzzle(g:State,now:number):State{
 const scores=g.scores
 const next={...g,last:g.seats.map(seat=>g.reached[seat]===1?1:0),bids:{},reached:{}}
 if(isPuzzle(g.game)&&g.round===puzzleRounds(g.game)){
  const top=g.seats.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]||g.spent[a]-g.spent[b])
  const [a,b]=top
  return complete(next,b===undefined||scores[a]>scores[b]||g.spent[a]<g.spent[b]?g.seats[a]:null)
 }
 const study=g.game==='hex'&&g.round===4
 return {...next,round:g.round+1,puzzleStage:study?'study':'answer',opened:now,deadline:now+(study?30000:g.window)}
}
function finishSecret(g:State){
 const scores=g.seats.map((_,i)=>secretScore(g.secret!,i)*720720)
 const top=g.seats.filter((_,i)=>scores[i]===Math.max(...scores))
 return complete({...g,scores},top.length===1?top[0]:null)
}
function settleCode(g:State,now:number):State{
 const s=g.codeLock!
 const points=codeScores(s)
 const solved=points.indexOf(4)
 if(solved<0&&!g.seats.every((_,i)=>codeClosed(s,i,now,g.deadline)))return g
 const top=Math.max(...points)
 const leaders=g.seats.filter((_,i)=>points[i]===top)
 return complete({...g,scores:points.map(n=>n*720720)},solved>=0?g.seats[solved]:top>0&&leaders.length===1?leaders[0]:null)
}
function settlePyramid(g:State,now:number):State{
 const answers=g.pyramid!.answers
 const last=g.seats.map(id=>answers[id]?.points??0)
 const scores=g.scores.map((n,i)=>n+last[i]*720720)
 const spent=g.spent.map((t,i)=>t+(answers[g.seats[i]]?.elapsed??0))
 if(g.round===pyramidRounds){
  const leaders=g.seats.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]||spent[a]-spent[b])
  const [a,b]=leaders
  return complete({...g,last,scores,spent},scores[a]>0&&(b===undefined||scores[a]!==scores[b]||spent[a]!==spent[b])?g.seats[a]:null)
 }
 return {...g,last,scores,spent,round:g.round+1,opened:now,deadline:now+g.window,pyramid:pyramidStart(g.seed,g.round+1)}
}
function settleFragment(g:State,correct:boolean,now:number):State{
 const f=g.fragments!,total=f.deal.questions.length
 const points=f.correct+Number(correct)
 const next={...f,correct:points,last:correct}
 if(g.round>=total||f.strict&&!correct)return complete({...g,fragments:{...next,passed:points>=fragmentNeed(f.strict,total)}},null)
 return {...g,fragments:next,turn:(g.turn+1)%g.seats.length,round:g.round+1,opened:now,deadline:now+f.recallMs}
}
function settleSpot(g:State,now:number):State{
 const spot=g.spot!
 if(!g.seats.every(id=>spotClosed(spot,id,now-g.opened)))return g
 const results=g.seats.map(id=>spotScore(spot.players[id]))
 const ranked=g.seats.map((_,i)=>i).sort((a,b)=>results[b][0]-results[a][0]||results[a][1]-results[b][1])
 const [a,b]=ranked
 return complete({...g,scores:results.map(([points])=>points*720720)},results[a][0]>0&&(b===undefined||results[a][0]!==results[b][0]||results[a][1]!==results[b][1])?g.seats[a]:null)
}
function settleFence(g:State):State{
 const results=fenceScores(g.fence!)
 const sorted=results.slice().sort((a,b)=>Number(b.elapsed!==null)-Number(a.elapsed!==null)||b.points-a.points||(a.elapsed??Infinity)-(b.elapsed??Infinity))
 const [best,next]=sorted
 const winner=(best.elapsed!==null||best.points>0)&&(!next||best.elapsed!==next.elapsed||best.points!==next.points)?best.id:null
 return complete({...g,scores:results.map(r=>r.points*720720)},winner)
}
function syncMemoryPoker(g:State,memoryPoker:MemoryPoker):State{
 return g.memoryPoker===memoryPoker?g:{...g,memoryPoker,round:memoryPoker.round,deadline:memoryPoker.deadline,
  scores:memoryPoker.scores,winner:memoryPoker.winner,done:memoryPoker.phase==='finished'}
}
export const memoryDuelTiePause=3500
function syncMemoryDuel(g:State,memoryDuel:MemoryDuelState):State{
 const winner=memoryDuel.result?.winner??null
 return g.memoryDuel===memoryDuel?g:{...g,memoryDuel,round:memoryDuel.dealNumber,
  deadline:memoryDuel.phase==='tie'?memoryDuel.openedAt+memoryDuelTiePause:memoryDuel.deadline??memoryDuel.openedAt,
  winner,done:memoryDuel.phase==='finished',scores:g.seats.map(seat=>seat===winner?720720:0)}
}
export function redealMemoryDuel(g:State,deck:MemoryDuelDeal,now:number):State{
 if(!g.memoryDuel||g.memoryDuel.phase!=='tie'||now<g.deadline)return g
 const duel=memoryDuelRedeal(g.memoryDuel,deck,now)
 return duel?syncMemoryDuel(g,duel):g
}
function stepWallGo(g:State,seat:string,action:number,now:number):State|null{
 const wallGo=g.wallGo&&wallGoPlay(g.wallGo,seat,action)
 if(!wallGo)return null
 const scores=wallGoTerritory(wallGo.pawns,wallGo.walls).scores.map(n=>n*720720)
 return {...g,wallGo,turn:wallGo.turn,plies:wallGo.turns,publicMoves:[...g.publicMoves,action],
  opened:now,deadline:now+g.window,winner:wallGo.winner,done:wallGo.end!==null,scores}
}
function stepWallGo2(g:State,seat:string,action:number,now:number):State|null{
 const wallGo2=g.wallGo2&&wallGo2Play(g.wallGo2,seat,action)
 if(!wallGo2)return null
 const winners=wallGo2.result?.winners??[]
 return {...g,wallGo2,turn:wallGo2.turn,plies:wallGo2.turns,publicMoves:[...g.publicMoves,action],
  opened:now,deadline:now+g.window,winner:winners.length===1?winners[0]:null,done:wallGo2.result!==null,
  scores:wallGo2Score(wallGo2).totals.map(n=>n*720720)}
}
export function syncTimeHold(g:State,timeHold:TimeHold):State{
 if(g.timeHold===timeHold)return g
 const final=timeHold.phase==='finished'?timeHoldView(timeHold,null,timeHold.lastHostAt):null
 return {...g,timeHold,round:timeHold.round,done:!!final,winner:final?.winner??null,scores:timeHold.tokens.map(n=>n*720720)}
}
function syncMontage(g:State,montage:Montage):State{
 return montage===g.montage?g:{...g,montage,round:montage.round,deadline:montage.nextAt??0,
  done:montage.phase==='finished',scores:montage.pieces.map(p=>p*720720)}
}
export function openMontageRound(g:State,round:number,now:number):State{
 const m=g.montage
 if(!m||round!==m.round+(m.phase==='between'?1:0))return g
 return syncMontage(g,montageOpenRound(m,now))
}
export function submitMontageBuzz(g:State,seat:string,command:MontageCommand,now:number){
 if(!g.montage)return {game:g,result:'not-live' as const}
 const {state,result}=montageBuzz(g.montage,seat,command,now)
 return {game:syncMontage(g,state),result}
}
// Place consumes a base turn (+2); a pass and its later return each
// increase the slot by one. Slots never repeat within one revealed round.
export function heavy13Slot(s:Heavy13){
 return s.phase==='resolve'?2*(s.order.length-s.pending.length)-s.deferred.length:null
}
function syncHeavy13(g:State,heavy13:Heavy13):State{
 if(heavy13===g.heavy13)return g
 const current=heavy13.pending[0]??heavy13.deferred.at(-1)
 return {...g,heavy13,round:heavy13.round,turn:current??0,deadline:heavy13.deadline??0,
  opened:heavy13.openedAt,done:heavy13.phase==='finished',winner:heavy13.winner,scores:heavy13.penalties.map(n=>n*720720)}
}
export function playHeavy13(g:State,seat:string,action:unknown,now:number):State|null{
 const next=g.heavy13&&heavy13Action(g.heavy13,seat,action,now)
 return next?syncHeavy13(g,next):null
}
function syncJanggi(g:State,cardJanggi:JanggiState):State{
 return {...g,cardJanggi,round:cardJanggi.round,turn:cardJanggi.turn??cardJanggi.starter,
  deadline:cardJanggi.deadline??0,done:cardJanggi.phase==='finished',winner:cardJanggi.winner,scores:cardJanggi.score.map(n=>n*720720)}
}
export function playCardJanggi(g:State,seat:string,action:JanggiAction,now:number):State|null{
 const next=g.cardJanggi&&janggiAct(g.cardJanggi,seat,action,now)
 return next?syncJanggi(g,next):null
}
function syncColorLink(g:State,colorLink:ColorLink):State{
 return colorLink===g.colorLink?g:{...g,colorLink,round:colorLink.round,turn:colorLink.actor===g.seats[1]?1:0,
  deadline:colorLink.deadline??0,done:colorLink.phase==='finished',winner:colorLink.winner,scores:colorLink.score.map(n=>n*720720)}
}
export function playColorLink(g:State,seat:string,action:LinkAction,now:number):State|null{
 const next=g.colorLink&&colorLinkAct(g.colorLink,seat,action,now)
 return next?syncColorLink(g,next):null
}
function startSymmetryBoards(seats:string[],seed:number,now:number,axis?:SymmetryAxis){
 const fresh=symmetryStart(seed,now,axis)
 return Object.fromEntries(seats.map(seat=>[seat,fresh]))
}
function symmetryRanking(boards:NonNullable<State['symmetry']>){
 const rows=Object.entries(boards).map(([seat,board])=>({seat,score:symmetryView(board).score}))
 rows.sort((a,b)=>compareSymmetryScores(a.score,b.score))
 return rows.map(row=>({...row,rank:rows.findIndex(previous=>compareSymmetryScores(previous.score,row.score)===0)+1}))
}
function settleSymmetry(g:State):State{
 const boards=g.symmetry
 if(!boards||g.done||!g.seats.every(seat=>boards[seat].finished))return g
 const rows=symmetryRanking(boards)
 const best=rows[0]
 const winner=(best.score.solved||best.score.partial>0)&&rows[1]?.rank!==1?best.seat:null
 return complete({...g,scores:g.seats.map(seat=>{
  const result=rows.find(row=>row.seat===seat)!.score
  return (result.solved?result.placed:result.partial)*720720
 })},winner)
}
function syncSecretVault(g:State,p:Vault):State{
 return {...g,secretVault:p,deadline:p.deadline,done:p.phase==='finished',scores:g.seats.map(()=>0)}
}
export function playSecretVault(g:State,seat:string,a:VaultAction,now:number){
 const next=g.secretVault&&vaultStep(g.secretVault,seat,a,now)
 return next?syncSecretVault(g,next):null
}
function syncPrison(g:State,p:Prison):State{
 const standing=p.results?.[0],shared=p.coop||p.results?.[1]?.rank===1
 const winner=standing?.cells&&!shared&&g.seats.length>1?standing.seat:null
 return {...g,prisonPuzzle:p,deadline:p.deadline,done:p.done,winner,
  scores:g.seats.map(seat=>(p.results?.find(row=>row.seat===seat)?.cells??0)*720720)}
}
export function playPrisonPuzzle(g:State,seat:string,action:PrisonAction,now:number){
 const next=g.prisonPuzzle&&prisonPlay(g.prisonPuzzle,seat,action,now)
 return next?syncPrison(g,next):null
}
function syncWell(g:State,p:Well):State{
 const top=p.results?.[0]
 const winner=top?.stages&&!p.coop&&g.seats.length>1&&p.results?.[1]?.rank!==1?top.seat:null
 return {...g,hiddenWell:p,deadline:p.opened+wellRules.durationMs,done:!!p.results,winner,
  scores:g.seats.map(seat=>(p.results?.find(row=>row.seat===seat)?.stages??0)*720720)}
}
export function playHiddenWell(g:State,seat:string,action:WellAction,now:number){
 const next=g.hiddenWell&&wellPlay(g.hiddenWell,seat,action,now)
 return next?syncWell(g,next):null
}
function syncMonster(g:State,p:MonsterMatch):State{
 const leaders=p.results?.filter(r=>r.rank===1)??[]
 return {...g,halloweenMonster:p,deadline:p.deadline??g.deadline,round:p.round,done:p.phase==='done',winner:leaders.length===1?leaders[0].seat:null,
  scores:g.seats.map((seat,i)=>(p.results?.find(r=>r.seat===seat)?.score??p.points[i])*720720)}
}
export function playHalloweenMonster(g:State,seat:string,action:MonsterAction,now:number){
 const next=g.halloweenMonster&&monsterAct(g.halloweenMonster,seat,action,now)
 return next?syncMonster(g,next):null
}
function syncRelay(g:State,p:Relay):State{
 return {...g,coopPuzzle:p,round:p.turns+1,turn:p.turns%g.seats.length,deadline:p.deadline,done:p.reason!==null,scores:g.seats.map(()=>relayFilled(p)*720720)}
}
export function playRelay(g:State,seat:string,a:RelayAction,now:number){
 const next=g.coopPuzzle&&relayStep(g.coopPuzzle,seat,a,now)
 return next?syncRelay(g,next):null
}
function syncGradation(g:State,gradation:Gradation):State{
 const v=gradationView(gradation),winners=v.winner===null?[]:v.teams[v.winner]
 return {...g,gradation,round:v.round,deadline:v.deadline??g.deadline,done:v.phase==='done',winner:winners.length===1?winners[0]:null,
  scores:g.seats.map((_,i)=>v.totals[i%2]*720720)}
}
export function playGradation(g:State,seat:string,order:number[],target:number|null,now:number):State|null{
 const next=g.gradation&&gradationLock(g.gradation,seat,order,target,now)
 return next?syncGradation(g,next):null
}
function syncDice(g:State,dice:DiceState):State{
 return {...g,tripleDice:dice,round:dice.round,deadline:dice.deadline??g.deadline,
  done:dice.phase==='done',winner:dice.leaders.length===1?dice.leaders[0]:null,scores:dice.totals.map(p=>p*720720)}
}
export function playTripleDice(g:State,seat:string,positions:number[],prediction:DiceBand,now:number):State|null{
 const next=g.tripleDice&&diceLock(g.tripleDice,seat,positions,prediction,now)
 return next?syncDice(g,next):null
}
function syncMarket(g:State,mysteryMarket:MarketState):State{
 if(mysteryMarket===g.mysteryMarket)return g
 const results=mysteryMarket.results,leaders=results?.filter(r=>r.rank===1)??[]
 return {...g,mysteryMarket,round:mysteryMarket.round,deadline:mysteryMarket.deadline??g.deadline,
  done:mysteryMarket.phase==='done',winner:leaders.length===1?leaders[0].seat:null,
  scores:results?g.seats.map(seat=>results.find(r=>r.seat===seat)!.worth*720720):g.scores}
}
export function playMysteryMarket(g:State,seat:string,action:MarketAction,now:number):State|null{
 const next=g.mysteryMarket&&marketApply(g.mysteryMarket,seat,action,now)
 return next?syncMarket(g,next):null
}
function syncCops(g:State,crookedCops:CopsState):State{
 if(crookedCops===g.crookedCops)return g
 const results=crookedCops.results,leaders=results?.filter(r=>r.rank===1)??[]
 return {...g,crookedCops,round:crookedCops.round,deadline:crookedCops.deadline,done:crookedCops.phase==='done',
  winner:leaders.length===1?leaders[0].id:null,scores:results?g.seats.map(id=>results.find(r=>r.id===id)!.score*720720):g.scores}
}
export function playCrookedCops(g:State,id:string,action:CopsAction,now:number):State|null{
 const next=g.crookedCops&&copsApply(g.crookedCops,id,action,now)
 return next?syncCops(g,next):null
}
function syncBingo(g:State,auctionBingo:BingoState):State{
 if(auctionBingo===g.auctionBingo)return g
 const results=auctionBingo.results
 const leaders=results?.filter(row=>row.rank===1)??[]
 return {...g,auctionBingo,round:auctionBingo.round,deadline:auctionBingo.deadline??g.deadline,done:auctionBingo.phase==='done',
  winner:leaders.length===1?leaders[0].seat:null,scores:results?g.seats.map(seat=>results.find(row=>row.seat===seat)!.lines*720720):g.scores}
}
export function playAuctionBingo(g:State,seat:string,action:BingoAction,now:number):State|null{
 const next=g.auctionBingo&&bingoApply(g.auctionBingo,seat,action,now)
 return next?syncBingo(g,next):null
}
function syncUnknown(g:State,race:UnknownState):State{
 return {...g,unknown:race,round:race.round,turn:race.turn,deadline:race.deadline,done:race.end!==null,winner:race.winner,scores:race.scores.map(score=>score*720720)}
}
export function playUnknown(g:State,seat:string,action:UnknownMove,now:number):State|null{
 const next=g.unknown&&unknownAct(g.unknown,seat,action,now)
 return next?syncUnknown(g,next):null
}
function syncGemMarket(g:State,gemMarket:GemMarketState):State{
 const done=gemMarket.phase==='finished'
 const turn=gemMarket.phase==='trade'?gemMarket.order[gemMarket.pass?g.seats.length-1-gemMarket.turn:gemMarket.turn]:gemMarket.leader
 return {...g,gemMarket,round:gemMarket.round,turn,deadline:gemMarket.deadline??0,done,winner:gemMarket.final?.[0].seat??null,
  scores:g.seats.map((seat,i)=>(done?gemMarket.final?.find(row=>row.seat===seat)?.total??0:gemMarket.scores[i])*720720)}
}
export function playGemMarket(g:State,seat:string,action:GemAction,now:number):State|null{
 const next=g.gemMarket&&gemAct(g.gemMarket,seat,action,now)
 return next?syncGemMarket(g,next):null
}
function syncPiggy(g:State,piggy:PiggyBank):State{
 const result=piggyView(piggy)
 return {...g,piggyBank:piggy,round:Math.max(1,piggy.exchange),turn:result.actor??0,
  deadline:piggy.deadline??g.deadline,done:result.phase==='done',winner:result.leaders.length===1?result.leaders[0]:null,
  scores:piggy.scores.map(n=>n*720720)}
}
export function playPiggy(g:State,seat:string,action:PiggyCommand,now:number){
 const next=g.piggyBank&&piggyApply(g.piggyBank,seat,action,now)
 return next?syncPiggy(g,next):null
}
function syncEquationTower(g:State,tower:EquationTower):State{
 const result=equationTowerView(tower)
 return {...g,equationTower:tower,round:tower.round,turn:Math.max(0,tower.seats.indexOf(tower.builder??'')),
  deadline:tower.deadline??g.deadline,done:tower.phase==='done',winner:tower.seats.length>1&&result.leaders.length===1?result.leaders[0]:null,
  scores:tower.scores.map(n=>n*720720)}
}
export function playEquationTower(g:State,seat:string,action:TowerCommand,now:number){
 const next=g.equationTower&&equationTowerApply(g.equationTower,seat,action,now)
 return next?syncEquationTower(g,next):null
}
function syncHiddenWord(g:State,word:HiddenState):State{
 const lead=Math.max(...word.scores),leaders=word.seats.filter((_,i)=>word.scores[i]===lead)
 return {...g,hiddenWord:word,round:word.round,turn:word.seats.indexOf(word.order[word.slot]),deadline:word.deadline,
  done:word.phase==='done',winner:word.phase==='done'&&leaders.length===1?leaders[0]:null,scores:word.scores.map(p=>p*720720)}
}
export function playHiddenWord(g:State,seat:string,action:HiddenAction,now:number):State|null{
 const next=g.hiddenWord&&hiddenStep(g.hiddenWord,seat,action,now)
 return next?syncHiddenWord(g,next):null
}
function syncFlags(g:State,flags:FlagsState):State{
 const v=flagsView(flags,'')
 return {...g,flags,deadline:v.deadline??g.deadline,done:v.phase==='done',winner:v.leaders.length===1?v.leaders[0]:null,scores:g.seats.map(id=>(v.results?.find(row=>row.seat===id)?.points??0)*720720)}
}
export function playFlags(g:State,seat:string,choices:number[],now:number):State|null{
 const next=g.flags&&flagsStep(g.flags,seat,choices,now)
 return next?syncFlags(g,next):null
}
function syncThreeRow(g:State,threeRow:ThreeRowState):State{
 const v=threeRowView(threeRow)
 const scores=g.seats.map(s=>(v.scores?.[s]??0)*720720)
 const leaders=g.seats.filter((_,i)=>scores[i]===Math.max(...scores))
 return {...g,threeRow,round:v.turns+1,turn:Math.max(0,g.seats.indexOf(v.turn??'')),deadline:v.deadline,done:v.phase==='done',scores,winner:v.phase==='done'&&leaders.length===1?leaders[0]:null}
}
export function playThreeRow(g:State,seat:string,action:ThreeRowAction,now:number):State|null{
 const result=g.threeRow&&applyThreeRow(g.threeRow,seat,action,now)
 return result?syncThreeRow(g,result):null
}
function syncVirus(g:State,virusGame:VirusState):State{
 const done=virusGame.phase==='done',scores=virusScores(virusGame)
 const top=Math.max(...scores),leaders=virusGame.seats.filter((_,i)=>scores[i]===top)
 return {...g,virusGame,round:virusGame.round,done,deadline:virusGame.deadline??virusGame.opened,opened:virusGame.opened,
  scores:g.seats.map(seat=>scores[virusGame.seats.indexOf(seat)]*720720),winner:done&&leaders.length===1?leaders[0]:null}
}
export function playVirus(g:State,seat:string,action:VirusAction,now:number):State|null{
 const next=g.virusGame&&virusAct(g.virusGame,seat,action,now)
 return next?syncVirus(g,next):null
}
function syncRace(g:State,rulesRace:Race):State{
 const v=raceView(rulesRace)
 return {...g,rulesRace,round:v.lap,turn:v.actor?v.seats.indexOf(v.actor):0,deadline:v.deadline??0,
  done:v.phase==='done',winner:v.ranks?.[0]??null,scores:g.seats.map((_,i)=>v.riders[i].pos*720720)}
}
export function playRulesRace(g:State,seat:string,action:RaceAction,now:number):State|null{
 const next=g.rulesRace&&raceAct(g.rulesRace,seat,action,now)
 return next?syncRace(g,next):null
}
function syncTruth(g:State,questionTruth:TruthState):State{
 return {...g,questionTruth,round:questionTruth.round,turn:questionTruth.actor??0,deadline:questionTruth.deadline??0,
  done:questionTruth.phase==='finished',winner:questionTruth.winner,scores:g.seats.map(seat=>questionTruth.winner===seat?720720:0)}
}
export function playQuestionTruth(g:State,seat:string,action:TruthAction,now:number):State|null{
 const next=g.questionTruth&&truthApply(g.questionTruth,seat,action,now)
 return next?syncTruth(g,next):null
}
function syncBigSmall(g:State,bigSmall:BigSmallState):State{
 const v=bigSmallView(bigSmall)
 const actor=v.phase==='predict'?v.bettor:v.duelist
 return {...g,bigSmall,round:v.round,turn:actor===g.seats[1]?1:0,deadline:0,done:v.phase==='finished',winner:v.winner,
  scores:v.chips.map(n=>n*720720),reveal:v.latest?{round:v.history.length,winner:v.winner}:null}
}
export function playBigSmall(g:State,seat:string,action:BigSmallAction):State|null{
 const next=g.bigSmall&&bigSmallStep(g.bigSmall,seat,action)
 return next?syncBigSmall(g,next):null
}
function syncIsland(g:State,treasureIsland:IslandState):State{
 const p=treasureIsland.phase
 const ranks=p.kind==='finished'?p.result.standings:[]
 const lead=ranks.filter(row=>row.rank===1)
 return {...g,treasureIsland,round:p.kind==='explore'?p.round:p.kind==='finished'?p.result.round:1,deadline:treasureIsland.deadline??0,
  done:p.kind==='finished',winner:lead.length===1&&(g.seats.length>1||lead[0].bonus>0)?lead[0].seat:null,scores:g.seats.map(id=>(ranks.find(r=>r.seat===id)?.bonus??0)*720720)}
}
export function playTreasureIsland(g:State,seat:string,action:IslandAction,now:number):State|null{
 const next=g.treasureIsland&&islandAccept(g.treasureIsland,seat,action,now)
 return next?syncIsland(g,next):null
}
function syncDoubt(g:State,doubtBet:DoubtState):State{
 const v=doubtView(doubtBet)
 return {...g,doubtBet,round:v.round,turn:Math.max(0,g.seats.indexOf(v.turn??'')),deadline:v.deadline??g.deadline,
  done:v.phase==='done',winner:v.leaders.length===1?v.leaders[0]:null,scores:v.table.map(row=>(row.points+row.slots)*720720)}
}
export function playDoubtBet(g:State,seat:string,action:DoubtAction,now:number):State|null{
 const next=g.doubtBet&&doubtStep(g.doubtBet,seat,action,now)
 return next?syncDoubt(g,next):null
}
function syncHighLow(g:State,equationHighLow:EquationState):State{
 const v=highLowView(equationHighLow)
 return {...g,equationHighLow,round:v.round,turn:Math.max(0,g.seats.indexOf(v.turn??'')),deadline:v.deadline??g.deadline,
  done:v.phase==='finished',winner:v.leaders.length===1?v.leaders[0]:null,scores:v.table.map(s=>s.stack*720720)}
}
export function playEquationHighLow(g:State,seat:string,action:EquationAction,now:number):State|null{
 const next=g.equationHighLow&&highLowStep(g.equationHighLow,seat,action,now)
 return next?syncHighLow(g,next):null
}
function syncDicePoker(g:State,dicePoker:PokerState):State{
 const done=dicePoker.phase.kind==='finished'
 const leaders=done?g.seats.filter((_,i)=>dicePoker.chips[i]===Math.max(...dicePoker.chips)):[]
 return {...g,dicePoker,round:dicePoker.round,turn:dicePoker.opener,done,
  deadline:'deadline' in dicePoker.phase?dicePoker.phase.deadline:g.deadline,
  winner:leaders.length===1&&dicePoker.end!=='clock'?leaders[0]:null,
  scores:dicePoker.chips.map(chips=>chips*720720)}
}
export function playDicePoker(g:State,seat:string,action:PokerAction,now:number):State|null{
 const next=g.dicePoker&&pokerApply(g.dicePoker,seat,action,now)
 return next?syncDicePoker(g,next):null
}
export function closeDicePoker(g:State){
 return g.dicePoker?syncDicePoker(g,pokerClose(g.dicePoker)):g
}
function syncSniper(g:State,sniperHoldem:SniperState):State{
 const phase=sniperHoldem.phase,done=phase.kind==='finished'
 const leaders=done?g.seats.filter((_,i)=>sniperHoldem.stacks[i]===Math.max(...sniperHoldem.stacks)):[]
 return {...g,sniperHoldem,round:sniperHoldem.round,turn:'actor' in phase?phase.actor:sniperHoldem.opener,done,
  deadline:'deadline' in phase?phase.deadline:g.deadline,winner:leaders.length===1&&sniperHoldem.end!=='clock'?leaders[0]:null,
  scores:sniperHoldem.stacks.map(chips=>chips*720720)}
}
export function playSniper(g:State,seat:string,action:SniperAction,now:number):State|null{
 const next=g.sniperHoldem&&sniperApply(g.sniperHoldem,seat,action,now)
 return next?syncSniper(g,next):null
}
export function closeSniper(g:State){
 return g.sniperHoldem?syncSniper(g,sniperClose(g.sniperHoldem)):g
}
function syncEither(g:State,eitherOr:EitherState):State{
 const done=eitherOr.phase==='done'
 return {...g,eitherOr,round:eitherOr.choice,done,deadline:eitherOr.deadline??eitherOr.opened,opened:eitherOr.opened,
  scores:eitherOr.points.map(p=>p*720720),winner:done?eitherOr.seats[eitherOr.run!.order[0]]:null}
}
export function playEitherOr(g:State,seat:string,action:EitherAction,now:number):State|null{
 const next=g.eitherOr&&eitherApply(g.eitherOr,seat,action,now)
 return next?syncEither(g,next):null
}
function syncChamberUnlock(g:State,chamberUnlock:ChamberState):State{
 const done=chamberDone(chamberUnlock)
 const ranks=done?chamberStandings(chamberUnlock):[]
 const winners=ranks.filter(row=>row.rank===1)
 return {...g,chamberUnlock,done,winner:winners.length===1?winners[0].id:null,
  scores:g.seats.map(id=>ranks.some(row=>row.id===id&&row.opened)?720720:0)}
}
export function playChamberUnlock(g:State,seat:string,action:ChamberAction,now:number):State|null{
 const next=g.chamberUnlock&&chamberApply(g.chamberUnlock,seat,action,now)
 return next?syncChamberUnlock(g,next):null
}
export function closeChamberUnlock(g:State){
 return g.chamberUnlock?syncChamberUnlock(g,chamberClose(g.chamberUnlock)):g
}
function syncSigil(g:State,sigilDeduction:SigilState):State{
 const phase=sigilDeduction.phase,done=phase.kind==='finished'
 const ranks=done?sigilStandings(sigilDeduction):[]
 const winners=ranks.filter(row=>row.rank===1)
 return {...g,sigilDeduction,done,round:sigilDeduction.round,turn:sigilDeduction.opener,
  deadline:'deadline' in phase?phase.deadline:g.deadline,
  winner:winners.length===1&&sigilDeduction.end==='rounds'?winners[0].id:null,
  scores:sigilDeduction.influence.map(n=>n*720720)}
}
export function playSigil(g:State,seat:string,action:SigilAction,now:number):State|null{
 const next=g.sigilDeduction&&sigilApply(g.sigilDeduction,seat,action,now)
 return next?syncSigil(g,next):null
}
export function closeSigil(g:State){
 return g.sigilDeduction?syncSigil(g,sigilClose(g.sigilDeduction)):g
}
function syncZoo(g:State,zoo:ZooState):State{
 return zoo===g.zoo?g:{...g,zoo,round:zoo.round,deadline:zoo.deadline??0,done:zoo.phase==='finished',winner:zoo.winner,
  scores:g.seats.map(seat=>(zoo.results?.find(result=>result.seat===seat)?.score??0)*720720)}
}
export function playZoo(g:State,seat:string,action:ZooAction,now:number):State|null{
 const next=g.zoo&&zooAct(g.zoo,seat,action,now)
 return next?syncZoo(g,next):null
}
function syncHitStay(g:State,hitStay:HitState):State{
 const phase=hitStay.phase,done=phase.kind==='finished'
 const leaders=done?g.seats.filter((_,i)=>hitStay.chips[i]===Math.max(...hitStay.chips)):[]
 return {...g,hitStay,round:hitStay.round,turn:phase.kind==='turn'?phase.actor:hitStay.opener,
  deadline:phase.kind==='turn'?phase.deadline:g.deadline,done,winner:leaders.length===1?leaders[0]:null,
  scores:hitStay.chips.map(chips=>chips*720720)}
}
export function playHitStay(g:State,seat:string,action:HitAction,now:number):State|null{
 const next=g.hitStay&&hitApply(g.hitStay,seat,action,now)
 return next?syncHitStay(g,next):null
}
export function timeout(g:State,now:number):State {
 if(g.gemMarket){const next=gemTick(g.gemMarket,now);return next?syncGemMarket(g,next):g}
 if(g.zoo)return syncZoo(g,zooTick(g.zoo,now))
 if(g.sigilDeduction){const next=sigilTick(g.sigilDeduction,now);return next===g.sigilDeduction?g:syncSigil(g,next)}
 if(g.halloweenMonster){const next=monsterTick(g.halloweenMonster,now);return next===g.halloweenMonster?g:syncMonster(g,next)}
 if(g.secretVault){const next=vaultTick(g.secretVault,now);return next===g.secretVault?g:syncSecretVault(g,next)}
 if(g.dicePoker){const next=pokerTick(g.dicePoker,now);return next===g.dicePoker?g:syncDicePoker(g,next)}
 if(g.cardJanggi){const next=janggiTick(g.cardJanggi,now);return next===g.cardJanggi?g:syncJanggi(g,next)}
 if(g.prisonPuzzle){const next=prisonTick(g.prisonPuzzle,now);return next===g.prisonPuzzle?g:syncPrison(g,next)}
 if(g.sniperHoldem){const next=sniperTick(g.sniperHoldem,now);return next===g.sniperHoldem?g:syncSniper(g,next)}
 if(g.eitherOr){const next=eitherTick(g.eitherOr,now);return next===g.eitherOr?g:syncEither(g,next)}
 if(g.virusGame){const next=virusTick(g.virusGame,now);return next===g.virusGame?g:syncVirus(g,next)}
 if(g.rulesRace){const next=raceTick(g.rulesRace,now);return next===g.rulesRace?g:syncRace(g,next)}
 if(g.questionTruth){const next=truthTick(g.questionTruth,now);return next===g.questionTruth?g:syncTruth(g,next)}
 if(g.hiddenWell){const next=wellTick(g.hiddenWell,now);return next===g.hiddenWell?g:syncWell(g,next)}
 if(g.chamberUnlock){const next=chamberTick(g.chamberUnlock,now);return next===g.chamberUnlock?g:syncChamberUnlock(g,next)}
 if(g.hitStay){const next=hitTick(g.hitStay,now);return next===g.hitStay?g:syncHitStay(g,next)}
 if(g.treasureIsland){const next=islandTick(g.treasureIsland,now);return next===g.treasureIsland?g:syncIsland(g,next)}
 if(g.doubtBet){const next=doubtTick(g.doubtBet,now);return next===g.doubtBet?g:syncDoubt(g,next)}
 if(g.equationHighLow){const next=highLowTick(g.equationHighLow,now);return next===g.equationHighLow?g:syncHighLow(g,next)}
 if(g.coopPuzzle){const next=relayTick(g.coopPuzzle,now);return next!==g.coopPuzzle?syncRelay(g,next):g}
 if(g.gradation){const next=gradationTick(g.gradation,now);return next===g.gradation?g:syncGradation(g,next)}
 if(g.bigSmall)return g
 if(g.mysteryMarket)return syncMarket(g,marketAdvance(g.mysteryMarket,now))
 if(g.crookedCops)return syncCops(g,copsAdvance(g.crookedCops,now))
 if(g.auctionBingo)return syncBingo(g,bingoAdvance(g.auctionBingo,now))
 if(g.tripleDice){const next=diceTick(g.tripleDice,now);return next!==g.tripleDice?syncDice(g,next):g}
 if(g.unknown){const next=unknownTick(g.unknown,now);return next===g.unknown?g:syncUnknown(g,next)}
 if(g.piggyBank){const next=piggyTick(g.piggyBank,now);return next===g.piggyBank?g:syncPiggy(g,next)}
 if(g.equationTower){const next=equationTowerTick(g.equationTower,now);return next===g.equationTower?g:syncEquationTower(g,next)}
 if(g.hiddenWord){const next=hiddenTick(g.hiddenWord,now);return next===g.hiddenWord?g:syncHiddenWord(g,next)}
 if(g.flags){const next=flagsTick(g.flags,now);return next!==g.flags?syncFlags(g,next):g}
 if(g.threeRow){const next=tickThreeRow(g.threeRow,now);return next&&next!==g.threeRow?syncThreeRow(g,next):g}
 if(g.symmetry){
  if(g.done||now<g.deadline)return g
  return settleSymmetry({...g,symmetry:Object.fromEntries(g.seats.map(seat=>[seat,symmetryTimeout(g.symmetry![seat],now)]))})
 }
 if(g.colorLink)return syncColorLink(g,colorLinkTick(g.colorLink,now))
 if(g.heavy13)return syncHeavy13(g,heavy13Tick(g.heavy13,now))
 if(g.montage)return syncMontage(g,montageAdvance(g.montage,now))
 if(g.timeHold)return syncTimeHold(g,timeHoldAdvance(g.timeHold,now))
 if(g.memoryDuel)return syncMemoryDuel(g,memoryDuelTick(g.memoryDuel,now))
 if(g.memoryPoker)return syncMemoryPoker(g,memoryPokerTick(g.memoryPoker,now))
 if(g.spot&&!g.done)return settleSpot(g,now)
 if(g.codeLock&&!g.done)return settleCode(g,now)
 if(g.done||now<g.deadline)return g
 if(g.wallGo2){
  const seat=g.seats[g.turn],action=wallGo2Fallback(wallGo2View(g.wallGo2,seat),g.seed)
  return action===undefined?g:stepWallGo2(g,seat,action,now)??g
 }
 if(g.wallGo){
  const v=wallGoView(g.wallGo),action=wallGoFallback(v)
  return v.turn!==null&&action!==undefined?stepWallGo(g,v.turn,action,now)??g:g
 }
 if(g.fragments)return g.fragments.study?{...g,opened:now,deadline:now+g.fragments.recallMs,fragments:{...g.fragments,study:false}}:settleFragment(g,false,now)
 if(g.piece||g.tower)return complete(g,null)
 if(g.fence)return settleFence(g)
 if(g.scale)return complete(g,null)
 if(g.pyramid)return settlePyramid(g,now)
 if(g.divine)return complete(g,null)
 if(g.secret){
  if(g.secret.phase==='guess')return finishSecret(g)
  const round=g.round+1
  return {...g,round,opened:now,deadline:now+(round===5?90000:g.window),secret:{...g.secret,used:[],offers:[],phase:round===5?'guess':'contact'}}
 }
 if(isPuzzle(g.game))return g.puzzleStage==='study'?{...g,puzzleStage:'answer',opened:now,deadline:now+g.window}:settlePuzzle(g,now)
 if(g.game==='auction')return settle(g,now)
 if(g.game==='remove')return settleRemove(g,now)
 if(g.game==='knight'){
  const best=Math.max(...g.scores)
  const leaders=g.seats.filter((_,i)=>g.scores[i]===best).sort((a,b)=>g.reached[a]-g.reached[b])
  return complete(g,leaders.length===1||g.reached[leaders[0]]<g.reached[leaders[1]]?leaders[0]:null)
 }
 return g
}
export function move(old:State,seat:string,a:Action,now:number,expectedMemoryDeal?:number):State|null{
 const idx=old.seats.indexOf(seat)
 if(idx<0||old.done||old.gemMarket||old.zoo||old.sigilDeduction||old.halloweenMonster||old.crookedCops||old.virusGame||old.rulesRace||old.chamberUnlock||old.hiddenWell||old.questionTruth||old.mysteryMarket||old.eitherOr||old.sniperHoldem||old.prisonPuzzle||old.cardJanggi||old.dicePoker||old.secretVault||old.hitStay||old.treasureIsland||old.piggyBank||old.equationTower||old.doubtBet||old.equationHighLow||old.coopPuzzle||old.bigSmall||old.timeHold||old.montage||old.heavy13||old.colorLink||old.threeRow||old.flags||old.gradation||old.auctionBingo||old.tripleDice||old.hiddenWord||old.unknown)return null
 if(old.symmetry){
  if(typeof a!=='number')return null
  const board=symmetryStep(old.symmetry[seat],a,now)
  return board?settleSymmetry({...old,symmetry:{...old.symmetry,[seat]:board}}):null
 }
 if(old.wallGo2)return now<old.deadline&&typeof a==='number'?stepWallGo2(old,seat,a,now):null
 if(old.wallGo)return now<old.deadline&&typeof a==='number'?stepWallGo(old,seat,a,now):null
 let cover:BlindCover|undefined
 if(typeof a==='number'&&a>=blindCoverBase){
  const code=a-blindCoverBase
  if(old.game!=='blind'||!Number.isInteger(code)||code>=blindCellCount*blindCoverIds.length)return null
  cover=blindCoverIds[code%blindCoverIds.length]
  a=Math.floor(code/blindCoverIds.length)
 }
 if(old.memoryDuel){
  if(typeof a!=='number'||expectedMemoryDeal===undefined)return null
  const duel=memoryDuelAction(old.memoryDuel,seat,expectedMemoryDeal,a,now)
  return duel?syncMemoryDuel(old,duel):null
 }
 if(old.memoryPoker){
  if(typeof a!=='number')return null
  const poker=memoryPokerAction(old.memoryPoker,seat,a,now)
  return poker?syncMemoryPoker(old,poker):null
 }
 if(old.piece){
  if(idx!==old.turn||now>=old.deadline||typeof a!=='number')return null
  const piece=pieceStep(old.piece,a)
  if(!piece)return null
  const deadline=old.deadline-(a===pieceClue?pieceHintCost:0)
  const next={...old,piece,deadline}
  const {filled,total}=pieceResult(piece)
  if(filled===total)return complete({...next,piece:{...piece,adjustedMs:Math.max(0,now-old.opened)+piece.hints*pieceHintCost}},null)
  return now>=deadline?complete(next,null):{...next,turn:(old.turn+1)%old.seats.length,round:old.round+1}
 }
 if(old.tower){
  if(idx!==old.turn||now>=old.deadline||typeof a!=='number')return null
  const tower=towerEdit(old.tower,a)
  if(!tower)return null
  const next={...old,tower}
  return towerCheck(tower).passed||old.round>=tower.limit?complete(next,null):{...next,turn:(old.turn+1)%old.seats.length,round:old.round+1}
 }
 if(old.fence){
  if(typeof a!=='number'||now>=old.deadline)return null
  const fence=fencePlay(old.fence,seat,a,Math.max(0,now-old.opened))
  if(!fence)return null
  const next={...old,fence}
  return Object.values(fence.players).every(p=>p.solvedAt!==null)?settleFence(next):next
 }
 if(old.scale){
  if(idx!==old.turn||now>=old.deadline||typeof a!=='number')return null
  const scale=scaleMove(old.scale,a)
  if(!scale)return null
  return scale.answer?complete({...old,scale},null):{...old,scale,turn:(old.turn+1)%old.seats.length,round:old.round+1}
 }
 if(old.spot){
  if(typeof a!=='number')return null
  const spot=spotPlay(old.spot,seat,a,Math.max(0,now-old.opened))
  return spot?settleSpot({...old,spot},now):null
 }
 if(old.fragments){
  if(old.fragments.study||idx!==old.turn||now>=old.deadline||typeof a!=='number'||!Number.isInteger(a)||a<0||a>3)return null
  const q=old.fragments.deal.questions[old.round-1]
  return settleFragment(old,q.options[a]===q.answer,now)
 }
 if(old.pyramid){
  if(typeof a!=='number'||now>=old.deadline)return null
  const pyramid=pyramidAnswer(old.pyramid,seat,a,Math.max(0,now-old.opened))
  if(!pyramid)return null
  const g={...old,pyramid}
  return Object.keys(pyramid.answers).length===g.seats.length?settlePyramid(g,now):g
 }
 if(old.codeLock){
  if(typeof a!=='number')return null
  const codeLock=codeMove(old.codeLock,idx,a,now,old.deadline)
  return codeLock?settleCode({...old,codeLock},now):null
 }
 if(old.equations){
  if(typeof a!=='string')return null
  const equations=equationPlay(old.equations,idx,a)
  if(!equations)return null
  const g={...old,equations,turn:equations.turn}
  return equations.phase==='done'?complete(g,equations.winner===null?null:g.seats[equations.winner]):g
 }
 if(typeof a==='string')return null
 if(old.divine){
  if(typeof a!=='number'||now>=old.deadline)return null
  const divine=divinePlay(old.divine,seat,a)
  if(!divine)return null
  const g={...old,divine}
  return magicCheck(divine.entries[seat],divine.side)?complete({...g,scores:g.scores.map((v,i)=>i===idx?720720:v)},seat):g
 }
 if(old.grass){
  if(typeof a!=='number')return null
  const grass=grassStep(old.grass,idx,a,old.seed)
  if(!grass)return null
  const ranks=old.seats.map((_,i)=>grassRank(grass,i))
  const best=Math.max(...ranks.map(([a,b])=>a*1000+b))
  const winners=old.seats.filter((_,i)=>ranks[i][0]*1000+ranks[i][1]===best)
  const next={...old,grass,turn:grass.order[grass.position],round:grass.round,scores:ranks.map(([a])=>a*720720)}
  return grass.done?complete(next,winners.length===1?winners[0]:null):next
 }
 if(old.secret){
  if(typeof a!=='number'||now>=old.deadline)return null
  const secret=secretStep(old.secret,idx,a,old.round)
  if(!secret)return null
  const g={...old,secret}
  return secret.phase==='guess'&&secret.guesses.every(Boolean)?finishSecret(g):g
 }
 if(old.bagh){
  if(idx!==old.turn)return null
  const bagh=baghStep(old.bagh,idx,a)
  if(!bagh)return null
  const turn=1-idx,g={...old,bagh,turn}
  if(bagh.captured>=5)return complete(g,old.seats[1])
  if((turn===1||!bagh.banked)&&!baghActions(bagh,turn).length)return complete(g,old.seats[idx])
  const key=turn+':'+bagh.banked+':'+bagh.board.join('')
  const count=(old.history[key]??0)+1
  g.history={...old.history,[key]:count}
  return count>=3||bagh.turns>=100?complete(g,null):g
 }
 if(old.mancala){
  if(idx!==old.turn||typeof a!=='number'||!Number.isInteger(a))return null
  const mancala=old.mancala.placements<old.seats.length*4?plant(old.mancala,a,idx):sow(old.mancala,a,idx)
  if(!mancala)return null
  const g={...old,mancala,turn:(idx+1)%old.seats.length,scores:mancala.points.map(p=>720720*balance(p))}
  if(mancala.sows<12*old.seats.length)return g
  const top=old.seats.map((_,i)=>i).sort((i,j)=>compare(mancala.points[j],mancala.points[i]))
  return complete(g,compare(mancala.points[top[0]],mancala.points[top[1]])>0?old.seats[top[0]]:null)
 }
 if(isPuzzle(old.game)){
  if(old.puzzleStage!=='answer'||now>=old.deadline||Object.hasOwn(old.bids,seat)||typeof a!=='number'||!Number.isInteger(a)||a<0)return null
  const p=makePuzzle(old.game,old.seed,old.round)
  const line=hexLines()[a]
  const limit=old.game==='cubes'?p.rows*p.cols*4:p.rows*(p.rows+1)*p.cols*(p.cols+1)/4
  if(old.game==='hex'?!line:a>limit)return null
  const correct=old.game==='hex'?line.reduce((sum,i)=>sum+p.values[i],0)===p.target:a===(old.game==='cubes'?total(p.values):countRectangles(p.values,p.rows,p.cols,p.target))
  const g={...old,bids:{...old.bids,[seat]:a},reached:{...old.reached,[seat]:correct?1:0},
   scores:old.scores.map((n,i)=>i===idx&&correct?n+720720:n),spent:old.spent.map((n,i)=>i===idx&&correct?n+Math.max(0,now-old.opened):n)}
  return Object.keys(g.bids).length===g.seats.length?settlePuzzle(g,now):g
 }
 if(old.game==='knight'){
  if(typeof a!=='number'||now>=old.deadline||!legal(old,seat).includes(a))return null
  const path=a===-1?old.paths[seat].slice(0,-1):[...old.paths[seat],a]
  const better=path.length*720720>old.scores[idx]
  const g={...old,paths:{...old.paths,[seat]:path},knightBestPaths:better?{...old.knightBestPaths,[seat]:path}:old.knightBestPaths,scores:old.scores.map((n,i)=>i===idx&&better?path.length*720720:n),reached:better?{...old.reached,[seat]:now}:old.reached}
  return path.length===old.size*old.size?complete(g,seat):g
 }
 if(old.game==='remove'){
  if(typeof a!=='number'||now>=old.deadline||!legal(old,seat).includes(a))return null
  const g={...old,bids:{...old.bids,[seat]:a}}
  return Object.keys(g.bids).length===g.seats.length?settleRemove(g,now):g
 }
 if(old.game==='auction'){
  if(typeof a!=='number'||!Number.isInteger(a)||a<0||a>Math.min(old.credits[idx],15000)||Object.hasOwn(old.bids,seat)||now>=old.deadline)return null
  const g={...old,bids:{...old.bids,[seat]:a}}
  return Object.keys(g.bids).length===g.seats.length?settle(g,now):g
 }
 if(!legal(old,seat).some(l=>typeof l==='number'?l===a:typeof a==='object'&&a!==null&&a.from===l.from&&a.to===l.to))return null
 const g={...old,board:[...old.board],placed:[...old.placed],plies:old.plies+1}
 if(g.capture){g.board[a as number]='';g.capture=false;g.quiet=0;return next(g)}
 const i=typeof a==='number'?a:a.to
 if(typeof a!=='number'){g.board[a.from]='';g.quiet++}
 g.board[i]=seat
 if(g.game==='point'){
  let scored=0
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
   let [a,b]=[0,0]
   for(const sign of [-1,1])for(let k=1;k<13;k++){
    const x=i%13+sign*dx*k,y=Math.floor(i/13)+sign*dy*k
    if(x<0||x>12||y<0||y>12||g.board[y*13+x]!==seat)break
    if(sign===-1)a++;else b++
   }
   const count=a+b+1
   scored+=count===3?1:count===4?2:count>=5&&a<5&&b<5?5:0
  }
  g.scores=g.scores.map((n,j)=>n+(j===idx?scored*720720:0))
  return g.plies>=40?complete(g,g.scores[0]===g.scores[1]?null:g.seats[g.scores[0]>g.scores[1]?0:1]):next(g)
 }
 if(g.game==='blind'){
  const covers=g.blindCovers!.slice()
  // The automatic cover depends on the public cell/ply and a game seed,
  // never on the stone's hidden side.
  const colorSeed=(g.seed^Math.imul(i+1,0x9e3779b9)^Math.imul(g.plies,0x85ebca6b))>>>0
  covers[i]=cover??blindCoverIds[colorSeed%blindCoverIds.length]
  g.blindCovers=covers
  g.publicMoves=[...g.publicMoves,i]
  const x=i%15,y=Math.floor(i/15)
  const longest=[[1,0],[0,1],[1,1],[1,-1]].some(([dx,dy])=>{
   let n=1
   for(const sign of [-1,1])for(let k=1;k<5;k++){
    const px=x+k*dx*sign,py=y+k*dy*sign
    if(px<0||px>14||py<0||py>14||g.board[py*15+px]!==seat)break
    n++
   }
   return n>=5
  })
  return longest?complete(g,seat):g.plies>=100||g.board.every(Boolean)?complete(g,null):next(g)
 }
 if(typeof a==='number')g.placed[g.turn]++
 if(inMill(g.board,i)&&own(g,g.seats[1-g.turn]).length){g.capture=true;return g}
 return next(g)
}
export function view(g:State,seat:string,now=g.timeHold?.lastHostAt??g.memoryDuel?.openedAt??0,host=false){
 const p=isPuzzle(g.game)?makePuzzle(g.game,g.seed,g.round):null
 const puzzle=p?{...p,values:g.game==='hex'&&g.puzzleStage==='answer'?[]:p.values,target:g.game==='cubes'||g.puzzleStage==='study'?null:p.target,stage:g.puzzleStage}:null
 const scores=isPuzzle(g.game)?g.scores.map((v,i)=>v-(g.reached[g.seats[i]]===1?720720:0)):g.scores
 const ownSymmetry=g.seats.includes(seat)?g.symmetry?.[seat]:undefined
 const symmetry=g.symmetry?{board:ownSymmetry?symmetryView(ownSymmetry):null,results:g.done?symmetryRanking(g.symmetry):null,submitted:g.seats.filter(id=>g.symmetry![id].finished).length}:null
 const knightResultPath=g.game==='knight'&&g.done&&g.seats.includes(seat)?g.knightBestPaths[seat]?.slice():undefined
 const knightElapsedMs=knightResultPath?.length===g.size*g.size?Math.max(0,g.reached[seat]-g.opened):undefined
 const flagView=g.flags?flagsView(g.flags,seat):null
 if(flagView?.phase==='study'&&flagView.deadline!==null&&now>=flagView.deadline)flagView.study=[]
 const hiddenWell=g.hiddenWell?wellView(g.hiddenWell,seat):null
  return {gemMarket:g.gemMarket?gemView(g.gemMarket,seat):null,zoo:g.zoo?zooView(g.zoo,seat):null,sigilDeduction:g.sigilDeduction?sigilView(g.sigilDeduction,seat,host):null,halloweenMonster:g.halloweenMonster?monsterView(g.halloweenMonster,seat):null,crookedCops:g.crookedCops?copsView(g.crookedCops,seat):null,virusGame:g.virusGame?virusView(g.virusGame,seat):null,rulesRace:g.rulesRace?raceView(g.rulesRace,seat):null,chamberUnlock:g.chamberUnlock?chamberView(g.chamberUnlock,seat):null,hiddenWell,questionTruth:g.questionTruth?truthView(g.questionTruth,seat):null,mysteryMarket:g.mysteryMarket?marketView(g.mysteryMarket,seat):null,eitherOr:g.eitherOr?eitherView(g.eitherOr,seat,now):null,sniperHoldem:g.sniperHoldem?sniperView(g.sniperHoldem,seat,host):null,prisonPuzzle:g.prisonPuzzle?prisonView(g.prisonPuzzle,seat):null,cardJanggi:g.cardJanggi?janggiView(g.cardJanggi,seat):null,dicePoker:g.dicePoker?pokerView(g.dicePoker,seat,host):null,secretVault:g.secretVault?vaultView(g.secretVault,seat):null,hitStay:g.hitStay?hitView(g.hitStay,seat):null,treasureIsland:g.treasureIsland?islandView(g.treasureIsland,seat):null,piggyBank:g.piggyBank?piggyView(g.piggyBank,seat):null,equationTower:g.equationTower?equationTowerView(g.equationTower,seat):null,doubtBet:g.doubtBet?doubtView(g.doubtBet,seat):null,equationHighLow:g.equationHighLow?highLowView(g.equationHighLow,seat):null,coopPuzzle:g.coopPuzzle,gradation:g.gradation?gradationView(g.gradation,seat):null,bigSmall:g.bigSmall?bigSmallView(g.bigSmall,seat):null,auctionBingo:g.auctionBingo?bingoView(g.auctionBingo,seat):null,tripleDice:g.tripleDice?diceView(g.tripleDice,seat):null,hiddenWord:g.hiddenWord?hiddenView(g.hiddenWord,seat):null,unknown:g.unknown?unknownView(g.unknown,seat):null,flags:flagView,threeRow:g.threeRow?threeRowView(g.threeRow,seat):null,symmetry,...(knightResultPath===undefined?{}:{knightResultPath}),...(knightElapsedMs===undefined?{}:{knightElapsedMs}),colorLink:g.colorLink?colorLinkView(g.colorLink):null,heavy13:g.heavy13?{...heavy13View(g.heavy13,seat),slot:heavy13Slot(g.heavy13)}:null,timeHold:g.timeHold?timeHoldView(g.timeHold,seat,now):null,puzzle,montage:g.montage?montageView(g.montage,seat):null,wallGo:g.wallGo?wallGoView(g.wallGo):null,wallGo2:g.wallGo2?wallGo2View(g.wallGo2,seat):null,memoryDuel:g.memoryDuel?memoryDuelView(g.memoryDuel,seat,now):null,memoryPoker:g.memoryPoker?memoryPokerView(g.memoryPoker,seat,now):null,piece:g.piece?pieceView(g.piece):null,tower:g.tower?towerView(g.tower,g.done):null,fence:g.fence?fenceView(g.fence,seat,g.done):null,scale:g.scale?scaleView(g.scale,g.done):null,spot:g.spot?spotView(g.spot,seat,g.done):null,fragments:g.fragments?fragmentView(g.fragments,g.round,g.done,now>=g.deadline):null,pyramid:g.pyramid?pyramidView(g.pyramid,seat):null,codeLock:g.codeLock?codeView(g.codeLock,g.seats.indexOf(seat),g.done):null,equations:g.equations?equationView(g.equations,g.seats.indexOf(seat)):null,divine:g.divine?divineView(g.divine,seat):null,grass:g.grass,bagh:g.bagh,secret:g.secret?secretView(g.secret,g.seats.indexOf(seat),g.done):null,mancala:g.mancala,game:g.game,seats:g.seats,board:g.board.map(v=>g.game==='blind'&&!g.done&&v?'?':v),blindCovers:g.blindCovers?.slice()??null,turn:g.seats[g.turn],capture:g.capture,done:g.done,winner:g.winner,round:g.round,deadline:g.gemMarket?g.gemMarket.deadline:g.sigilDeduction?('deadline' in g.sigilDeduction.phase?g.sigilDeduction.phase.deadline:null):g.halloweenMonster?g.halloweenMonster.deadline:g.crookedCops?g.crookedCops.phase==='done'?null:g.crookedCops.deadline:g.rulesRace?g.rulesRace.deadline:g.secretVault?(g.done?null:g.deadline):g.hitStay?(g.hitStay.phase.kind==='turn'?g.hitStay.phase.deadline:null):g.unknown?g.unknown.end?null:g.unknown.deadline:g.auctionBingo?g.auctionBingo.deadline:g.gradation?g.gradation.deadline:g.heavy13?g.heavy13.deadline:g.montage?g.montage.nextAt:!g.timeHold&&(simultaneous(g.game)||g.game==='piece'||(g.wallGo||g.wallGo2)&&!g.done)?g.deadline:null,mine:g.timeHold?null:g.bids[seat]??null,submitted:g.timeHold?0:Object.keys(g.bids).length,credits:g.timeHold?[]:g.credits,scores:scores.map(s=>s/720720),last:g.timeHold?null:g.last,legal:legal(g,seat),hand:g.game==='remove'&&!g.done?g.hands[seat]??[]:[],path:g.game==='knight'?g.paths[seat]??[]:[],size:g.size,closed:g.closed,reveal:g.reveal}
}
export type GameView=ReturnType<typeof view>
/** Uses the current seat's view, public move order, and a dedicated policy seed.
 * The policy never receives the seed used to deal hidden information. */
export function botAction(v:GameView,seat:string,observed:number[]=[],seed=0,level:BotLevel='normal',rejected?:ReadonlySet<number>):Action|undefined{
 if(v.done||v.gemMarket||v.zoo||v.sigilDeduction||v.halloweenMonster||v.crookedCops||v.virusGame||v.rulesRace||v.chamberUnlock||v.questionTruth||v.mysteryMarket||v.eitherOr||v.dicePoker||v.sniperHoldem||v.hitStay||v.treasureIsland||v.doubtBet||v.equationHighLow||v.coopPuzzle||v.gradation||v.bigSmall||v.auctionBingo||v.tripleDice||v.hiddenWord||v.unknown||v.flags||v.timeHold||v.montage||v.symmetry||v.threeRow||!v.seats.includes(seat))return
 if(v.heavy13)return heavy13Bot(v.heavy13,seed,level)
 if(v.wallGo2)return wallGo2Bot(v.wallGo2,seat,seed,level)
 if(v.wallGo)return wallGoBot(v.wallGo,seat,seed,level,rejected)
 const index=v.seats.indexOf(seat)
 if(v.secret?.phase==='contact')return secretBotContact(v.secret,index,v.seats.length,rejected)
 if(level==='normal')return normalBotAction(v,seat,observed,seed)
 const publicTurn=v.mancala?v.mancala.placements+v.mancala.sows:v.bagh?.turns??v.equations?.rows.length??observed.length
 const position=v.game==='point'||v.game==='morris'?v.board.reduce((hash,cell,i)=>cell?Math.imul(hash^(3*i+v.seats.indexOf(cell)+1),16777619):hash,0):0
 const rng=botRandom(seed^Math.imul(index+1,0x9e3779b9)^Math.imul(v.round,0x85ebca6b)^Math.imul(publicTurn,0x27d4eb2d)^position)
 if(v.equations)return v.turn===seat?equationPolicy(v.equations,seed^index,level,rng):undefined
 if(v.grass)return grassPolicy(v.grass,index,level,rng)
 if(v.secret){
  if(v.secret.locked)return
  if(level==='easy'){
   const options=candidates(v.secret.clues.slice(-1))
   return guessAction(options[Math.floor(rng()*options.length)]??1,null,null)
  }
  return secretAdvanced(v.secret.clues)
 }
 if(v.game==='auction'){
  if(v.mine!==null)return
  const budget=v.credits[index]
  const cap=Math.min(15000,budget)
  const baseline=normalBid(budget,v.round)
  if(level==='easy')return Math.floor(baseline*(.33+.32*rng()))
  const bids=v.credits.filter((_,i)=>i!==index).map(n=>normalBid(n,v.round))
  if(v.round===8)return cap
  // Use a stable profile per seat rather than marching in lockstep above
  // the same nominal bid. Same budgets can still tie at a hard cap.
  const profile=((seed>>>0)+index)&15
  const target=Math.max(...bids)+1+profile*(reward(v.round)>=4?29:13)
  // Don't exhaust the bank to chase another player on a low-value lot.
  const reserveCap=Math.ceil(budget*(reward(v.round)>=4?.42+profile*.005:.15+profile*.003))
  return Math.min(cap,reserveCap,target)
 }
 if(!v.legal.length)return
 if(level==='easy'&&['blind','morris','point','remove','bagh','mancala'].includes(v.game)){
  return v.legal[Math.floor(rng()*v.legal.length)]
 }
 if(v.game==='remove')return removeAdvanced(v,rng)
 if(v.bagh)return bestAction(v.legal,a=>{
  const next=baghStep(v.bagh!,index,a)!
  const score=(board:Bagh)=>{
   if(board.captured>=5)return index===1?10000:-10000
   const replies=baghActions(board,1)
   if(!replies.length)return index===1?-10000:10000
   const tigerScore=100*board.captured+replies.length
   return index===1?tigerScore:-tigerScore
  }
  const replies=baghActions(next,1-index)
  if(next.captured>=5||index===0&&!replies.length||index===1&&!next.banked&&!replies.length)return 60000
  const worst=replies.length?Math.min(...replies.map(b=>score(baghStep(next,1-index,b)!))):score(next)
  return worst*5+score(next)
 })
 if(v.mancala)return mancalaAdvanced(v.mancala,index,v.legal)
 if(v.game==='blind'){
  const remembered=v.board.map<string>(mark=>mark?'?':'')
  observed.forEach((point,k)=>{if(remembered[point])remembered[point]=v.seats[k%2]})
  const rival=v.seats[1-index]
  const projected={...v,board:remembered}
  return bestAction(v.legal,a=>{
   const i=a as number
   return Number(connectsFive(remembered,i,seat))*1000000+Number(connectsFive(remembered,i,rival))*100000+
    2*blindWeight(i,projected,seat)+blindWeight(i,projected,rival)
  })
 }
 if(v.game==='point')return bestAction(v.legal,a=>{
  const i=a as number
  return 100*pointGain(v.board,i,seat)+93*pointGain(v.board,i,v.seats[1-index])+pointWeight(i,v,seat)
 })
 if(v.game==='morris')return bestAction(v.legal,a=>morrisAdvanced(a,v,seat))
 return
}
function normalBotAction(v:GameView,seat:string,observed:number[],seed:number):Action|undefined{
 if(v.equations)return !v.done&&v.turn===seat?equationBot(v.equations,seed^v.seats.indexOf(seat)):undefined
 if(v.grass)return grassBot(v.grass,v.seats.indexOf(seat))
 if(v.game==='remove'){
  if(!v.legal.length)return
  return v.hand[0].value<=v.hand[1].value?1:0
 }
 if(v.bagh){
  const board=v.bagh,role=v.seats.indexOf(seat)
  const score=(a:BoardAction)=>{
   const next=baghStep(board,role,a)
   if(!next)return -Infinity
   return role===1?100*(next.captured-board.captured)+baghActions(next,1).length:-baghActions(next,1).length-100*baghActions(next,1).filter(x=>typeof x==='object'&&baghStep(next,1,x)!.captured>next.captured).length
  }
  return [...v.legal].sort((a,b)=>score(b)-score(a))[0]
 }
 if(v.secret)return v.secret.locked?undefined:guessAction(candidates(v.secret.clues)[0]??1,null,null)
 if(v.mancala){
  const m=v.mancala
  const index=v.seats.indexOf(seat)
  if(m.placements<v.seats.length*4)return [...v.legal].sort((a,b)=>m.pits[a as number].length-m.pits[b as number].length)[0]
  const weight=(a:Action)=>{
   const after=sow(m,a as number,index)
   if(!after)return -Infinity
   const opp=Math.max(...after.points.filter((_,i)=>i!==index).map(balance))
   return 40*(balance(after.points[index])-opp)+total(after.points[index])
  }
  return [...v.legal].sort((a,b)=>weight(b)-weight(a))[0]
 }
 if(v.game==='hiddenWell'||v.game==='prisonPuzzle'||v.game==='secretVault'||v.game==='knight'||v.game==='divine'||v.game==='codeLock'||v.game==='pyramid'||v.game==='fragments'||v.game==='spot'||v.game==='scale'||v.game==='fence'||v.game==='tower'||v.game==='piece'||v.game==='memoryPoker'||isPuzzle(v.game))return
 if(v.game==='auction'){
  if(v.mine!==null||v.done)return
  const balance=v.credits[v.seats.indexOf(seat)]??0
  return normalBid(balance,v.round)
 }
 if(v.game==='point'){
  return [...v.legal].sort((i,j)=>pointWeight(j as number,v,seat)-pointWeight(i as number,v,seat))[0]
 }
 if(v.game==='blind'){
  const remembered=[...v.board]; observed.forEach((point,k)=>{remembered[point]=v.seats[k%2]===seat?seat:'?'});const mem={...v,board:remembered};return [...v.legal].sort((a,b)=>blindWeight(b as number,mem,seat)-blindWeight(a as number,mem,seat))[0]
 }
 return [...v.legal].sort((a,b)=>morrisWeight(b,v,seat)-morrisWeight(a,v,seat))[0]
}
type ContactView=ReturnType<typeof secretView>
// The same encoded move is an offer or an acceptance depending on what this
// seat can see. Keep their rejection memories distinct.
export function secretBotIntentKey(v:ContactView,index:number,action:number){
 return v.offers.some(o=>o.to===index&&contactAction(index,o.from,o.ticket)===action)?-action:action
}
function secretBotContact(v:ContactView,index:number,count:number,rejected?:ReadonlySet<number>){
 for(const o of v.offers)if(o.to===index&&v.tickets[o.ticket]>0){
  const action=contactAction(index,o.from,o.ticket)
  if(!rejected?.has(-action))return action
 }
 const byPartner=Array.from({length:count},(_,other)=>{
  if(other===index||v.used.includes(other)||v.offers.some(o=>o.from===index&&o.to===other))return []
  return v.tickets.flatMap((n,ticket)=>n>0&&!v.clues.some(c=>c.other===other&&c.ticket===ticket)?[contactAction(index,other,ticket)]:[])
 })
 // Rotate through partners before trying the next ticket with any one partner.
 for(let rank=0;rank<v.tickets.length;rank++)for(const group of byPartner){
  const action=group[rank]
  if(action!==undefined&&!rejected?.has(secretBotIntentKey(v,index,action)))return action
 }
 if(!v.tickets.some(Boolean)&&v.chips>=2&&!rejected?.has(buyer))return buyer
 return
}
const normalBid=(budget:number,round:number)=>Math.min(15000,budget,Math.ceil(budget/(9-round)*(reward(round)/3)))
function botRandom(seed:number){
 let x=seed>>>0
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
function bestAction<T>(options:readonly T[],score:(candidate:T)=>number):T|undefined{
 let leader:T|undefined,best=-Infinity
 for(const a of options){const n=score(a);if(leader===undefined||n>best){leader=a;best=n}}
 return leader
}
function connectsFive(board:string[],i:number,seat:string){
 const x=i%15,y=Math.floor(i/15)
 return axis.some(([dx,dy])=>{
  let run=1
  for(const sign of [-1,1])for(let k=1;k<5;k++){
   const px=x+k*dx*sign,py=y+k*dy*sign
   if(px<0||px>=15||py<0||py>=15||board[py*15+px]!==seat)break
   run++
  }
  return run>=5
 })
}
const axis=[[1,0],[0,1],[1,1],[1,-1]]
function pointGain(board:string[],i:number,seat:string){
 let score=0
 for(const [dx,dy] of axis){
  const side=(sign:number)=>{
   let n=0
   for(let k=1;k<13;k++){
    const x=i%13+sign*dx*k,y=Math.floor(i/13)+sign*dy*k
    if(x<0||x>12||y<0||y>12||board[y*13+x]!==seat)break
    n++
   }
   return n
  }
  const a=side(-1),b=side(1),length=a+b+1
  score+=length===3?1:length===4?2:length>=5&&a<5&&b<5?5:0
 }
 return score
}
function morrisAdvanced(a:BoardAction,v:GameView,seat:string){
 const board=[...v.board], other=v.seats.find(s=>s!==seat)!
 const i=typeof a==='number'?a:a.to
 if(v.capture)board[i]=''
 else{
  if(typeof a==='object')board[a.from]=''
  board[i]=seat
 }
 const lineScore=(player:string,rival:string)=>mills.reduce((score,m)=>{
  if(m.some(j=>board[j]===rival))return score
  const n=m.filter(j=>board[j]===player).length
  return score+[0,1,14,0][n]
 },0)
 const newMill=!v.capture&&inMill(board,i)
 return Number(newMill)*100+lineScore(seat,other)-2*lineScore(other,seat)+morrisWeight(a,v,seat)/100
}
function mancalaAdvanced(s:Mancala,seat:number,legal:BoardAction[]){
 const n=s.points.length,len=s.pits.length
 if(s.placements<n*4)return bestAction(legal,a=>{
  const i=a as number
  const landingType=pitType((i+s.pits[i].length+1)%len,len)
  return (landingType===3?14:landingType===4?-12:s.points[seat][landingType]===balance(s.points[seat])?5:0)-4*s.pits[i].length
 })
 const value=(state:Mancala)=>{
  const mine=state.points[seat],others=state.points.filter((_,i)=>seat!==i)
  return 100*(balance(mine)-Math.max(...others.map(balance)))+2*total(mine)-Math.max(...others.map(total))
 }
 return bestAction(legal,a=>{
  const after=sow(s,a as number,seat)!
  const next=(seat+1)%n
  const replies=after.pits.flatMap((p,i)=>p.includes(next)?[sow(after,i,next)]:[]).filter((x):x is Mancala=>x!==null)
  return 2*value(after)+(replies.length?Math.min(...replies.map(value)):value(after))
 })
}
function removeAdvanced(v:GameView,rng:()=>number){
 const ids=new Set(v.hand.map(c=>c.id))
 const deck=Array.from({length:Math.max(8,v.seats.length+2)*4},(_,i)=>i).filter(i=>!ids.has(i))
 const score=[0,0]
 for(let trial=0;trial<96;trial++){
  const sample=[...deck],others:number[]=[]
  // Draw plausible competing hands from the known deck, not the actual deal.
  for(let k=0;k<(v.seats.length-1)*2;k++){
   const j=k+Math.floor(rng()*(sample.length-k))
   ;[sample[k],sample[j]]=[sample[j],sample[k]]
   if(k%2===1)others.push(Math.floor(Math.min(sample[k],sample[k-1])/4)+1)
  }
  for(let a=0;a<2;a++){
   const keep=v.hand[1-a].value
   if(lowestUnique([...others,keep])===keep&&!others.includes(keep))score[a]++
  }
 }
 return score[0]===score[1]?(v.hand[0].value<=v.hand[1].value?1:0):Number(score[1]>score[0])
}
function grassPolicy(s:Grass,seat:number,level:Exclude<BotLevel,'normal'>,rng:()=>number){
 if(s.done||s.phase!=='draft'||s.order[s.position]!==seat)return grassBot(s,seat)
 const w=s.width
 const adjacent=(i:number)=>[i%w>0?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i+w<s.board.length?i+w:-1].filter(j=>j>=0)
 const edges=[...new Set(s.board.flatMap((v,i)=>v===seat?adjacent(i).filter(j=>s.board[j]===-1):[]))]
 const seen=new Set<number>()
 let chosen:number|undefined,best=-Infinity
 const shift=Math.floor(rng()*s.tiles.length)
 for(let j=0;j<s.tiles.length;j++){
  const k=(j+shift)%s.tiles.length,tile=s.tiles[k]
  if(tile.taken)continue
  for(let t=0;t<8;t++)for(const [x,y] of orient(tile.shape,t))for(const border of edges){
   if(border%w<x)continue
   const anchor=border-y*w-x
   if(anchor<0)continue
   const code=placeCode(k,t,anchor)
   if(seen.has(code))continue
   seen.add(code)
   const cells=footprint(s,k,t,anchor)
   if(!canPlace(s,seat,cells))continue
   if(level==='easy')return code
   const board=s.board.slice()
   for(const cell of cells)board[cell]=seat
   const area=cells.length,side=square(board,w,seat)
   const contact=cells.reduce((n,cell)=>n+adjacent(cell).filter(i=>s.board[i]===seat).length,0)
   const bonus=cells.some(i=>s.markers[i])?tile.bonus:0
   const value=s.mode==='grass1'?100*side+8*area+contact:32*(area+bonus)+3*side+contact/10
   if(value>best){best=value;chosen=code}
  }
 }
 return chosen??grassBot(s,seat)
}
function secretAdvanced(clues:ReturnType<typeof secretView>['clues']){
 const bySeat=new Map<number,typeof clues>()
 for(const c of clues)bySeat.set(c.other,[...(bySeat.get(c.other)??[]),c])
 const options=candidates(clues)
 const numbers=Array.from({length:100},(_,i)=>i+1)
 if(!options.length)return guessAction(1,null,null)
 const posterior=options.map(own=>{
  const pairs=[...bySeat.entries()].map(([other,cs])=>({other,numbers:numbers.filter(n=>n!==own&&cs.every(c=>clue(c.ticket,own,n)===c.result))}))
  return {own,pairs,weight:pairs.reduce((w,p)=>w*p.numbers.length,1)}
 })
 const most=bestAction(posterior,p=>p.weight)!
 const guesses=[...bySeat.keys()].flatMap(other=>{
  const weights=new Map<number,number>()
  for(const p of posterior){
   const ns=p.pairs.find(x=>x.other===other)?.numbers??[]
   for(const n of ns)weights.set(n,(weights.get(n)??0)+p.weight/ns.length)
  }
  const best=bestAction([...weights],x=>x[1])
  return best&&best[1]*3>posterior.reduce((sum,p)=>sum+p.weight,0)?[[other,best[0],best[1]] as const]:[]
 }).sort((a,b)=>b[2]-a[2]||a[0]-b[0])
 const pick=(i:number):[number,number]|null=>guesses[i]?[guesses[i][0],guesses[i][1]]:null
 return guessAction(most.own,pick(0),pick(1))
}
function equationPolicy(v:ReturnType<typeof equationView>,seed:number,level:Exclude<BotLevel,'normal'>,rng:()=>number){
 if(v.phase!=='guess')return equationBot(v,seed)
 const options=equationPool()
 const tried=new Set(v.rows.map(row=>row.guess))
 const advance=Math.floor(rng()*options.length)
 const pool=Array.from({length:options.length},(_,i)=>options[(i+advance)%options.length]).filter(x=>!tried.has(x))
 if(level==='easy')return pool[0]
 const possible=pool.filter(s=>v.rows.every(row=>equationMarks(s,row.guess).every((mark,i)=>mark===row.marks[i])))
 if(possible.length<3)return possible[0]??equationBot(v,seed)
 const stride=Math.max(1,Math.floor(possible.length/128))
 const answers=possible.filter((_,i)=>i%stride===0).slice(0,128)
 const choices=possible.filter((_,i)=>i%Math.max(1,Math.floor(possible.length/18))===0).slice(0,18)
 return bestAction(choices,guess=>{
  const buckets=new Map<string,number>()
  for(const answer of answers){
   const key=equationMarks(answer,guess).join()
   buckets.set(key,(buckets.get(key)??0)+1)
  }
  return -[...buckets.values()].reduce((sum,size)=>sum+size*size,0)
 })
}
function blindWeight(i:number,v:GameView,seat:string){
 const x=i%15,y=Math.floor(i/15);let weight=14-Math.abs(x-7)-Math.abs(y-7)
 for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]])for(let offset=0;offset<5;offset++){
  const line=Array.from({length:5},(_,k)=>[x+(k-offset)*dx,y+(k-offset)*dy])
  if(line.some(([a,b])=>a<0||a>=15||b<0||b>=15))continue
  let n=0;for(const [a,b] of line){const cell=v.board[b*15+a];if(cell===seat)n++;if(cell==='?'){n=-1;break}}
  if(n>0)weight+=4**n
 }
 return weight
}
function morrisWeight(a:BoardAction,v:GameView,seat:string){
 const i=typeof a==='number'?a:a.to
 return mills.filter(m=>m.includes(i)).reduce((acc,m)=>acc+1+(v.capture?m.filter(j=>v.board[j]===v.board[i]).length:m.filter(j=>j!==i&&v.board[j]===seat&&!(typeof a==='object'&&j===a.from)).length**3),0)
}

function pointWeight(i:number,v:GameView,seat:string){
 let score=12-Math.abs(i%13-6)-Math.abs(Math.floor(i/13)-6)
 for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]])for(const target of v.seats){
  let n=0
  for(const sign of [-1,1])for(let k=1;k<5;k++){
   const x=i%13+sign*dx*k,y=Math.floor(i/13)+sign*dy*k
   if(x<0||x>12||y<0||y>12||v.board[y*13+x]!==target)break
   n++
  }
  score+=n*n*(target===seat?2:1)
 }
 return score
}
