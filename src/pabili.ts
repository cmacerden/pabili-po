export type Order = {
  id: string
  person: string
  item: string
  qty: number
  price: number // centavos per unit
  notes: string
}

export type Pabili = {
  id: string
  name: string
  store: string
  deadline: string
  created: string
  people: string[] // organizer first
  orders: Order[]
  checked?: string[]
  completed?: string
}

// randomUUID is unavailable on some mobile browsers over local HTTP.
export const newId = () => crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('')

export function parsePrice(input: string) {
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(input)) return null
  const [pesos, cents = ''] = input.split('.')
  return Number(pesos) * 100 + Number(cents.padEnd(2, '0'))
}

const currency = new Intl.NumberFormat('en-PH', {style:'currency', currency:'PHP'})
export const money = (cents: number) => currency.format(cents / 100)
export const total = (orders: Order[]) => orders.reduce((sum, o) => sum + o.qty * o.price, 0)
export const quantity = (orders: Order[]) => orders.reduce((sum, o) => sum + o.qty, 0)
export const count = (n: number, word: string) => n + ' ' + word + (n === 1 ? '' : 's')

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ')
const lineKey = (o: Order) => JSON.stringify([normalize(o.item), o.price, normalize(o.notes)])

export function shoppingLines(list: Pabili) {
  const groups = new Map<string, Order[]>()
  for (const order of list.orders) {
    const key = lineKey(order)
    const group = groups.get(key)
    if (group) group.push(order)
    else groups.set(key, [order])
  }
  const checked = new Set(list.checked)
  return Array.from(groups, ([key, orders]) => ({
    key, checked: checked.has(key), item: orders[0].item, notes: orders[0].notes,
    price: orders[0].price, qty: quantity(orders), subtotal: total(orders),
    requests: orders.map(o => o.person + ' × ' + o.qty).join(' · ')
  }))
}

export function changeOrder(list: Pabili, id: string, next?: Order): Pabili {
  const old = list.orders.find(o => o.id === id)
  if (old && next && old.qty === next.qty && old.person === next.person &&
    old.item === next.item && old.notes === next.notes && old.price === next.price) return list
  const orders = !next ? list.orders.filter(o => o.id !== id) :
    old ? list.orders.map(o => o.id === id ? next : o) : [...list.orders, next]
  // A change can affect both the original group and the one it joins.
  const affected = [old && lineKey(old), next && lineKey(next)]
  const checked = list.checked?.filter(key => !affected.includes(key))
  return {...list, orders, checked}
}

export function bought(list: Pabili) {
  const keys = new Set(list.checked)
  return list.orders.filter(o => keys.has(lineKey(o)))
}

export function breakdown(list: Pabili) {
  const purchases = bought(list)
  return list.people.map(person => {
    const items = purchases.filter(o => o.person === person)
    return {person, items, amount: total(items)}
  })
}

export const times = new Intl.DateTimeFormat('en-PH', {dateStyle:'medium', timeStyle:'short'})

export function expenseText(list: Pabili) {
  return [
    list.name + (list.store ? ' · ' + list.store : ''),
    'Organized by ' + list.people[0],
    list.completed ? 'Completed ' + times.format(new Date(list.completed)) : '',
    '',
    ...breakdown(list).flatMap(({person, items, amount}) => [
      person + ' — ' + money(amount),
      ...items.map(o => '  ' + o.qty + ' × ' + o.item + (o.notes ? ' (' + o.notes + ')' : '') + ' — ' + money(o.qty * o.price))
    ]),
    '',
    'Final total — ' + money(total(bought(list)))
  ].join('\n')
}

const prefix = 'pabili.v1.'
const nonempty = (s: unknown) => typeof s === 'string' && s.trim().length > 0

function valid(list: Pabili) {
  return nonempty(list?.id) && nonempty(list.name) && typeof list.store === 'string'
    && typeof list.created === 'string' && Number.isFinite(Date.parse(list.created))
    && typeof list.deadline === 'string' && (!list.deadline || Number.isFinite(Date.parse(list.deadline)))
    && Array.isArray(list.people) && list.people.length > 0 && list.people.every(nonempty)
    && new Set(list.people.map(name => name.trim().toLowerCase())).size === list.people.length
    && Array.isArray(list.orders) && list.orders.every(o =>
      nonempty(o?.id) && list.people.includes(o.person) && nonempty(o.item) && typeof o.notes === 'string'
      && Number.isInteger(o.qty) && o.qty > 0 && o.qty <= 9999
      && Number.isInteger(o.price) && o.price >= 0 && o.price <= 999999999)
    && new Set(list.orders.map(o => o.id)).size === list.orders.length
    && Number.isSafeInteger(total(list.orders))
    && (list.checked === undefined || (Array.isArray(list.checked)
      && new Set(list.checked).size === list.checked.length
      && shoppingLines(list).filter(line => line.checked).length === list.checked.length))
    && (list.completed === undefined || (typeof list.completed === 'string'
      && Number.isFinite(Date.parse(list.completed)) && !!list.checked?.length))
}

export function loadLists() {
  const lists: Pabili[] = []
  let warning = ''
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith(prefix)) continue
      try {
        const list = JSON.parse(localStorage.getItem(key) ?? 'null')
        if (!valid(list) || prefix + list.id !== key) throw Error()
        lists.push(list)
      } catch {
        warning = 'Some saved lists could not be read. Their data is still in this browser.'
      }
    }
  } catch {
    warning = 'Browser storage is unavailable. Allow site data to open and save lists.'
  }
  lists.sort((a,b) => Date.parse(b.created) - Date.parse(a.created))
  return {lists, warning}
}

export function saveList(list: Pabili, previous?: Pabili) {
  if (!valid(list)) return 'Check the order details and total before saving.'
  try {
    if (previous && localStorage.getItem(prefix + list.id) !== JSON.stringify(previous)) {
      return 'This list changed in another tab. Refresh to load the latest version.'
    }
    localStorage.setItem(prefix + list.id, JSON.stringify(list))
    return ''
  } catch {
    return 'Could not save. Allow site data or free up browser storage and try again.'
  }
}
