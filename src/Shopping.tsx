import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ClipboardCopy, Store } from 'lucide-react'
import { bought, breakdown, count, expenseText, money, quantity, shoppingLines, times, total, type Pabili } from './pabili'

type ShoppingProps = {
  list: Pabili
  save: (list: Pabili, message: string) => string
}

export function Shopping({list, save}: ShoppingProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState('')
  const lines = shoppingLines(list)
  const checked = list.checked ?? []
  const purchases = bought(list)
  const picked = quantity(purchases)
  const needed = quantity(list.orders)
  const left = needed - picked
  const amount = money(total(purchases))

  function toggle(key: string, on: boolean) {
    const next = on ? [...checked, key] : checked.filter(k => k !== key)
    setError(save({...list, checked: next}, ''))
  }

  return <section className="wrap run">
    <a href={'#list/' + list.id} className="link"><ArrowLeft size={18}/> Back to orders</a>
    <div className="row mt-3 mb-6">
      <div className="min-w-0">
        <h1>Shopping list</h1>
        <p className="font-bold mt-2">{list.name}</p>
        {list.store && <p className="muted flex items-center gap-2"><Store size={16}/>{list.store}</p>}
      </div>
      <div className="spot notebook" />
    </div>
    {needed === 0 ? <p>Wala pang cravings dito. Add items in Orders to start shopping.</p> : <>
      <div className="receipt checklist">
        <div className="row flex-wrap gap-2!">
          <span aria-live="polite" className="font-bold text-green">{picked} of {needed} picked up</span>
          <span>Estimated total <strong>{money(total(list.orders))}</strong></span>
        </div>
        <div className="meter" role="progressbar" aria-label="Shopping progress" aria-valuenow={picked} aria-valuemin={0} aria-valuemax={needed}>
          <div style={{width: picked / needed * 100 + '%'}}/>
        </div>
        {lines.map(line => <label className="shopping-line" key={line.key}>
          <input type="checkbox" checked={line.checked} onChange={e => toggle(line.key, e.target.checked)}/>
          <span className="box"><Check size={21} strokeWidth={3}/></span>
          <span className="min-w-0">
            <span className="row flex-wrap gap-1!">
              <b>{line.qty} × {line.item}</b>
              <strong>{money(line.subtotal)}</strong>
            </span>
            {line.notes && <span className="block mt-1">{line.notes}</span>}
            <span className="muted block mt-1">{money(line.price)} each · {line.requests}</span>
          </span>
        </label>)}
      </div>
      <div className="receipt checkout">
        {error && !dialog.current?.open && <p role="alert" className="mb-2">{error}</p>}
        <div className="row">
          <div className="purchase-total">In the bag <strong>{amount}</strong></div>
          <button className="btn" disabled={!picked} onClick={() => {setError(''); dialog.current?.showModal()}}>Finish Pabili Run <ArrowRight size={18}/></button>
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby="finish-title" onClose={() => setError('')}>
        <h2 id="finish-title">Finish this run?</h2>
        <div className="receipt-lines">
          <div className="row">{count(picked, 'item')} picked up <strong>{amount}</strong></div>
          {left > 0 && <p><b>{count(left, 'item')} unchecked.</b> Only checked items will count toward everyone’s bill.</p>}
          {lines.filter(line => !line.checked).map(line =>
            <p key={line.key} className="muted">{line.qty} × {line.item}{line.notes && ' · ' + line.notes} ({line.requests})</p>)}
        </div>
        <p>Once you finish, the receipt is final.</p>
        {error && <p role="alert" className="mt-2">{error}</p>}
        <div className="row mt-5 flex-wrap">
          <button className="link" onClick={() => dialog.current?.close()}>Keep shopping</button>
          <button className="btn small" onClick={() => setError(save({...list, completed: new Date().toISOString()}, ''))}>Confirm finish</button>
        </div>
      </dialog>
    </>}
  </section>
}

function CopyExpenses({list}: {list: Pabili}) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')
  const text = expenseText(list)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return <>
    <button className="btn w-full" onClick={copy}><ClipboardCopy size={20}/>Copy expense breakdown</button>
    <div role="status">
      {status === 'copied' && <p className="mt-4 text-center font-bold text-green">Copied! Ready for the group chat.</p>}
      {status === 'manual' && <label className="block mt-4">Automatic copying is unavailable. Select and copy the text below.
        <textarea className="manual" readOnly rows={7} value={text} onFocus={e => e.target.select()}/>
      </label>}
    </div>
  </>
}

export function Completed({list}: {list: Pabili}) {
  const lines = shoppingLines(list)
  const purchases = bought(list)
  const skipped = lines.filter(line => !line.checked)
  return <section className="wrap complete">
    <div className="text-center mb-9">
      <img className="celebrate" src="/pasabay.webp" alt="" width="125" height="125"/>
      <h1>Pabili accomplished!</h1>
      <p className="text-lg mt-2">Busog na ang barkada.</p>
    </div>
    <div className="final-grid">
      <article className="receipt">
        <h2>{list.name}</h2>
        <p className="mt-3">{list.people[0]}{list.store && ' · ' + list.store}</p>
        <p className="muted">Completed {times.format(new Date(list.completed!))}</p>
        <div className="receipt-lines">
          <h3>Final shopping list</h3>
          {lines.filter(line => line.checked).map(line =>
            <div className="row" key={line.key}>
              <span>{line.qty} × {line.item}<small>{line.notes}</small></span>
              <strong>{money(line.subtotal)}</strong>
            </div>)}
        </div>
        <div className="row font-bold text-lg flex-wrap">Final total <strong className="text-green text-xl">{money(total(purchases))}</strong></div>
        {skipped.length > 0 && <details className="mt-5 muted">
          <summary>{count(quantity(list.orders) - quantity(purchases),'item')} skipped</summary>
          {skipped.map(line => <p key={line.key}>{line.qty} × {line.item} {line.notes} · {line.requests}</p>)}
        </details>}
      </article>
      <article className="receipt bill">
        <h2>Who owes what</h2>
        <div className="receipt-lines">
          {breakdown(list).map(({person,items,amount}) =>
            <div key={person}>
              <div className="row font-bold"><span>{person}</span><strong>{money(amount)}</strong></div>
              {items.length ? items.map(o => <div key={o.id} className="muted row mt-1">
                <span>{o.qty} × {o.item}{o.notes && ' · ' + o.notes}</span><span>{money(o.qty * o.price)}</span>
              </div>) : <p className="muted">No items purchased</p>}
            </div>)}
        </div>
        <CopyExpenses list={list}/>
      </article>
    </div>
    <div className="text-center mt-7"><a className="link" href="#new">Start Another Pabili <ArrowRight size={19}/></a></div>
  </section>
}
