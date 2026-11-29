import { Suspense, lazy, useEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import LoadingState from './components/common/LoadingState'
import EmptyState from './components/common/EmptyState'
import ErrorBoundary from './components/common/ErrorBoundary'
import { NAV_ITEMS } from './components/layout/navigation'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Onboarding = lazy(() => import('./pages/Onboarding'))
const CareerExplorer = lazy(() => import('./pages/CareerExplorer'))
const SkillAssessment = lazy(() => import('./pages/SkillAssessment'))
const SkillGap = lazy(() => import('./pages/SkillGap'))
const Roadmap = lazy(() => import('./pages/Roadmap'))
const SkillPlay = lazy(() => import('./pages/SkillPlay'))
const Projects = lazy(() => import('./pages/Projects'))
const Progress = lazy(() => import('./pages/Progress'))
const InterviewPrep = lazy(() => import('./pages/InterviewPrep'))
const Settings = lazy(() => import('./pages/Settings'))

const ROUTES = [
  ['/', Dashboard], ['/onboarding', Onboarding], ['/careers', CareerExplorer], ['/assessment', SkillAssessment],
  ['/skill-gap', SkillGap], ['/roadmap', Roadmap], ['/skillplay', SkillPlay], ['/projects', Projects], ['/progress', Progress],
  ['/interview', InterviewPrep], ['/settings', Settings],
]

export default function App() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const page = pathname === '/onboarding' ? 'Student Profile' : NAV_ITEMS.find((n) => n.to === pathname)?.label
    document.title = `${page || 'Not found'} · Futoryx`
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="content">
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<LoadingState />}>
              <Routes>
                {ROUTES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
                <Route path="*" element={<EmptyState title="Page not found" message="That address does not exist."><Link className="btn btn-primary" to="/">Go to dashboard</Link></EmptyState>} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
