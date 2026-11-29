import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import EmptyState from '../components/common/EmptyState'
import ProjectCard from '../components/projects/ProjectCard'
import { PROJECTS } from '../data/projects'
import AiPanel from '../components/common/AiPanel'
import { useAppData } from '../hooks/useAppData'
import { recommendProjects } from '../services/api'

const ORDER = ['Beginner', 'Intermediate', 'Advanced']

export default function Projects() {
  const { profile, career, projects, setProject, ai, saveAI } = useAppData()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState(career ? 'Recommended' : 'All')
  const query = params.get('q') || ''
  const level = Math.max(0, ORDER.indexOf(profile?.experience))
  const distance = (p) => Math.abs(ORDER.indexOf(p.difficulty) - level)

  const generated = ai[`projects:${career?.id}`] || []
  // Keep AI projects the student has started, even after new suggestions replace them.
  const started = Object.values(projects).map((p) => p.details).filter(Boolean)
  const catalogue = [...new Map([...PROJECTS, ...generated, ...started].map((p) => [p.id, p])).values()]

  const list = catalogue.filter((p) => {
    if (query) return p.name.toLowerCase().includes(query.toLowerCase())
    if (filter === 'Recommended') return p.careers.includes(career?.id)
    if (filter === 'My projects') return projects[p.id]
    return true
  }).sort((a, b) => distance(a) - distance(b))

  return (
    <>
      <PageHeader title="Project Recommendations" description={career ? `Matched to ${career.title}, closest to your level first.` : 'Select a target career to get matched projects.'} />
      {career && (
        <div className="grid">
          <AiPanel key={career.id} title="AI project ideas" description="Get beginner to advanced projects suited to your profile." action="Recommend projects for me"
            run={async (id) => { saveAI(`projects:${career.id}`, (await recommendProjects(id, career.id)).projects); setFilter('Recommended'); setParams({}) }} />
        </div>
      )}
      <div className="badges">
        {['Recommended', 'All', 'My projects'].map((f) => (
          <button key={f} className={`chip ${!query && filter === f ? 'on' : ''}`} onClick={() => { setFilter(f); setParams({}) }}>{f}</button>
        ))}
        {query && <button className="chip on" onClick={() => setParams({})}>“{query}” ✕</button>}
      </div>
      <div className="grid three top">
        {list.map((p) => <ProjectCard key={p.id} project={p} status={projects[p.id]?.status} onStatus={(s) => setProject(p, s)} />)}
      </div>
      {!list.length && <EmptyState title="No projects here yet" message={filter === 'My projects' ? 'Start a project to track it here.' : 'Select a target career, or browse all projects.'} />}
    </>
  )
}
