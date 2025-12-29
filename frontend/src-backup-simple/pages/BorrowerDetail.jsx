import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowLeft, Send } from 'lucide-react'
import './BorrowerDetail.css'

const API = 'http://localhost:8000/api'

export default function BorrowerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [borrower, setBorrower] = useState(null)
  const [conversations, setConversations] = useState([])
  const [plans, setPlans] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('chat')

  useEffect(() => {
    fetchData()
  }, [id])

  const fetchData = async () => {
    try {
      const [bRes, cRes, pRes] = await Promise.all([
        axios.get(`${API}/borrowers/${id}`),
        axios.get(`${API}/borrowers/${id}/conversations`),
        axios.get(`${API}/borrowers/${id}/plans`)
      ])
      setBorrower(bRes.data)
      setConversations(cRes.data)
      setPlans(pRes.data)
    } catch (err) {
      console.error('Error fetching data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!message.trim()) return

    try {
      const res = await axios.post(`${API}/borrowers/${id}/chat`, {
        message: message,
        borrower_id: id
      })
      setConversations([res.data, ...conversations])
      setMessage('')
    } catch (err) {
      alert('Error sending message: ' + err.message)
    }
  }

  const handleAcceptPlan = async (plan) => {
    try {
      await axios.post(`${API}/borrowers/${id}/plans`, plan)
      alert(`Plan '${plan.plan_type}' accepted!`)
    } catch (err) {
      alert('Error accepting plan: ' + err.message)
    }
  }

  if (loading) return <div className="loading">Loading borrower details...</div>
  if (!borrower) return <div className="error">Borrower not found</div>

  return (
    <div className="borrower-detail">
      <button className="back-btn" onClick={() => navigate('/borrowers')}>
        <ArrowLeft size={20} /> Back
      </button>

      <div className="detail-header">
        <h1>{borrower.name}</h1>
        <span className={`risk-badge risk-${borrower.risk_level.toLowerCase()}`}>
          {borrower.risk_level} RISK (Score: {borrower.risk_score})
        </span>
      </div>

      <div className="info-grid">
        <div className="info-card">
          <label>Email</label>
          <p>{borrower.email}</p>
        </div>
        <div className="info-card">
          <label>Phone</label>
          <p>{borrower.phone}</p>
        </div>
        <div className="info-card">
          <label>Loan Amount</label>
          <p>${borrower.loan_amount.toFixed(2)}</p>
        </div>
        <div className="info-card">
          <label>Outstanding Balance</label>
          <p>${borrower.outstanding_balance.toFixed(2)}</p>
        </div>
        <div className="info-card">
          <label>Monthly Salary</label>
          <p>${borrower.monthly_salary.toFixed(2)}</p>
        </div>
        <div className="info-card">
          <label>Days Overdue</label>
          <p>{borrower.days_overdue}</p>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>
          Chat
        </button>
        <button className={`tab ${activeTab === 'plans' ? 'active' : ''}`} onClick={() => setActiveTab('plans')}>
          Repayment Plans
        </button>
      </div>

      {activeTab === 'chat' && (
        <div className="chat-section">
          <div className="chat-messages">
            {conversations.length === 0 ? (
              <p className="empty-chat">No messages yet. Start a conversation!</p>
            ) : (
              conversations.map((conv, idx) => (
                <div key={idx}>
                  <div className="message user-message">
                    <p>{conv.user_message}</p>
                  </div>
                  <div className="message ai-message">
                    <p>{conv.ai_response}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <form className="chat-input" onSubmit={handleSendMessage}>
            <input
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit">
              <Send size={20} />
            </button>
          </form>
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="plans-section">
          {plans.length === 0 ? (
            <p className="empty">No plans available</p>
          ) : (
            <div className="plans-grid">
              {plans.map((plan, idx) => (
                <div key={idx} className="plan-card">
                  <h3>{plan.plan_type.toUpperCase()}</h3>
                  <p>{plan.description}</p>
                  <div className="plan-details">
                    <div>
                      <label>Duration</label>
                      <p>{plan.duration_months} months</p>
                    </div>
                    <div>
                      <label>Monthly EMI</label>
                      <p>${plan.monthly_emi.toFixed(2)}</p>
                    </div>
                    <div>
                      <label>Total Amount</label>
                      <p>${plan.total_amount.toFixed(2)}</p>
                    </div>
                    <div>
                      <label>Waiver</label>
                      <p>${plan.waiver_amount.toFixed(2)}</p>
                    </div>
                  </div>
                  <button className="btn btn-primary" onClick={() => handleAcceptPlan(plan)}>
                    Accept Plan
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
