import BulletList from '../common/BulletList'
import SkillBadge from '../common/SkillBadge'
import { getCareer } from '../../data/careers'

export default function ProjectCard({ project, status, onStatus }) {
  return (
    <article className="card career">
      <div className="card-head">
        <span className="tag">{project.difficulty}</span>
        {status && <span className="tag tag-accent">{status === 'done' ? 'Completed' : 'In progress'}</span>}
      </div>
      <h2>{project.name}</h2>
      <p className="muted">{project.description}</p>
      <div className="badges">{project.skills.map((s) => <SkillBadge key={s} name={s} />)}</div>
      <BulletList title="Technology stack" items={project.techStack} />
      <BulletList title="Main features" items={project.features} />
      <BulletList title="You will learn" items={project.outcomes} />
      <small className="muted">For: {project.careers.map((id) => getCareer(id).title).join(', ')}</small>
      <div className="actions push">
        {!status && <button className="btn btn-primary" onClick={() => onStatus('active')}>Start project</button>}
        {status === 'active' && <button className="btn btn-primary" onClick={() => onStatus('done')}>Mark completed</button>}
        {status === 'done' && <button className="btn" onClick={() => onStatus('active')}>Reopen</button>}
        {status && <button className="btn" onClick={() => onStatus(null)}>Remove</button>}
      </div>
    </article>
  )
}
