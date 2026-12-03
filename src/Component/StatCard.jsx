

export default function StatCard({icon:Icon,label,value,suffix='',note,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={17}/></div><span className="stat-label">{label}</span><div className="stat-number">{value}<small>{suffix}</small></div><span className="stat-note">{note}</span></div> }
