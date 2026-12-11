// Sample conversations so each park chat looks lived-in before anyone posts.
// Each park gets two of these, picked from its id, so a park always shows the
// same people. Times are relative to when the page was opened.

const SCRIPTS = [
  [
    { name: 'Noa & Luna', kind: 'here', text: "We're here now" },
    { name: 'Omer', text: 'How busy is it right now?' },
    { name: 'Noa & Luna', text: 'Pretty calm, about 4 dogs. The water fountain is working today 💧' },
    { name: 'Omer & Pixel', kind: 'arriving', etaMin: 15, text: 'On my way (~15 min)' },
  ],
  [
    { name: 'Dana & Max', text: 'Anyone coming later this evening? Max needs a playmate 🐾' },
    { name: 'Yossi & Rex', text: "We'll be there in about an hour with a ball" },
    { name: 'Dana & Max', text: 'Perfect, see you there!' },
  ],
  [
    { name: 'Maya', text: 'Heads up: the gate latch is loose, give it a second push when you close it' },
    { name: 'Tom & Kira', text: 'Thanks! Also the benches by the trees are in full shade now' },
  ],
  [
    { name: 'Avi & Bella', kind: 'leaving', text: 'Leaving soon' },
    { name: 'Shira', text: 'Was the small dog area open?' },
    { name: 'Avi & Bella', text: 'Yes, and almost empty. Great time to go' },
  ],
  [
    { name: 'Lior & Coco', kind: 'here', text: "We're here now" },
    { name: 'Eitan', text: 'Is the big husky there today? Mine is a bit shy 🙈' },
    { name: 'Lior & Coco', text: 'Not today, mostly small dogs' },
    { name: 'Eitan & Mocha', kind: 'arriving', etaMin: 10, text: 'On my way (~10 min)' },
  ],
  [
    { name: 'Gili', text: 'Found a blue collar with a bone tag near the entrance, left it on the bench' },
    { name: 'Ron & Simba', text: "That's ours!! Thank you so much 🙏" },
  ],
  [
    { name: 'Michal & Toffee', text: 'Puppy meetup here Saturday at 9, all small pups welcome' },
    { name: 'Amit', text: 'Count us in, Nala turns 5 months this week 🎉' },
    { name: 'Hila & Bamba', text: "We'll come too!" },
  ],
  [
    { name: 'Uri', text: 'Sprinklers were on this morning, the grass is still wet' },
    { name: 'Keren & Lucky', text: 'Good to know, bringing a towel 😅' },
  ],
]

function hash(str) {
  let h = 2166136261
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

const openedAt = Date.now()

export function seedMessages(parkId) {
  const h = hash(parkId)
  // The recent conversation always has someone at the park or on the way.
  const live = SCRIPTS.map((sc, i) => i).filter((i) => SCRIPTS[i].some((m) => m.kind))
  const calm = SCRIPTS.map((sc, i) => i).filter((i) => !live.includes(i))
  const first = calm[h % calm.length]
  const second = live[(h >>> 8) % live.length]
  // An older conversation a few hours back, and a recent one.
  const starts = [openedAt - (150 + (h % 60)) * 60e3, openedAt - (12 + ((h >>> 4) % 8)) * 60e3]
  return [first, second].flatMap((s, i) => SCRIPTS[s].map((m, j) => ({
    kind: 'note',
    etaMin: null,
    ...m,
    id: `seed-${s}-${j}`,
    createdAt: starts[i] + j * (1 + ((h >>> (j + 2)) % 3)) * 60e3,
  })))
}
