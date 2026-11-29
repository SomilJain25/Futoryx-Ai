import { ChartNoAxesColumn, ClipboardCheck, Compass, FolderKanban, LayoutDashboard, ListMusic, MessagesSquare, Route, Settings, Target } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/careers', label: 'Career Explorer', icon: Compass },
  { to: '/assessment', label: 'Skill Assessment', icon: ClipboardCheck },
  { to: '/skill-gap', label: 'Skill Gap Analysis', icon: Target },
  { to: '/roadmap', label: 'Learning Roadmap', icon: Route },
  { to: '/skillplay', label: 'SkillPlay', icon: ListMusic },
  { to: '/projects', label: 'Project Recommendations', icon: FolderKanban },
  { to: '/progress', label: 'Progress Tracker', icon: ChartNoAxesColumn },
  { to: '/interview', label: 'Interview Preparation', icon: MessagesSquare },
  { to: '/settings', label: 'Settings', icon: Settings },
]
