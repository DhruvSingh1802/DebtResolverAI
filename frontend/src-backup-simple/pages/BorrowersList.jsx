import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Plus, Search } from 'lucide-react'
import './BorrowersList.css'

const API = 'http://localhost:8000/api'
function BorrowersList() {
  const [borrowers, setBorrowers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    loan_amount: '',
    outstanding_balance: '',
    monthly_salary: '',
    monthly_expenses: '',
    loan_issue_date: '',
    due_date: '',
    days_overdue: 0,
    previous_delays: 0
  })

  useEffect(() => {
    fetchBorrowers()
  }, [])

  const fetchBorrowers = async () => {
    try {
      const res = await axios.get(`${API}/borrowers`)
      setBorrowers(res.data)
    } catch (err) {
      console.error('Error fetching borrowers:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.post(`${API}/borrowers`, formData)
      setBorrowers([...borrowers, res.data])
      setFormData({
        name: '',
        email: '',
        phone: '',
        loan_amount: '',
        outstanding_balance: '',
        monthly_salary: '',
        monthly_expenses: '',
        loan_issue_date: '',
        due_date: '',
        days_overdue: 0,
        previous_delays: 0
      })
      setShowForm(false)
    } catch (err) {
      alert('Error creating borrower: ' + err.response?.data?.detail || err.message)
    }
  }

  const filtered = borrowers.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="borrowers-list">
      <div className="header">
        <h1>Borrowers</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} /> Add Borrower
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h2>Create New Borrower</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <input type="text" placeholder="Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
              <input type="tel" placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
              <input type="number" placeholder="Loan Amount" value={formData.loan_amount} onChange={(e) => setFormData({...formData, loan_amount: parseFloat(e.target.value)})} required />
              <input type="number" placeholder="Outstanding Balance" value={formData.outstanding_balance} onChange={(e) => setFormData({...formData, outstanding_balance: parseFloat(e.target.value)})} required />
              <input type="number" placeholder="Monthly Salary" value={formData.monthly_salary} onChange={(e) => setFormData({...formData, monthly_salary: parseFloat(e.target.value)})} required />
              <input type="number" placeholder="Monthly Expenses" value={formData.monthly_expenses} onChange={(e) => setFormData({...formData, monthly_expenses: parseFloat(e.target.value)})} required />
              <input type="date" placeholder="Loan Issue Date" value={formData.loan_issue_date} onChange={(e) => setFormData({...formData, loan_issue_date: e.target.value})} required />
              <input type="date" placeholder="Due Date" value={formData.due_date} onChange={(e) => setFormData({...formData, due_date: e.target.value})} required />
              <input type="number" placeholder="Days Overdue" value={formData.days_overdue} onChange={(e) => setFormData({...formData, days_overdue: parseInt(e.target.value)})} />
              <input type="number" placeholder="Previous Delays" value={formData.previous_delays} onChange={(e) => setFormData({...formData, previous_delays: parseInt(e.target.value)})} />
            </div>
            <button type="submit" className="btn btn-primary">Create Borrower</button>
          </form>
        </div>
      )}

      <div className="search-box">
        <Search size={20} />
        <input type="text" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="loading">Loading borrowers...</div>
      ) : filtered.length === 0 ? (
        <div className="empty">No borrowers found</div>
      ) : (
        <div className="borrowers-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Outstanding</th>
                <th>Risk Level</th>
                <th>Days Overdue</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(borrower => (
                <tr key={borrower.id}>
                  <td>{borrower.name}</td>
                  <td>{borrower.email}</td>
                  <td>${borrower.outstanding_balance.toFixed(2)}</td>
                  <td><span className={`badge badge-${borrower.risk_level.toLowerCase()}`}>{borrower.risk_level}</span></td>
                  <td>{borrower.days_overdue}</td>
                  <td><Link to={`/borrowers/${borrower.id}`} className="link">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
export default BorrowersList;