export type EitherOption={name:string;detail:string}
export type EitherPrompt={name:string;options:readonly [EitherOption,EitherOption]}
const prompt=(name:string,a:string,ad:string,b:string,bd:string):EitherPrompt=>({name,options:[{name:a,detail:ad},{name:b,detail:bd}]})
export const grassPrompts={
 6:prompt('How will you place?','Attack','Double the value if your tile fits. Lose 4 points if it does not.','Defend','You can use the full tile or trim up to two removable tips.'),
 7:prompt('Work together or hold back?','Partner','Pair with another Partner vote. You split points for the edges where your tiles touch.','Contain','Get 5 extra points if you place and no more than the posted threshold of seats place.'),
 8:prompt('What will you add to the park?','Tree','Block one empty square. Tiles cannot cover trees.','Manhole','Place a +1 or −1 marker. A tile covering it gains or loses 1 point.'),
} as const
export const choiceInfo=(number:number,majority:number,threshold:number,cut:number,split:'solo'|'winning'|'losing'='solo')=>{
 switch(number){
 case 1:return prompt('Back your finish','Bonus','Gain 1 Piece if you finish in the Living Wing.','Insurance','Gain 2 Pieces if you finish in the Prison Wing.')
 case 2:return prompt('Enter the rectangle race','Trio','Play in a group of 3. Share the reward or loss. If no full group can be formed, play solo.','Solo','Keep all 7 points for a win or take a 3-point loss.')
 case 3:return split==='winning'?
  prompt('Split the reward','Concentrate','Representative gets 5, other seats get 1 each.','Share','Representative gets 1, other seats get 3 each.'):
  split==='losing'?prompt('Assign the penalty','Sacrifice','Representative loses 3; teammates lose nothing.','Blame','Each teammate loses 2; representative loses nothing.'):
   prompt('Take one more puzzle?','Challenge','Win 3 Pieces for the first correct answer. Everyone else who enters loses 3 points.','Safe','Skip the extra puzzle and lose 1 point.')
 case 4:return prompt('Public or personal gain?','Public','Unlock a table Prize Seal if '+majority+' seats back it.','Personal','Gain 5 points for yourself.')
 case 5:return prompt('Points or advance information?','Points','Gain 5 points now.','Information','Read Decisions 6–8 privately before drafting a tile.')
 case 6:return grassPrompts[6]
 case 7:return prompt(grassPrompts[7].name,'Partner',grassPrompts[7].options[0].detail,'Contain','Get 5 extra points if you place and at most '+cut+' seats place.')
 case 8:return grassPrompts[8]
 case 9:return prompt('Buy one safer place?','Contribute','Pledge 1 Piece. If the table pools '+threshold+', only last place goes Out. Failed pool: no debit.','Keep','Keep your Pieces. If the pool falls short, bottom two go Out.')
 default:return prompt('Choose the poker pairing','Nomination','At least '+(majority-1)+' votes opens challenges against any higher seat. The defender earns 1 Piece for winning.','Staircase','A strict majority makes candidates challenge the seat directly above.')
 }
}
