import { ArrowDown, ArrowRight, Check, Plus, ShoppingBag } from 'lucide-react'
import { money } from './pabili'

export function Brand() {
  return <a className="brand inline-flex items-center gap-2" href="#home">
    <img src="/bag.svg" width="42" height="46" alt="" />
    <span>Pabili Po<span className="text-chili">!</span></span>
  </a>
}

export function StartLink({ compact = false }) {
  return <a href="#new" className={compact ? 'btn small' : 'btn ts-button'}>
    {compact ? <Plus size={19} /> : <ShoppingBag size={21} />}
    Start a Pabili
    {!compact && <ArrowRight size={21} />}
  </a>
}

const steps = [
  ['Create', 'Name your pabili and add the details of your store run.'],
  ['Share', 'Pass your phone around so each friend can add their cravings.'],
  ['Pabili!', 'Check off what you buy and copy everyone’s share for the group chat.'],
]

function Guide() {
  return <section id="how" className="guide wrap text-center">
    <h2 className="rays">How it works</h2>
    <ol className="grid gap-9 md:grid-cols-3">
      {steps.map(([title, copy], index) =>
        <li className="relative" key={title}>
          <div className="spot" style={{backgroundPositionX: index * 50 + '%'}} />
          <h3>{title}</h3>
          <p>{copy}</p>
          {index < 2 && <svg className="trail" aria-hidden="true" viewBox="0 0 160 46">
            <path d="M4 34Q73 -15 151 31" strokeDasharray="6 8"/>
            <path d="M139 13L154 33L130 35"/>
          </svg>}
        </li>)}
    </ol>
  </section>
}

const sample = [
  { name: 'Juan', item: 'Pancit Canton', qty: 2, price: 1800 },
  { name: 'Bea', item: 'Chippy', qty: 1, price: 2050 },
  { name: 'Sam', item: 'Cola', qty: 3, price: 1500 },
]

export function Home() {
  return <>
    <section className="hero wrap grid items-center">
      <div>
        <h1>May bibili.<br/>May <span className="relative">pasabay<svg viewBox="0 0 360 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M1 21Q106 -9 344 9L359 14L345 16Q141 5 13 25Z"/>
          <path d="M45 22Q182 2 360 19Q224 10 45 25Z"/>
        </svg></span>.</h1>
        <p>Organize your barkada's cravings in one place. No more scrolling through hundreds of chat messages just to find out who ordered what.</p>
        <div className="actions flex flex-wrap items-center">
          <StartLink/>
          <a className="link" href="#how">See how it works <ArrowDown size={18}/></a>
        </div>
      </div>
      <img className="groceries" src="/pasabay.webp" alt="A smiling bag of Chippy, pancit canton, cola and groceries next to a sleepy orange cat" width="1100" height="1100" fetchPriority="high"/>
    </section>
    <Guide/>
    <section className="example">
      <div className="wrap grid items-center gap-12 md:grid-cols-2">
        <div>
          <h2>Magkano lahat?</h2>
          <p className="mt-4 mb-6 text-lg">See what to buy and how much each friend owes before you get to the counter.</p>
          <ul className="grid gap-3 mb-8 font-semibold">
            {['Group orders by friend', 'Update quantities and totals as you go', 'Reopen saved lists in this browser'].map(line =>
              <li className="flex gap-3" key={line}><Check className="text-green shrink-0"/>{line}</li>)}
          </ul>
          <StartLink/>
        </div>
        <article className="receipt sample">
          <p className="font-mono text-sm text-green">Sample pabili</p>
          <h3 className="mt-2">Midnight Cravings</h3>
          <div className="receipt-lines">
            {sample.map(({name,item,qty,price}) => <div className="row" key={name}>
              <span>{qty} × {item}<small>{name}</small></span><strong>{money(qty*price)}</strong>
            </div>)}
          </div>
          <div className="row text-lg font-bold">Estimated total <strong>{money(sample.reduce((total,s) => total+s.qty*s.price, 0))}</strong></div>
        </article>
      </div>
    </section>
    <footer className="wrap flex flex-wrap items-center justify-between gap-4 py-10">
      <Brand/><p>Walang iwanan sa pabili!</p>
    </footer>
  </>
}
