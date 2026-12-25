import Phaser from 'phaser'
import {createWordDeck,wordPairs,type WordCard} from '../logic/game'
import {createWordMatchState,wordMatchReducer,type WordMatchState} from '../logic/reducer'
export class WordMatchScene extends Phaser.Scene{
 private state!:WordMatchState
 private nodes=new Map<string,Phaser.GameObjects.Container>()
 private timer?:Phaser.Time.TimerEvent
 private matchedText!:Phaser.GameObjects.Text
 private movesText!:Phaser.GameObjects.Text
 private completionText?:Phaser.GameObjects.Text
 constructor(){super('WordMatchScene')}
 create():void{
  this.events.on('restart-game',this.restart,this)
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.timer?.remove();this.events.off('restart-game',this.restart,this)})
  this.add.text(240,14,'找到英文与中文的正确搭档',{fontFamily:'Arial',fontSize:'13px',color:'#85869a'}).setOrigin(.5,0)
  this.matchedText=this.add.text(18,48,'已配对 0 / 5',{fontFamily:'Arial',fontSize:'12px',color:'#7770df'})
  this.movesText=this.add.text(462,48,'尝试 0 次',{fontFamily:'Arial',fontSize:'12px',color:'#85869a'}).setOrigin(1,0)
  this.state=createWordMatchState(createWordDeck());this.drawBoard()
 }
 private restart=():void=>{this.timer?.remove();this.completionText?.destroy();this.completionText=undefined;this.state=wordMatchReducer(this.state,{type:'RESET',cards:createWordDeck()});this.drawBoard()}
 private flip(id:string):void{
  const next=wordMatchReducer(this.state,{type:'FLIP',id});if(next===this.state)return
  this.state=next;this.drawBoard()
  if(next.phase==='resolving'){this.timer?.remove();this.timer=this.time.delayedCall(next.resolveDelay,()=>{this.state=wordMatchReducer(this.state,{type:'RESOLVE'});this.drawBoard()})}
 }
 private drawBoard():void{
  this.nodes.forEach(node=>node.destroy());this.nodes.clear()
  this.matchedText.setText(`已配对 ${this.state.matched.length} / ${wordPairs.length}`)
  this.movesText.setText(`尝试 ${this.state.moves} 次`)
  const w=218,h=62,gx=12,gy=12
  this.state.cards.forEach((card:WordCard,index)=>{
   const col=index%2,row=Math.floor(index/2),x=10+col*(w+gx),y=82+row*(h+gy)
   const chosen=this.state.chosen.includes(card.id),matched=this.state.matched.includes(card.pair),disabled=this.state.phase!=='playing'||matched
   const fill=matched?0xedfaf4:chosen?0xf0efff:0xfafaff,stroke=matched?0xbce7d8:chosen?0x8179e9:0xe9e9f2
   const bg=this.add.rectangle(0,0,w,h,fill).setStrokeStyle(1.5,stroke)
   const label=this.add.text(0,0,card.text,{fontFamily:'Arial',fontSize:card.text.length>7?'17px':'20px',fontStyle:'bold',color:matched?'#4caa88':chosen?'#655ce0':'#41415c'}).setOrigin(.5)
   const node=this.add.container(x+w/2,y+h/2,[bg,label]);this.nodes.set(card.id,node)
   if(!disabled){bg.setInteractive({useHandCursor:true});bg.on('pointerdown',()=>this.flip(card.id));bg.on('pointerover',()=>bg.setStrokeStyle(2,0x8179e9));bg.on('pointerout',()=>bg.setStrokeStyle(1.5,stroke))}
  })
  if(this.state.phase==='completed'&&!this.completionText)this.completionText=this.add.text(240,385,'太棒了！全部配对成功 🎉',{fontFamily:'Arial',fontSize:'17px',fontStyle:'bold',color:'#4d9c7e'}).setOrigin(.5)
 }
}