import { useState } from 'react'
import { Menu, X, BarChart3, Users, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTheme } from './theme-provider'
import './Sidebar.css'

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(true)
  const { isDark, toggleTheme } = useTheme()

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <h1 className="logo">DebtResolve AI</h1>
        <button className="toggle-btn" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        <Link to="/dashboard" className="nav-item">
          <BarChart3 size={20} />
          {isOpen && <span>Dashboard</span>}
        </Link>
        <Link to="/borrowers" className="nav-item">
          <Users size={20} />
          {isOpen && <span>Borrowers</span>}
        </Link>
      </nav>

      <div className="sidebar-footer">
        <button className="theme-toggle" onClick={toggleTheme}>
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
          {isOpen && <span>{isDark ? 'Light' : 'Dark'}</span>}
        </button>
      </div>
    </aside>
  )
}
