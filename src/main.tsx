import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight, CheckCircle2, List, Store, Smartphone } from 'lucide-react'
import { Brand, Home, StartLink } from './Home'
import { Active } from './Active'
import { Completed, Shopping } from './Shopping'
import { bought, count, loadLists, money, newId, saveList, total, type Pabili } from './pabili'
import './styles.css'
import './organizer.css'
import './shopping.css'

function Create({ onSave }: {onSave: (list: Pabili) => string}) {
  const [error, setError] = useState('')
  return <section className="wrap create">
    <a href="#home" className="link mb-4"><ArrowLeft size={18}/> Home</a>
    <form className="receipt fields" onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const field = (key: string) => String(data.get(key)).trim()
      if (!field('name') || !field('organizer')) {
        setError('Enter a list name and your name to get started.')
        return
      }
      setError(onSave({
        id: newId(), created: new Date().toISOString(), name: field('name'),
        people: [field('organizer')], store: field('store'), deadline: field('deadline'), orders: []
      }))
    }}>
      <div className="row">
        <h1>Start a Pabili</h1>
        <div className="spot shop"/>
      </div>
      <label>Pabili list name<input name="name" placeholder="Midnight Cravings" required maxLength={80}/></label>
      <label>Organizer name<input name="organizer" placeholder="Juan" required maxLength={40}/></label>
      <label>Store name <span>(optional)</span><input name="store" placeholder="7-Eleven" maxLength={80}/></label>
      <label>Deadline <span>(optional)</span><input name="deadline" type="datetime-local"/></label>
      {error && <p role="alert">{error}</p>}
      <button className="btn">Create My Pabili <ArrowRight size={20}/></button>
      <p className="muted flex items-center justify-center gap-2"><Smartphone size={17}/>Saved only in this browser.</p>
    </form>
  </section>
}

function Saved({ lists }: {lists: Pabili[]}) {
  return <section className="wrap saved">
    <h1>My pabilis</h1>
    <p className="mt-3 mb-7">Lists saved in this browser.</p>
    {lists.length === 0 && <p>Wala pang pabili. Start one for your barkada!</p>}
    {lists.map(list => <a key={list.id} href={(list.checked?.length && !list.completed ? '#shop/' : '#list/') + list.id} className="receipt row mb-4">
      <div className="min-w-0">
        <p className="text-green text-sm mb-2 font-bold">{list.completed ? 'Completed' : list.checked?.length ? 'Shopping' : 'Taking orders'}</p>
        <h3>{list.name}</h3>
        <p className="muted mt-2">{list.people[0]} · {new Date(list.created).toLocaleDateString('en-PH')} · {count(list.people.length,'participant')}</p>
        <strong className="block mt-2">{money(total(list.completed ? bought(list) : list.orders))}</strong>
      </div>
      <ArrowRight className="shrink-0 text-green"/>
    </a>)}
  </section>
}

function App() {
  const [route, setRoute] = useState(location.hash)
  const [{lists, warning}, setData] = useState(loadLists)
  const [toast, setToast] = useState('')
  const shopping = route.startsWith('#shop/')
  const active = lists.find(list => route === (shopping ? '#shop/' : '#list/') + list.id)
  const home = !route || route === '#home' || route === '#how'

  useEffect(() => {
    const navigate = () => {
      setRoute(location.hash)
      setData(loadLists())
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    if (route === '#how') document.getElementById('how')?.scrollIntoView()
    else window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  }, [route, active?.completed])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  function save(list: Pabili, message: string) {
    const error = saveList(list, active)
    if (error) return error
    setData(loadLists())
    setToast(message)
    return ''
  }

  return <>
    <header id="home">
      <div className="awning"/>
      <nav className="wrap flex items-center justify-between gap-3">
        <Brand/>
        <div className="flex items-center gap-4 sm:gap-8">
          {home && <a href="#how" className="link max-md:hidden!">How It Works</a>}
          {lists.length > 0 && route !== '#lists' &&
            <a className="link" href="#lists" aria-label="My pabilis"><List size={21}/><span className="max-sm:hidden">My pabilis</span></a>}
          {route !== '#new' && <StartLink compact/>}
        </div>
      </nav>
    </header>
    <main tabIndex={-1} className="outline-none!">
      {warning && <p role="alert" className="wrap py-3">{warning}</p>}
      {home ? <Home/> :
        route === '#new' ? <Create onSave={list => {
          const error = save(list, 'Ayos! May tindahan na tayo!')
          if (!error) location.hash = 'list/' + list.id
          return error
        }}/> :
        route === '#lists' ? <Saved lists={lists}/> :
        active?.completed ? <Completed key={active.id} list={active}/> :
        active && shopping ? <Shopping key={active.id} list={active} save={save}/> :
        active ? <Active key={active.id} list={active} save={save}/> :
        <section className="wrap saved">
          <Store size={50} className="mb-6 text-green"/>
          <h1>List unavailable</h1>
          <p className="my-5">Open this list in the browser where you created it.</p>
          <a className="link" href="#lists"><ArrowLeft size={18}/> My pabilis</a>
        </section>}
    </main>
    <div role="status">{toast && <div className="toast"><CheckCircle2 size={20}/>{toast}</div>}</div>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
