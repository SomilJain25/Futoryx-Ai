import { useState } from 'react'
import { PlayCircle } from 'lucide-react'
import { useAppData } from '../../hooks/useAppData'
import { useBackend } from '../../hooks/useBackend'
import { findVideos } from '../../services/api'

const compact = new Intl.NumberFormat('en', { notation: 'compact' })
const length = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.round(s / 60)} min`)

export default function VideoPicks({ lessonId }) {
  const { targetCareer } = useAppData()
  const { run, loading, error } = useBackend()
  const [language, setLanguage] = useState('en')
  const [videos, setVideos] = useState(null)

  const load = () => run(async (id) => setVideos((await findVideos(id, targetCareer, lessonId, language)).videos))

  return (
    <div className="videos">
      <div className="actions">
        <select aria-label="Video language" value={language} onChange={(e) => { setLanguage(e.target.value); setVideos(null) }}>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
        </select>
        <button className="btn" onClick={load} disabled={loading}><PlayCircle size={15} />{loading ? 'Finding videos…' : 'Show top video picks'}</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {videos && !videos.length && <p className="muted">No suitable videos found. Try the search link below.</p>}
      {videos?.map((v, i) => (
        <a key={v.id} className="video" href={v.url} target="_blank" rel="noopener noreferrer">
          {v.thumbnail && <img src={v.thumbnail} alt="" loading="lazy" />}
          <span>
            {i === 0 && <span className="eyebrow">Start with this one</span>}
            <strong>{v.title}</strong>
            <small className="muted">{v.channel} · {length(v.seconds)} · {compact.format(v.views)} views{v.likes !== null && ` · ${compact.format(v.likes)} likes`}</small>
            {v.fitsLesson && <small className="good">Fits within this lesson's time</small>}
          </span>
        </a>
      ))}
      {videos?.length > 0 && <small className="muted">From YouTube, ordered by search relevance, views, likes and length. The content itself has not been reviewed.</small>}
    </div>
  )
}
