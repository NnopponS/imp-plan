import {QuestionTruthLesson} from './question-truth-ui'
import type {LessonMap} from './lesson-book'
export const extraLessons={
 questionTruth:{
  frames:[
   {title:'Build a secret line',caption:'Choose eight different cards. Keep each suit in ascending rank order within the row; other suits can interrupt. Ace is low.'},
   {title:'Bid for the right to act',caption:'Seal a bid within 30 seconds. Both pay; the high bid gets one move. Ties yield no move. Each next auction adds two tokens.'},
   {title:'Ask a truthful clue',caption:'Choose from eleven questions. For example, the host can sum any three slots. Overlapping triples can isolate individual ranks.'},
   {title:'Call the full Truth',caption:'Name all eight ranks in order without suits. An exact call wins. A wrong call starts another auction without revealing a card.'}
  ],
  render:(step:number)=><QuestionTruthLesson step={step}/>
 }
} satisfies LessonMap
