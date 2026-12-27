import test from 'node:test'
import assert from 'node:assert/strict'
import { parsePrice, total, quantity, saveList, loadLists, shoppingLines, changeOrder,
  bought, breakdown, expenseText } from '../src/pabili.ts'

const order = { id:'o1', person:'Bea', item:'Juice', price:1010, qty:3, notes:'' }
const list = { id:'a', name:'Merienda', store:'', created:new Date().toISOString(),
  deadline:'', people:['Juan','Bea'], orders:[order] }

const extra = {...order, id:'o2', person:'Juan', item:'juice', qty:1}
const variant = {...order, id:'o3', notes:'Mango'}
const otherPrice = {...order, id:'o4', price:1200}
const run = {...list, people:[...list.people, 'Ana'], orders:[order, extra, variant, otherPrice]}
const keys = shoppingLines(run).map(line => line.key)
const done = {...run, checked:[keys[0]], completed:new Date().toISOString()}

test('group equivalent orders and preserve price and flavor differences', () => {
  const lines = shoppingLines(run)
  assert.equal(lines.length, 3)
  assert.equal(lines[0].qty, 4)
  assert.equal(lines[0].subtotal, 4040)
  assert.equal(lines[0].requests, 'Bea × 3 · Juan × 1')
  assert.equal(lines[1].notes, 'Mango')
  assert.equal(lines[2].price, 1200)
  assert.deepEqual(bought(run), [])
})

test('only the affected shopping lines are unchecked after order changes', () => {
  const checked = {...run, checked: keys}
  assert.deepEqual(changeOrder(checked, order.id, {...order}).checked, keys)
  assert.deepEqual(changeOrder(checked, 'o1').checked, keys.slice(1))
  assert.deepEqual(changeOrder(checked, 'o1', {...order, notes:'Mango'}).checked, [keys[2]])
  assert.deepEqual(changeOrder(checked, 'o1', {...order, qty:2}).checked, keys.slice(1))
  assert.deepEqual(changeOrder(checked, 'o5', {...extra, id:'o5'}).checked, keys.slice(1))
  assert.equal(bought(checked).length, 4)
})

test('partial runs charge each friend only for checked items, including zero shares', () => {
  const amounts = breakdown(done).map(person => person.amount)
  assert.deepEqual(amounts, [1010,3030,0])
  assert.equal(amounts.reduce((a,b) => a+b), total(bought(done)))
  const text = expenseText(done)
  assert.match(text, /Final total — ₱40\.40/)
  assert.match(text, /Ana — ₱0\.00/)
  assert.doesNotMatch(text, /Mango/)
})

test('peso input and per-unit totals stay in centavos', () => {
  assert.equal(parsePrice('10.1'), 1010)
  assert.equal(parsePrice('0.05'), 5)
  for (const input of ['', '-2', '0.001', '2e3', '  ']) assert.equal(parsePrice(input), null)
  const orders = [order, {...order, price:5, qty:2}]
  assert.equal(total(orders), 3040)
  assert.equal(quantity(orders), 5)
  assert.equal(total([]), 0)
})

test('edits and deletions persist separately even with a damaged list', () => {
  const data = new Map([['other', 'untouched'], ['pabili.v1.bad','{']])
  Object.defineProperty(globalThis,'localStorage',{configurable:true, value:{
    get length(){ return data.size },
    key: i => [...data.keys()][i],
    setItem: (id, value) => data.set(id,value),
    getItem: id => data.get(id)
  }})
  assert.equal(saveList(list), '')
  assert.equal(saveList({...list, id:'b'}), '')
  assert.equal(saveList({...list, orders:[{...order, qty:1}]}), '')
  const {lists, warning} = loadLists()
  assert.ok(warning)
  assert.equal(total(lists.find(l => l.id === 'a').orders), 1010)
  assert.equal(saveList({...list, orders:[]}), '')
  assert.equal(loadLists().lists.find(l => l.id === 'a').orders.length, 0)
  assert.deepEqual(loadLists().lists.find(l => l.id === 'b'), {...list, id:'b'})
  assert.ok(saveList({...list,people:['Juan']}))
  assert.ok(saveList({...done, checked:[]}))
  assert.ok(saveList({...done, checked:['missing']}))
  assert.ok(saveList({...done, completed:'invalid'}))
  assert.ok(saveList({...done, checked:[keys[0],keys[0]]}))
  assert.equal(saveList({...run, checked:keys}), '')
  const saved = loadLists().lists.find(l => l.id === 'a')
  assert.equal(shoppingLines(saved).every(line => line.checked), true)
  assert.equal(saveList(done, saved), '')
  assert.ok(saveList(run, saved))
  assert.deepEqual(loadLists().lists.find(l => l.id === 'a'), done)
  assert.equal(data.get('other'),'untouched')
  localStorage.setItem = () => {throw Error('full')}
  assert.ok(saveList(list))
})
