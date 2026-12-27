import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronDown, Clock, ListChecks, Pencil, Plus, Store, Trash2, UserPlus, X } from 'lucide-react'
import { changeOrder, count, money, newId, parsePrice, quantity, times, total, type Order, type Pabili } from './pabili'

type Props = {
  list: Pabili
  save: (list: Pabili, message: string) => string
}
type Action = { kind: 'person' } | { kind: 'order', person: string, order?: Order } | { kind: 'delete', order: Order }

function Editor({ list, save, action, close }: Props & { action: Action, close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState('')
  const existing = action.kind === 'order' ? action.order : undefined
  const [price, setPrice] = useState(existing ? (existing.price / 100).toFixed(2) : '')
  const [qty, setQty] = useState(String(existing?.qty ?? 1))
  const cents = parsePrice(price)
  const title = action.kind === 'person' ? 'Add participant' : action.kind === 'delete' ? 'Delete this order?' :
    existing ? 'Edit order' : 'Add your cravings!'
  useEffect(() => {
    dialog.current?.showModal()
    dialog.current?.querySelector('input')?.focus()
  }, [])

  function submit(data: FormData) {
    if (action.kind === 'delete') {
      return save(changeOrder(list, action.order.id), 'Order deleted.')
    }
    if (action.kind === 'person') {
      const name = String(data.get('name')).trim()
      if (!name) return 'Enter a participant name.'
      if (list.people.some(person => person.toLowerCase() === name.toLowerCase())) return 'That name is taken. Try a nickname.'
      return save({...list, people: [...list.people, name]}, 'Welcome, ' + name + '!')
    }
    const item = String(data.get('item')).trim()
    if (!item) return 'Enter an item name.'
    if (cents === null) return 'Enter a peso amount with up to 7 digits and 2 decimal places.'
    const order = {
      id: existing?.id ?? newId(), item, person: String(data.get('person')),
      qty: Number(qty), price: cents, notes: String(data.get('notes')).trim()
    }
    const updated = changeOrder(list, order.id, order)
    const reset = (updated.checked?.length ?? 0) < (list.checked?.length ?? 0)
    return save(updated, reset ? 'Saved! Recheck the changed items in your shopping list.' :
      existing ? 'Order updated!' : 'Pasabay secured!')
  }

  return <dialog ref={dialog} aria-labelledby="editor-title" onClose={close}>
    <form className="fields" onSubmit={event => {
      event.preventDefault()
      const message = submit(new FormData(event.currentTarget))
      if (message) setError(message)
      else dialog.current?.close()
    }}>
      <div className="row">
        <h2 id="editor-title">{title}</h2>
        <button className="icon" type="button" aria-label="Close" onClick={() => dialog.current?.close()}><X/></button>
      </div>
      {action.kind === 'person' && <label>Participant name<input name="name" placeholder="Bea" required maxLength={40}/></label>}
      {action.kind === 'delete' && <p>Remove {action.order.qty} × <b>{action.order.item}</b> for {action.order.person}? This can’t be undone.</p>}
      {action.kind === 'order' && <>
        <label>For whom?
          <select name="person" defaultValue={action.person}>
            {list.people.map(person => <option key={person}>{person}</option>)}
          </select>
        </label>
        <label>Item name<input name="item" required defaultValue={existing?.item} maxLength={80} placeholder="Pancit Canton"/></label>
        <div className="grid grid-cols-2 gap-4">
          <label>Quantity<input type="number" inputMode="numeric" min="1" max="9999" required value={qty} onChange={e => setQty(e.target.value)}/></label>
          <label>Unit price (₱)<input inputMode="decimal" placeholder="0.00" required value={price} onChange={e => setPrice(e.target.value)}/></label>
        </div>
        <label>Notes <span>(optional)</span><input name="notes" maxLength={200} defaultValue={existing?.notes} placeholder="Extra hot, please!"/></label>
        <div className="row">Subtotal <strong>{cents !== null && Number.isInteger(+qty) && +qty > 0 && +qty <= 9999 ? money(cents * +qty) : '—'}</strong></div>
      </>}
      {error && <p role="alert">{error}</p>}
      {action.kind === 'delete' ?
        <div className="row">
          <button className="link" type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="btn danger">Delete order</button>
        </div> :
        <button className="btn">{action.kind === 'person' ? 'Add participant' : existing ? 'Save changes' : 'Add order'}</button>}
    </form>
  </dialog>
}

const dates = new Intl.DateTimeFormat('en-PH', {dateStyle:'medium'})

export function Active({list, save}: Props) {
  const [action, setAction] = useState<Action | null>(null)
  const [preview, setPreview] = useState(false)
  const {people, orders} = list
  const deadline = list.deadline ? times.format(new Date(list.deadline)) : 'No deadline'
  const add = (person: string) => setAction({kind:'order', person})

  return <section className="wrap active">
    <div className="row flex-wrap">
      <h1>{list.name}</h1>
      {orders.length > 0 && <a className="btn mango" href={'#shop/' + list.id}>
        <ListChecks size={22}/>{list.checked?.length ? 'Resume shopping' : 'Start shopping'}
      </a>}
    </div>
    <div className="meta flex flex-wrap gap-x-6 gap-y-2 mt-4">
      <span>Organized by {people[0]}</span>
      {list.store && <span><Store/>{list.store}</span>}
      <span><CalendarDays/>Created {dates.format(new Date(list.created))}</span>
      {list.deadline && <span><Clock/>{deadline}</span>}
    </div>
    <div className="board grid items-start gap-7">
      <aside className="receipt">
        <h2>Pabili summary</h2>
        <p className="mt-3">{count(people.length,'participant')} · {count(quantity(orders),'item')}</p>
        <p className="muted mt-1">{list.deadline && 'Due '}{deadline}</p>
        {orders.length > 0 && <>
        <button className="link preview-toggle" aria-expanded={preview} aria-controls="preview" onClick={() => setPreview(!preview)}>
          Shopping preview <ChevronDown size={18}/>
        </button>
        <div className="receipt-lines" id="preview">
          <h3>Shopping preview</h3>
          {orders.map(o => <div className="row" key={o.id}>
            <span>{o.qty} × {o.item}<small>{o.person}</small></span><strong>{money(o.qty * o.price)}</strong>
          </div>)}
        </div></>}
        <div className="row my-5 font-bold flex-wrap">Estimated total <strong className="text-green text-xl">{money(total(orders))}</strong></div>
        <button className="btn w-full" onClick={() => add(people[0])}><Plus size={20}/> Add Your Cravings!</button>
      </aside>
      <div className="grid gap-4 min-w-0">
        <div className="row flex-wrap">
          <h2>Orders</h2>
          <button className="link" onClick={() => setAction({kind:'person'})}><UserPlus size={19}/> Add participant</button>
        </div>
        {people.map(person => {
          const items = orders.filter(o => o.person === person)
          return <article key={person} className="receipt person">
            <div className="row">
              <h3 className="flex items-center gap-3 min-w-0"><span className="avatar">{person[0].toUpperCase()}</span>{person}</h3>
              <strong>{money(total(items))}</strong>
            </div>
            {items.length === 0 && <p className="muted mt-5">Wala pang cravings dito.</p>}
            {items.map(order => <div className="order" key={order.id}>
              <div>
                <b>{order.item}</b>
                <p className="muted">{order.qty} × {money(order.price)}</p>
                {order.notes && <p className="text-sm mt-1">{order.notes}</p>}
              </div>
              <strong className="font-mono">{money(order.qty * order.price)}</strong>
              <div className="flex">
                <button className="icon" aria-label={'Edit ' + order.item} onClick={() => setAction({kind:'order',person,order})}><Pencil/></button>
                <button className="icon text-red-800" aria-label={'Delete ' + order.item} onClick={() => setAction({kind:'delete',order})}><Trash2/></button>
              </div>
            </div>)}
            <button className="link mt-3" onClick={() => add(person)}><Plus size={18}/> Add item</button>
          </article>
        })}
      </div>
    </div>
    {action && <Editor list={list} save={save} action={action} close={() => setAction(null)}/>}
  </section>
}
