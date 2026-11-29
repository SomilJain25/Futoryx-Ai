import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { getCareer } from '../data/careers'
import { buildRoadmap } from '../utils/roadmap'
import { roadmapStats } from '../utils/progress'
import { fromServerRoadmap } from '../utils/scores'
import Notification from '../components/common/Notification'

const EMPTY = { profile: null, targetCareer: '', completed: {}, assessments: {}, projects: {}, studentId: '', ai: {}, aiRoadmaps: {} }
const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [data, setData] = useLocalStorage('futoryx:v1', EMPTY)
  const [toast, setToast] = useState(null)
  const notify = useCallback((message) => setToast({ message, id: Date.now() }), [])
  const dismiss = useCallback(() => setToast(null), [])

  const actions = useMemo(() => ({
    saveProfile: (profile) => setData((d) => ({ ...d, profile, targetCareer: profile.targetCareer, ai: {} })),
    setHours: (hours) => setData((d) => ({ ...d, profile: d.profile && { ...d.profile, hours } })),
    setStudentId: (studentId) => setData((d) => (d.studentId === studentId ? d : { ...d, studentId })),
    saveAI: (key, value) => setData((d) => ({ ...d, ai: { ...d.ai, [key]: value } })),
    saveAiRoadmap: (careerId, plan) => setData((d) => {
      const aiRoadmaps = { ...d.aiRoadmaps }
      if (plan) aiRoadmaps[careerId] = plan
      else delete aiRoadmaps[careerId]
      return { ...d, aiRoadmaps }
    }),
    selectCareer: (id) => setData((d) => ({
      ...d, targetCareer: id, profile: d.profile && { ...d.profile, targetCareer: id },
    })),
    toggleTask: (id) => setData((d) => {
      const completed = { ...d.completed }
      if (completed[id]) delete completed[id]
      else completed[id] = new Date().toISOString()
      return { ...d, completed }
    }),
    saveAssessment: (careerId, result) => setData((d) => ({
      ...d, assessments: { ...d.assessments, [careerId]: { ...result, takenAt: new Date().toISOString() } },
    })),
    setProject: (project, status) => setData((d) => {
      const { id } = project
      const projects = { ...d.projects }
      if (!status) delete projects[id]
      else projects[id] = { ...projects[id], details: project, status, updatedAt: new Date().toISOString() }
      return { ...d, projects }
    }),
    reset: () => setData(EMPTY),
  }), [setData])

  const career = getCareer(data.targetCareer)
  const serverPlan = data.aiRoadmaps[data.targetCareer]
  const roadmap = useMemo(
    () => (serverPlan ? fromServerRoadmap(serverPlan) : buildRoadmap(career, data.profile?.timeline, data.profile?.hours)),
    [serverPlan, career, data.profile?.timeline, data.profile?.hours],
  )
  const stats = useMemo(() => roadmapStats(roadmap, data.completed), [roadmap, data.completed])
  const value = { ...data, ...actions, data, career, roadmap, stats, notify }

  return (
    <AppContext.Provider value={value}>
      {children}
      <Notification toast={toast} onClose={dismiss} />
    </AppContext.Provider>
  )
}

export const useAppData = () => useContext(AppContext)
