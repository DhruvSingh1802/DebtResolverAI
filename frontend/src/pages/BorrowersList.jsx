import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Search, Eye } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.VITE_REACT_APP_BACKEND_URL || "http://localhost:8000";
const API = `${BACKEND_URL}/api`;

const BorrowersList = () => {
  const navigate = useNavigate();
  const [borrowers, setBorrowers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newBorrower, setNewBorrower] = useState({
    name: '',
    email: '',
    phone: '',
    loan_amount: '',
    outstanding_balance: '',
    monthly_salary: '',
    monthly_expenses: '',
    loan_issue_date: '',
    due_date: '',
    days_overdue: '',
    previous_delays: '',
  });

  useEffect(() => {
    fetchBorrowers();
  }, []);

  const fetchBorrowers = async () => {
    try {
      setError(null);
      const response = await axios.get(`${API}/borrowers`);
      console.log('Borrowers response:', response.data);
      setBorrowers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching borrowers:', error);
      setError('Failed to load borrowers');
      toast.error('Failed to load borrowers');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBorrower = async (e) => {
    e.preventDefault();
    try {
      const borrowerData = {
        ...newBorrower,
        loan_amount: parseFloat(newBorrower.loan_amount) || 0,
        outstanding_balance: parseFloat(newBorrower.outstanding_balance) || 0,
        monthly_salary: parseFloat(newBorrower.monthly_salary) || 0,
        monthly_expenses: parseFloat(newBorrower.monthly_expenses) || 0,
        days_overdue: parseInt(newBorrower.days_overdue) || 0,
        previous_delays: parseInt(newBorrower.previous_delays) || 0,
      };

      await axios.post(`${API}/borrowers`, borrowerData);
      toast.success('Borrower added successfully!');
      setShowAddDialog(false);
      fetchBorrowers();
      resetForm();
    } catch (error) {
      console.error('Error adding borrower:', error);
      toast.error(error.response?.data?.message || 'Failed to add borrower');
    }
  };

  const resetForm = () => {
    setNewBorrower({
      name: '',
      email: '',
      phone: '',
      loan_amount: '',
      outstanding_balance: '',
      monthly_salary: '',
      monthly_expenses: '',
      loan_issue_date: '',
      due_date: '',
      days_overdue: '',
      previous_delays: '',
    });
  };

  const getRiskBadge = (riskLevel) => {
    const colors = {
      high: 'bg-rose-500/10 text-rose-500 border-rose-500/20 hover:bg-rose-500/20',
      medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20',
      low: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20',
    };
    return colors[riskLevel?.toLowerCase()] || colors.low;
  };

  const filteredBorrowers = borrowers.filter(b => 
    b.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <p className="text-muted-foreground">Loading borrowers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background" data-testid="borrowers-list-page">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 lg:p-10">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="font-heading font-bold text-4xl tracking-tight mb-2" data-testid="borrowers-title">
                Borrowers
              </h1>
              <p className="text-muted-foreground">Manage and track all borrower accounts</p>
            </div>
            
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2" data-testid="add-borrower-btn">
                  <Plus className="h-4 w-4" />
                  Add Borrower
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="add-borrower-dialog">
                <DialogHeader>
                  <DialogTitle className="font-heading">Add New Borrower</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddBorrower} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={newBorrower.name}
                        onChange={(e) => setNewBorrower({...newBorrower, name: e.target.value})}
                        required
                        data-testid="input-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newBorrower.email}
                        onChange={(e) => setNewBorrower({...newBorrower, email: e.target.value})}
                        required
                        data-testid="input-email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={newBorrower.phone}
                        onChange={(e) => setNewBorrower({...newBorrower, phone: e.target.value})}
                        data-testid="input-phone"
                      />
                    </div>
                    <div>
                      <Label htmlFor="loan_amount">Loan Amount *</Label>
                      <Input
                        id="loan_amount"
                        type="number"
                        step="0.01"
                        value={newBorrower.loan_amount}
                        onChange={(e) => setNewBorrower({...newBorrower, loan_amount: e.target.value})}
                        required
                        data-testid="input-loan-amount"
                      />
                    </div>
                    <div>
                      <Label htmlFor="outstanding_balance">Outstanding Balance *</Label>
                      <Input
                        id="outstanding_balance"
                        type="number"
                        step="0.01"
                        value={newBorrower.outstanding_balance}
                        onChange={(e) => setNewBorrower({...newBorrower, outstanding_balance: e.target.value})}
                        required
                        data-testid="input-outstanding"
                      />
                    </div>
                    <div>
                      <Label htmlFor="monthly_salary">Monthly Salary</Label>
                      <Input
                        id="monthly_salary"
                        type="number"
                        step="0.01"
                        value={newBorrower.monthly_salary}
                        onChange={(e) => setNewBorrower({...newBorrower, monthly_salary: e.target.value})}
                        data-testid="input-salary"
                      />
                    </div>
                    <div>
                      <Label htmlFor="monthly_expenses">Monthly Expenses</Label>
                      <Input
                        id="monthly_expenses"
                        type="number"
                        step="0.01"
                        value={newBorrower.monthly_expenses}
                        onChange={(e) => setNewBorrower({...newBorrower, monthly_expenses: e.target.value})}
                        data-testid="input-expenses"
                      />
                    </div>
                    <div>
                      <Label htmlFor="days_overdue">Days Overdue</Label>
                      <Input
                        id="days_overdue"
                        type="number"
                        value={newBorrower.days_overdue}
                        onChange={(e) => setNewBorrower({...newBorrower, days_overdue: e.target.value})}
                        data-testid="input-overdue"
                      />
                    </div>
                    <div>
                      <Label htmlFor="previous_delays">Previous Delays</Label>
                      <Input
                        id="previous_delays"
                        type="number"
                        value={newBorrower.previous_delays}
                        onChange={(e) => setNewBorrower({...newBorrower, previous_delays: e.target.value})}
                        data-testid="input-previous-delays"
                      />
                    </div>
                    <div>
                      <Label htmlFor="loan_issue_date">Loan Issue Date</Label>
                      <Input
                        id="loan_issue_date"
                        type="date"
                        value={newBorrower.loan_issue_date}
                        onChange={(e) => setNewBorrower({...newBorrower, loan_issue_date: e.target.value})}
                        data-testid="input-issue-date"
                      />
                    </div>
                    <div>
                      <Label htmlFor="due_date">Due Date</Label>
                      <Input
                        id="due_date"
                        type="date"
                        value={newBorrower.due_date}
                        onChange={(e) => setNewBorrower({...newBorrower, due_date: e.target.value})}
                        data-testid="input-due-date"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button type="submit" className="flex-1" data-testid="submit-borrower-btn">
                      Add Borrower
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setShowAddDialog(false);
                        resetForm();
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search borrowers by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 max-w-md"
                data-testid="search-input"
              />
            </div>
          </div>

          {/* Error State */}
          {error && (
            <Card className="border bg-card shadow-sm mb-6">
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-destructive mb-4">{error}</p>
                  <Button onClick={fetchBorrowers} variant="outline">
                    Retry
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Borrowers List */}
          <div className="space-y-4">
            {filteredBorrowers.length === 0 ? (
              <Card className="border bg-card shadow-sm">
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground mb-4">No borrowers found</p>
                  <Button onClick={() => setShowAddDialog(true)}>
                    Add your first borrower
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredBorrowers.map((borrower) => (
                <Card 
                  key={borrower.id} 
                  className="border bg-card shadow-sm hover:border-primary/50 hover:shadow-md transition-all duration-200 cursor-pointer group" 
                  data-testid={`borrower-card-${borrower.id}`}
                  onClick={() => navigate(`/borrowers/${borrower.id}`)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                          <h3 className="font-heading font-semibold text-xl group-hover:text-primary transition-colors" data-testid={`borrower-name-${borrower.id}`}>
                            {borrower.name}
                          </h3>
                          <Badge className={getRiskBadge(borrower.risk_level)} data-testid={`risk-badge-${borrower.id}`}>
                            {borrower.risk_level?.toUpperCase() || 'N/A'}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
                          <div>
                            <p className="text-muted-foreground mb-1">Outstanding</p>
                            <p className="font-mono font-semibold text-2xl text-foreground" data-testid={`outstanding-${borrower.id}`}>
                              ${borrower.outstanding_balance?.toLocaleString() || '0'}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">Days Overdue</p>
                            <p className="font-mono font-semibold text-lg" data-testid={`overdue-${borrower.id}`}>
                              {borrower.days_overdue || 0}
                            </p>
                          </div>
                          <div className="md:col-span-2">
                            <p className="text-muted-foreground mb-1">Email</p>
                            <p className="font-medium text-foreground truncate" data-testid={`email-${borrower.id}`}>
                              {borrower.email}
                            </p>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                        data-testid={`view-borrower-${borrower.id}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BorrowersList;
