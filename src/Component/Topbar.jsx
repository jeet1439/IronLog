import { Menu } from 'lucide-react'

export default function Topbar({ activeView, firstName, onMenuToggle }) {
  return <header className="topbar"><button className="mobile-menu" onClick={onMenuToggle}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{activeView}</strong></div><div className="topbar-right"><span className="live-dot"/> <span>SYNCED</span><div className="top-avatar">{firstName[0]?.toUpperCase()}</div></div></header>
}
