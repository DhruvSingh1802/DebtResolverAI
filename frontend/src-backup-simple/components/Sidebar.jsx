import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, BarChart3, Users, Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";
import "./Sidebar.css";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(true);
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
      <div className="sidebar-header">
        <h1 className="logo">DebtResolve AI</h1>
        <button className="toggle-btn" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        <Link
          to="/dashboard"
          className={`nav-item ${isActive("/dashboard") || isActive("/") ? "active" : ""}`}
        >
          <BarChart3 size={18} />
          {isOpen && <span>Dashboard</span>}
        </Link>

        <Link
          to="/borrowers"
          className={`nav-item ${isActive("/borrowers") ? "active" : ""}`}
        >
          <Users size={18} />
          {isOpen && <span>Borrowers</span>}
        </Link>
      </nav>

      <div className="sidebar-footer">
        <button className="theme-toggle" onClick={toggleTheme}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          {isOpen && <span>{isDark ? "Light mode" : "Dark mode"}</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
