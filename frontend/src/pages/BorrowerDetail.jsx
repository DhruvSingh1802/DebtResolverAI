import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Send, User, DollarSign, Calendar, AlertCircle, MessageSquare, Phone, Mail } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';

const BACKEND_URL = import.meta.env.VITE_REACT_APP_BACKEND_URL || "http://localhost:8000";
const API = `${BACKEND_URL}/api`;

const BorrowerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [borrower, setBorrower] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [repaymentPlans, setRepaymentPlans] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [tabValue, setTabValue] = useState('chat');
  const messagesEndRef = useRef(null);

  // Fetch functions
  const fetchBorrowerDetails = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/borrowers/${id}`);
      console.log('Borrower details:', response.data);
      setBorrower(response.data);
      setError(null);
    } catch (error) {
      console.error('Error fetching borrower:', error);
      setError('Failed to load borrower details');
      toast.error('Failed to load borrower details');
    }
  }, [id]);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/borrowers/${id}/conversations`);
      setConversations(response.data.conversations || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setConversations([]);
    }
  }, [id]);

  const fetchRepaymentPlans = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/borrowers/${id}/plans`);
      setRepaymentPlans(response.data.plans || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      setRepaymentPlans([]);
    }
  }, [id]);

  useEffect(() => {
    fetchBorrowerDetails();
    fetchConversations();
    fetchRepaymentPlans();
  }, [fetchBorrowerDetails, fetchConversations, fetchRepaymentPlans]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || sendingMessage) return;

    const userMessage = message;
    setSendingMessage(true);
    
    try {
      // Add user message immediately
      setConversations(prev => [...prev, {
        role: 'user',
        content: userMessage,
        timestamp: new Date().toISOString(),
      }]);
      
      setMessage('');

      // Send to AI
      const response = await axios.post(`${API}/borrowers/${id}/chat`, {
        message: userMessage,
        borrower_id: id,
      });

      // Add AI response
      setConversations(prev => [...prev, {
        role: 'assistant',
        content: response.data.message || response.data.content || 'No response from AI',
        timestamp: new Date().toISOString(),
      }]);
      
      toast.success('Message sent!');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(error.response?.data?.message || 'Failed to send message');
      // Remove user message on error
      setConversations(prev => prev.slice(0, -1));
    } finally {
      setSendingMessage(false);
    }
  };

  const getRiskBadge = (riskLevel) => {
    const colors = {
      high: 'bg-rose-500/10 text-rose-500 border-rose-500/20 hover:bg-rose-500/20',
      medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20',
      low: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20',
    };
    return colors[riskLevel?.toLowerCase()] || colors.low;
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <p className="text-muted-foreground">Loading borrower details...</p>
        </div>
      </div>
    );
  }

  if (error || !borrower) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <p className="text-destructive mb-4">{error || 'Borrower not found'}</p>
            <div className="flex gap-2 justify-center">
              <Button onClick={fetchBorrowerDetails} variant="outline">
                Retry
              </Button>
              <Button onClick={() => navigate('/borrowers')}>
                Back to Borrowers
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background" data-testid="borrower-detail-page">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 lg:p-10">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate('/borrowers')}
              className="mb-6 hover:bg-accent"
              data-testid="back-button"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Borrowers
            </Button>
            
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1">
                <h1 className="font-heading font-bold text-4xl tracking-tight mb-3" data-testid="borrower-name">
                  {borrower.name}
                </h1>
                <div className="flex items-center gap-4">
                  <Badge className={getRiskBadge(borrower.risk_level)} data-testid="risk-badge">
                    {borrower.risk_level?.toUpperCase() || 'N/A'} RISK
                  </Badge>
                  {borrower.risk_score && (
                    <div className="text-sm text-muted-foreground">
                      Risk Score: {borrower.risk_score.toFixed(0)}/100
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                {borrower.phone && (
                  <Button variant="outline" size="sm">
                    <Phone className="h-4 w-4 mr-1" />
                    Call
                  </Button>
                )}
                {borrower.email && (
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4 mr-1" />
                    Email
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border bg-card shadow-sm" data-testid="outstanding-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Outstanding Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold font-heading" data-testid="outstanding-amount">
                  ${borrower.outstanding_balance?.toLocaleString() || '0'}
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card shadow-sm" data-testid="overdue-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Days Overdue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold font-heading text-rose-500" data-testid="days-overdue">
                  {borrower.days_overdue || 0}
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card shadow-sm" data-testid="salary-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Monthly Salary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold font-heading" data-testid="monthly-salary">
                  ${borrower.monthly_salary?.toLocaleString() || '0'}
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card shadow-sm" data-testid="delays-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Previous Delays
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold font-heading" data-testid="previous-delays">
                  {borrower.previous_delays || 0}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={tabValue} onValueChange={setTabValue} className="w-full">
            <TabsList className="grid w-full grid-cols-3" data-testid="tabs-list">
              <TabsTrigger value="chat" data-testid="chat-tab">
                <MessageSquare className="h-4 w-4 mr-2" />
                AI Chat
              </TabsTrigger>
              <TabsTrigger value="profile" data-testid="profile-tab">
                Profile
              </TabsTrigger>
              <TabsTrigger value="plans" data-testid="plans-tab">
                Repayment Plans
              </TabsTrigger>
            </TabsList>

            {/* Chat Tab */}
            <TabsContent value="chat" className="mt-6">
              <Card className="border bg-card shadow-sm h-[600px] flex flex-col" data-testid="chat-card">
                <CardHeader>
                  <CardTitle className="font-heading">AI Conversation</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col overflow-hidden">
                  <ScrollArea className="flex-1 pr-4" data-testid="messages-container">
                    {conversations.length === 0 ? (
                      <div className="flex items-center justify-center h-full py-8">
                        <div className="text-center">
                          <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">Start a conversation with AI agent</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 pb-4">
                        {conversations.map((conv, idx) => (
                          <div
                            key={idx}
                            className={`flex ${conv.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            data-testid={`message-${idx}`}
                          >
                            <div
                              className={`max-w-[75%] p-4 rounded-2xl shadow-sm ${
                                conv.role === 'user'
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted border'
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap">{conv.content}</p>
                              <p className="text-xs mt-2 opacity-70">
                                {new Date(conv.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </ScrollArea>

                  <form onSubmit={handleSendMessage} className="mt-4 p-4 border-t flex gap-2">
                    <Input
                      placeholder="Type your message to AI agent..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      disabled={sendingMessage}
                      data-testid="message-input"
                    />
                    <Button 
                      type="submit" 
                      disabled={sendingMessage || !message.trim()} 
                      data-testid="send-button"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Profile Tab */}
            <TabsContent value="profile" className="mt-6" data-testid="profile-card">
              <Card className="border bg-card shadow-sm">
                <CardHeader>
                  <CardTitle className="font-heading">Borrower Profile</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      Email
                    </p>
                    <p className="font-medium break-all" data-testid="profile-email">{borrower.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone
                    </p>
                    <p className="font-medium" data-testid="profile-phone">{borrower.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Loan Amount
                    </p>
                    <p className="font-mono font-semibold text-lg" data-testid="profile-loan-amount">
                      ${borrower.loan_amount?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Monthly Expenses
                    </p>
                    <p className="font-mono font-semibold text-lg" data-testid="profile-expenses">
                      ${borrower.monthly_expenses?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Loan Issue Date
                    </p>
                    <p className="font-medium" data-testid="profile-issue-date">
                      {borrower.loan_issue_date || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Due Date
                    </p>
                    <p className="font-medium" data-testid="profile-due-date">
                      {borrower.due_date || 'N/A'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Plans Tab */}
            <TabsContent value="plans" className="mt-6">
              {repaymentPlans.length === 0 ? (
                <Card className="border bg-card shadow-sm">
                  <CardContent className="p-12 text-center">
                    <p className="text-muted-foreground mb-4">No repayment plans available</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {repaymentPlans.map((plan, idx) => (
                    <Card key={idx} className="border bg-card shadow-sm" data-testid={`plan-card-${idx}`}>
                      <CardHeader>
                        <CardTitle className="font-heading text-xl">{plan.plan_type}</CardTitle>
                        <p className="text-sm text-muted-foreground">{plan.description}</p>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Monthly EMI</p>
                            <p className="font-bold font-mono text-2xl" data-testid={`plan-emi-${idx}`}>
                              ${plan.monthly_emi?.toLocaleString() || '0'}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Duration</p>
                            <p className="font-bold font-mono text-2xl" data-testid={`plan-duration-${idx}`}>
                              {plan.duration_months} months
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                            <p className="font-bold font-mono text-2xl" data-testid={`plan-total-${idx}`}>
                              ${plan.total_amount?.toLocaleString() || '0'}
                            </p>
                          </div>
                        </div>
                        {plan.interest_waiver > 0 && (
                          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                              ��� Interest Waiver: ${plan.interest_waiver.toLocaleString()}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default BorrowerDetail;
