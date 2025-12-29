import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import { ThemeProvider } from './components/theme-provider'
import Dashboard from './pages/Dashboard'
import BorrowersList from './pages/BorrowersList'
import BorrowerDetail from './pages/BorrowerDetail'
import './App.css'

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="app">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/borrowers" element={<BorrowersList />} />
              <Route path="/borrowers/:id" element={<BorrowerDetail />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
