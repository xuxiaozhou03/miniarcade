import Phaser from 'phaser'
import { createWordDeck, wordPairs, type WordCard } from '../logic/game'
import { createWordMatchState, wordMatchReducer, type WordMatchState } from '../logic/reducer'
import { calculateLayout, type Layout, type Rect } from '../layout'

declare global {
 interface Window {
  __WORD_MATCH_TEST__?: {
   snapshot:()=>{phase:string;moves:number;matched:string[];chosen:string[]}
   cards:()=>Array<{id:string;pair:string;x:number;y:number}>
   replayPoint:()=>{x:number;y:number}
   logicalSize:()=>{width:number;height:number}
  }
 }
}
const P={night:0x142d2a,deep:0x1c4039,teal:0x2f6c5d,paper:0xf5e8c9,white:0xfff7e5,
 ink:0x243b35,gold:0xe5b65b,coral:0xd87959,mint:0x9bc8a9,shadow:0x081a18}
export class WordMatchScene extends Phaser.Scene {
 private state!:WordMatchState
 private layout!:Layout
 private bg!:Phaser.GameObjects.Graphics
 private cards=new Map<string,Phaser.GameObjects.Container>()
 private faces=new Map<string,Phaser.GameObjects.Container>()
 private hud!:Phaser.GameObjects.Container
 private progress!:Phaser.GameObjects.Text
 private moves!:Phaser.GameObjects.Text
 private feedback!:Phaser.GameObjects.Text
 private timer?:Phaser.Time.TimerEvent
 private overlay?:Phaser.GameObjects.Container
 private locked=false
 private resizeFn!: (size:Phaser.Structs.Size)=>void
 constructor(){super('WordMatchScene')}
 create():void{
  this.layout=calculateLayout(this.scale.gameSize.width,this.scale.gameSize.height)
  this.state=createWordMatchState(createWordDeck())
  this.bg=this.add.graphics().setDepth(0)
  this.hud=this.add.container(0,0).setDepth(5)
  this.drawBackground();this.buildHud();this.buildCards();this.updateHud()
  this.resizeFn=(size)=>this.relayout(size.width,size.height)
  this.scale.on(Phaser.Scale.Events.RESIZE,this.resizeFn)
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,this.cleanup,this)
  if(new URLSearchParams(location.search).has('e2e'))this.installBridge()
 }
 private installBridge():void{
  window.__WORD_MATCH_TEST__={
   snapshot:()=>({phase:this.state.phase,moves:this.state.moves,matched:[...this.state.matched],chosen:[...this.state.chosen]}),
   cards:()=>this.state.cards.map((c,i)=>{const r=this.layout.card[i];return{id:c.id,pair:c.pair,x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height}}),
   logicalSize:()=>({width:this.layout.width,height:this.layout.height}),
   replayPoint:()=>({x:this.layout.width/2,y:this.layout.height/2+55})
  }
 }
 private drawBackground():void{
  const {width:w,height:h}=this.layout;this.bg.clear()
  this.bg.fillGradientStyle(0x284d42,P.night,P.night,0x102522,1).fillRect(0,0,w,h)
  for(let i=0;i<8;i++){const x=(i*139+37)%(w+80)-40,y=h*(.16+(i%4)*.2);this.bg.fillStyle(i%2?0x477361:0x315d50,.18).fillCircle(x,y,42+(i%3)*17)}
  for(let i=0;i<60;i++){const x=(i*97+19)%w,y=(i*61+27)%h;this.bg.fillStyle(i%5===0?P.gold:0xa8c6a9,i%5===0?.48:.13).fillCircle(x,y,i%5===0?1.7:1)}
  for(const side of [0,1]){const x=side?w-18:18;this.bg.lineStyle(1.4,0x9bbd98,.3).beginPath().moveTo(x,14).lineTo(x+(side?-18:18),38).lineTo(x,62).strokePath();for(let j=0;j<4;j++){this.bg.fillStyle(0x9bbd98,.3).fillEllipse(x+(side?-10:10),24+j*10,8,3)}}
 }
 private buildHud():void{
  const {width:w,landscape,titleY,subtitleY,progressY}=this.layout
  const title=this.add.text(w/2,titleY,'THE LITTLE WORD GARDEN',{fontFamily:'Georgia,serif',fontSize:landscape?'15px':'13px',fontStyle:'bold',color:'#d9c28d',letterSpacing:3}).setOrigin(.5)
  const subtitle=this.add.text(w/2,subtitleY,'单词花园 · 找到语言的另一半',{fontFamily:'Microsoft YaHei, PingFang SC, sans-serif',fontSize:landscape?'19px':'23px',fontStyle:'bold',color:'#fff2d2',stroke:'#102522',strokeThickness:3}).setOrigin(.5)
  const line=this.add.graphics().lineStyle(1, P.gold,.7).lineBetween(w/2-108,progressY-13,w/2+108,progressY-13).fillStyle(P.gold,1).fillCircle(w/2,progressY-13,3)
  this.progress=this.add.text(w/2-62,progressY,'',{fontFamily:'Georgia,serif',fontSize:'12px',fontStyle:'bold',color:'#f3d58d'}).setOrigin(.5)
  this.moves=this.add.text(w/2+62,progressY,'',{fontFamily:'Georgia,serif',fontSize:'12px',fontStyle:'bold',color:'#c7d9c4'}).setOrigin(.5)
  this.feedback=this.add.text(w/2,progressY+21,'翻开两张卡片，寻找中英伙伴',{fontFamily:'Microsoft YaHei, sans-serif',fontSize:'11px',color:'#d4dfc7'}).setOrigin(.5)
  this.hud.add([title,subtitle,line,this.progress,this.moves,this.feedback])
 }
 private buildCards():void{
  this.state.cards.forEach((card,i)=>{
   const r=this.layout.card[i],view=this.add.container(r.x,r.y).setDepth(3)
   const back=this.cardBack(r),face=this.cardFace(card,r)
   const revealed=this.state.chosen.includes(card.id)||this.state.matched.includes(card.pair)
   back.setVisible(!revealed);face.setVisible(revealed);view.add([back,face])
   view.setSize(r.width,r.height).setInteractive(new Phaser.Geom.Rectangle(0,0,r.width,r.height),Phaser.Geom.Rectangle.Contains)
   view.on('pointerdown',()=>this.choose(card))
   this.cards.set(card.id,view);this.faces.set(card.id,face)
  })
 }
 private cardBack(r:Rect):Phaser.GameObjects.Container{
  const {width:w,height:h}=r,g=this.add.graphics()
  g.fillStyle(P.shadow,.34).fillRoundedRect(2,5,w,h,13).fillStyle(0x244f45,1).fillRoundedRect(0,0,w,h,13)
  g.lineStyle(2,0xc5aa70,.95).strokeRoundedRect(4,4,w-8,h-8,10).lineStyle(1,0x86aa8b,.45).strokeRoundedRect(9,9,w-18,h-18,8)
  for(let x=16;x<w-10;x+=17)for(let y=16;y<h-10;y+=17){g.lineStyle(.8,0x9bbd98,.22).beginPath().moveTo(x,y-3).lineTo(x+3,y).lineTo(x,y+3).lineTo(x-3,y).closePath().strokePath()}
  const s=Math.min(w,h);g.fillStyle(0xd9bd7c,1).fillCircle(w/2,h/2,s*.19).fillStyle(0x315e50,1).fillCircle(w/2,h/2,s*.15)
  g.lineStyle(1.5,0xe6ce94).strokeCircle(w/2,h/2,s*.12).lineStyle(2,0xd9bd7c).lineBetween(w/2,h/2+s*.07,w/2,h/2-s*.08)
  g.fillStyle(0xd9bd7c,1).fillEllipse(w/2-s*.04,h/2-s*.05,s*.13,s*.07).fillEllipse(w/2+s*.05,h/2-s*.1,s*.13,s*.07)
  return this.add.container(0,0,[g])
 }
 private cardFace(card:WordCard,r:Rect):Phaser.GameObjects.Container{
  const {width:w,height:h}=r,g=this.add.graphics()
  g.fillStyle(P.shadow,.22).fillRoundedRect(1,4,w,h,12).fillStyle(P.white,1).fillRoundedRect(0,0,w,h,12)
  g.lineStyle(1.5,0xc6ad7c).strokeRoundedRect(2,2,w-4,h-4,10).lineStyle(.8,0xe3d2ad).strokeRoundedRect(6,6,w-12,h-12,7)
  g.fillStyle(card.language==='en'?P.teal:P.coral,1).fillRoundedRect(11,10,w-22,16,6)
  const badge=this.add.text(w/2,18,card.language==='en'?'ENGLISH':'中文',{fontFamily:'Arial',fontSize:'9px',fontStyle:'bold',color:'#fff8e8',letterSpacing:1.4}).setOrigin(.5)
  const pair=wordPairs.find(p=>p.id===card.pair)!
  const art=this.add.graphics();this.drawIcon(art,pair.art,w/2,h*.49,Math.min(w,h)*.18)
  const label=this.add.text(w/2,h-20,card.text,{fontFamily:card.language==='zh'?'Microsoft YaHei, PingFang SC, sans-serif':'Georgia,serif',fontSize:card.language==='zh'?(w<145?'17px':'19px'):(card.text.length>5?'16px':'19px'),fontStyle:'bold',color:'#293d34'}).setOrigin(.5)
  return this.add.container(0,0,[g,badge,art,label])
 }
 private drawIcon(g:Phaser.GameObjects.Graphics,k:string,x:number,y:number,s:number):void{
  if(k==='apple'){
   g.fillStyle(0xd96f50,1).fillCircle(x-s*.28,y,s*.58).fillCircle(x+s*.28,y,s*.58).fillTriangle(x-s*.78,y,x,y+s*.9,x+s*.78,y)
   g.lineStyle(3,0x765239).lineBetween(x,y-s*.7,x+2,y-s*1.15).fillStyle(0x72966b,1).fillEllipse(x+s*.35,y-s*.95,s*.7,s*.34).fillStyle(0xffd8a1,.8).fillEllipse(x-s*.25,y-s*.2,s*.18,s*.38)
  }else if(k==='sun'){
   g.fillStyle(0xe7b957,1).fillCircle(x,y,s*.65);for(let i=0;i<8;i++){const a=i*Math.PI/4;g.lineStyle(3,0xe7b957).lineBetween(x+Math.cos(a)*s*.82,y+Math.sin(a)*s*.82,x+Math.cos(a)*s*1.12,y+Math.sin(a)*s*1.12)}
   g.fillStyle(0x775d38,1).fillCircle(x-s*.2,y-s*.08,2).fillCircle(x+s*.2,y-s*.08,2);g.lineStyle(1.5,0x775d38).beginPath().arc(x,y+s*.02,s*.23,.2,Math.PI-.2).strokePath()
  }else if(k==='book'){
   g.fillStyle(0x6d9c83,1).fillRoundedRect(x-s*.85,y-s*.68,s*.8,s*1.35,4).fillStyle(0xe2c17a,1).fillRoundedRect(x+s*.05,y-s*.68,s*.8,s*1.35,4)
   g.lineStyle(2,0xf7e9c9).lineBetween(x,y-s*.65,x,y+s*.65).lineStyle(1,0xf7e9c9).lineBetween(x-s*.65,y-s*.25,x-s*.25,y-s*.25).lineBetween(x+s*.25,y-s*.25,x+s*.65,y-s*.25)
  }else if(k==='water'){
   g.fillStyle(0x79b9c2,1).fillCircle(x,y+s*.28,s*.57).fillTriangle(x,y-s*1.05,x-s*.53,y+s*.28,x+s*.53,y+s*.28).fillStyle(0xdaf0e8,.9).fillEllipse(x-s*.2,y+s*.05,s*.16,s*.38)
  }else{
   g.fillStyle(0xe7b957,1).fillCircle(x,y,s*.83).lineStyle(2.2,0x4e5941).strokeCircle(x,y,s*.96)
   g.fillStyle(0x4e5941,1).fillCircle(x-s*.28,y-s*.15,2.4).fillCircle(x+s*.28,y-s*.15,2.4);g.lineStyle(2.2,0x4e5941).beginPath().arc(x,y+s*.02,s*.4,.15,Math.PI-.15).strokePath()
  }
 }
 private choose(card:WordCard):void{
  if(this.locked||this.state.phase!=='playing'||this.state.chosen.includes(card.id)||this.state.matched.includes(card.pair))return
  this.locked=true;const before=this.state;this.state=wordMatchReducer(this.state,{type:'FLIP',id:card.id})
  if(this.state===before){this.locked=false;return}
  this.flip(card.id,true,()=>{this.locked=false;this.updateHud();if(this.state.phase==='resolving')this.resolve()})
 }
 private flip(id:string,show:boolean,done:()=>void):void{
  const view=this.cards.get(id);if(!view){done();return}
  this.tweens.add({targets:view,scaleX:.02,duration:100,ease:'Cubic.In',onComplete:()=>{
   view.getAt(0).setVisible(!show);this.faces.get(id)?.setVisible(show)
   this.tweens.add({targets:view,scaleX:1,duration:130,ease:'Back.Out',onComplete:done})
  }})
 }
 private resolve():void{
  const match=this.state.lastResult==='match'
  this.feedback.setText(match?'找到了！这对伙伴属于彼此。':'记住它们的位置，再试一次。')
  if(match){for(const id of this.state.chosen){const v=this.cards.get(id);if(v)this.tweens.add({targets:v,scale:1.05,duration:130,yoyo:true})}this.sparkle()}
  this.timer?.remove();this.timer=this.time.delayedCall(match?480:900,()=>{
   const chosen=[...this.state.chosen];this.state=wordMatchReducer(this.state,{type:'RESOLVE'})
   if(!match){this.locked=true;let left=chosen.length;chosen.forEach(id=>this.flip(id,false,()=>{left--;if(left===0){this.locked=false;this.finishResolve()}}))}
   else this.finishResolve()
  })
 }
 private sparkle():void{
  const g=this.add.graphics().setDepth(8),x=this.layout.width/2,y=this.layout.progressY+10
  for(let i=0;i<12;i++){const a=i*Math.PI/6;g.fillStyle(i%2?P.gold:P.mint,1).fillCircle(x+Math.cos(a)*8,y+Math.sin(a)*8,2.5)}
  this.tweens.add({targets:g,alpha:0,scale:2,duration:420,onComplete:()=>g.destroy()})
 }
 private finishResolve():void{this.updateHud();if(this.state.phase==='completed')this.complete();else this.feedback.setText('继续寻找下一对伙伴')}
 private updateHud():void{this.progress.setText(`FOUND  ${this.state.matched.length} / 5`);this.moves.setText(`MOVES  ${this.state.moves}`)}
 private complete():void{
  const {width:w,height:h}=this.layout,boxW=Math.min(w-36,340),boxH=226,x=(w-boxW)/2,y=(h-boxH)/2
  const panel=this.add.container(0,0).setDepth(20),g=this.add.graphics()
  g.fillStyle(P.shadow,.72).fillRect(0,0,w,h).fillStyle(P.shadow,.35).fillRoundedRect(x+3,y+7,boxW,boxH,20).fillStyle(P.white,1).fillRoundedRect(x,y,boxW,boxH,20).lineStyle(2,P.gold).strokeRoundedRect(x+5,y+5,boxW-10,boxH-10,16)
  const title=this.add.text(w/2,y+52,'花园里的语言宝藏！',{fontFamily:'Microsoft YaHei, sans-serif',fontSize:'21px',fontStyle:'bold',color:'#2f5947'}).setOrigin(.5)
  const detail=this.add.text(w/2,y+89,'全部 5 对伙伴都找到了',{fontFamily:'Microsoft YaHei, sans-serif',fontSize:'14px',color:'#718477'}).setOrigin(.5)
  const score=this.add.text(w/2,y+117,`本局用了 ${this.state.moves} 步`,{fontFamily:'Georgia,serif',fontSize:'13px',color:'#a97932'}).setOrigin(.5)
  const button=this.add.graphics().fillStyle(0x9b5b3e,1).fillRoundedRect(w/2-83,y+151,166,43,13).fillStyle(0xc77953,1).fillRoundedRect(w/2-83,y+147,166,43,13)
  const label=this.add.text(w/2,y+168,'再玩一局  ↻',{fontFamily:'Microsoft YaHei, sans-serif',fontSize:'15px',fontStyle:'bold',color:'#fff7e5'}).setOrigin(.5)
  const hit=this.add.rectangle(w/2,y+168,166,48,0xffffff,0).setInteractive({useHandCursor:true})
  panel.add([g,title,detail,score,button,label,hit]);hit.on('pointerdown',()=>this.restart());this.overlay=panel
  this.tweens.add({targets:panel,alpha:{from:0,to:1},duration:240})
 }
 private restart():void{
  this.timer?.remove();this.overlay?.destroy(true);this.overlay=undefined
  this.state=wordMatchReducer(this.state,{type:'RESET',cards:createWordDeck()});this.locked=false
  this.cards.forEach(v=>v.destroy(true));this.cards.clear();this.faces.clear();this.buildCards()
  this.feedback.setText('新的一页已经准备好了，开始寻找吧。');this.updateHud()
 }
 private relayout(w:number,h:number):void{
  const old=this.layout;this.layout=calculateLayout(w,h)
  if(!old||old.width===this.layout.width&&old.height===this.layout.height)return
  this.overlay?.destroy(true);this.overlay=undefined
  this.drawBackground()
  this.cards.forEach(v=>v.destroy(true));this.cards.clear();this.faces.clear();this.buildCards()
  this.hud.removeAll(true);this.buildHud();this.updateHud()
  if(this.state.phase==='completed')this.complete()
 }
 private cleanup():void{this.timer?.remove();this.scale.off(Phaser.Scale.Events.RESIZE,this.resizeFn);delete window.__WORD_MATCH_TEST__}
}
