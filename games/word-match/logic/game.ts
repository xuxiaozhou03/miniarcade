export type WordCard = { id: string; text: string; pair: string; language: 'en' | 'zh' }
export type WordPair = { id: string; en: string; zh: string; art: 'apple' | 'sun' | 'book' | 'water' | 'happy' }
export const wordPairs: WordPair[] = [
 {id:'apple',en:'apple',zh:'苹果',art:'apple'}, {id:'sun',en:'sun',zh:'太阳',art:'sun'},
 {id:'book',en:'book',zh:'书本',art:'book'}, {id:'water',en:'water',zh:'水',art:'water'},
 {id:'happy',en:'happy',zh:'快乐',art:'happy'},
]
export function createWordDeck(random:()=>number=Math.random):WordCard[] {
 const cards=wordPairs.flatMap(p=>[
  {id:`en-${p.id}`,text:p.en,pair:p.id,language:'en' as const},
  {id:`zh-${p.id}`,text:p.zh,pair:p.id,language:'zh' as const},
 ])
 for(let i=cards.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
 return cards
}
export function isWordPairMatch(a:WordCard|undefined,b:WordCard|undefined):boolean {
 return Boolean(a&&b&&a.id!==b.id&&a.pair===b.pair&&a.language!==b.language)
}