import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import EmptyState from '../components/common/EmptyState'
import CareerCard from '../components/career/CareerCard'
import { CAREERS } from '../data/careers'
import { useAppData } from '../hooks/useAppData'

export default function CareerExplorer() {
  const { targetCareer, selectCareer, notify } = useAppData()
  const [params, setParams] = useSearchParams()
  const [category, setCategory] = useState('All')
  const [open, setOpen] = useState('')
  const query = params.get('q') || ''
  const categories = ['All', ...new Set(CAREERS.map((c) => c.category))]
  const list = CAREERS.filter((c) => (category === 'All' || c.category === category) && c.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <>
      <PageHeader title="Career Explorer" description="Compare technology paths and choose the one you want to work toward." />
      <div className="badges">
        {categories.map((c) => <button key={c} className={`chip ${category === c ? 'on' : ''}`} aria-pressed={category === c} onClick={() => { setCategory(c); setParams({}) }}>{c}</button>)}
        {query && <button className="chip on" onClick={() => setParams({})}>“{query}” ✕</button>}
      </div>
      <div className="grid three top">
        {list.map((c) => (
          <CareerCard key={c.id} career={c} selected={targetCareer === c.id} expanded={open === c.id}
            onExplore={() => setOpen(open === c.id ? '' : c.id)}
            onSelect={() => { selectCareer(c.id); notify(`${c.title} is now your target career.`) }} />
        ))}
      </div>
      {!list.length && <EmptyState title="No careers match" message="Clear the filter to see all careers." />}
    </>
  )
}
