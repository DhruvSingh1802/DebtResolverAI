import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, TrendingUp, AlertCircle, DollarSign, ArrowRight } from 'lucide-react';
import Sidebar from '@/components/Sidebar';

const BACKEND_URL = import.meta.env.VITE_REACT_APP_BACKEND_URL || "http://localhost:8000";
const API = `${BACKEND_URL}/api`;


const COLORS = ['#ef4444', '#f59e0b', '#10b981'];

const Dashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setError(null);
      const response = await axios.get(`${API}/analytics`);
      console.log('Analytics response:', response.data);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <p className="text-destructive mb-4">{error || 'No analytics data available'}</p>
            <Button onClick={fetchAnalytics} variant="outline">
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const riskData = [
    { name: 'High Risk', value: analytics.high_risk_count || 0, color: '#ef4444' },
    { name: 'Medium Risk', value: analytics.medium_risk_count || 0, color: '#f59e0b' },
    { name: 'Low Risk', value: analytics.low_risk_count || 0, color: '#10b981' },
  ];

  return (
    <div className="flex h-screen bg-background" data-testid="dashboard">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 lg:p-10">
          <div className="mb-8">
            <h1 className="font-heading font-bold text-4xl tracking-tight mb-2" data-testid="dashboard-title">
              Recovery Dashboard
            </h1>
            <p className="text-muted-foreground">AI-powered debt collection insights and metrics</p>
          </div>

          {/* Stats Cards - FIXED to match your API */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border bg-card shadow-sm" data-testid="total-borrowers-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Borrowers</CardTitle>
                <Users className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-heading" data-testid="total-borrowers-count">
                  {analytics.total_borrowers}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {analytics.active_cases} active cases
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card shadow-sm" data-testid="outstanding-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Outstanding</CardTitle>
                <DollarSign className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-heading" data-testid="total-outstanding">
                  ${analytics.total_outstanding?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Avg: ${analytics.average_balance?.toLocaleString() || '0'}
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card shadow-sm" data-testid="high-risk-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">High Risk Cases</CardTitle>
                <AlertCircle className="h-4 w-4 text-rose-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-heading text-rose-500" data-testid="high-risk-count">
                  {analytics.high_risk_count}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Requires immediate attention
                </p>
              </CardContent>
            </Card>

            <Card className="border bg-card shadow-sm" data-testid="resolved-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Resolved Cases</CardTitle>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold font-heading text-emerald-500" data-testid="resolved-count">
                  {analytics.resolved_cases || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Successfully recovered
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card className="border bg-card shadow-sm" data-testid="risk-distribution-chart">
              <CardHeader>
                <CardTitle className="font-heading">Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={riskData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {riskData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border bg-card shadow-sm" data-testid="cases-overview-chart">
              <CardHeader>
                <CardTitle className="font-heading">Cases Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      { name: 'Active', value: analytics.active_cases || 0 },
                      { name: 'Resolved', value: analytics.resolved_cases || 0 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="name" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="border bg-card shadow-sm" data-testid="quick-actions-card">
            <CardHeader>
              <CardTitle className="font-heading">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4">
              <Button 
                onClick={() => navigate('/borrowers')} 
                className="flex items-center gap-2"
                data-testid="view-all-borrowers-btn"
              >
                View All Borrowers <ArrowRight className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/borrowers?filter=high_risk')}
                data-testid="high-risk-filter-btn"
              >
                Filter High Risk Cases
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
