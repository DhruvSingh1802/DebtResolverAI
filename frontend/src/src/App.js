import React, { useState } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/components/theme-provider';
import Dashboard from '@/pages/Dashboard';
import BorrowersList from '@/pages/BorrowersList';
import BorrowerDetail from '@/pages/BorrowerDetail';
import { Toaster } from '@/components/ui/sonner';


function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="debt-agent-theme">
      <div className="App min-h-screen bg-background">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/borrowers" element={<BorrowersList />} />
            <Route path="/borrowers/:id" element={<BorrowerDetail />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </div>
    </ThemeProvider>
  );
}


export default App;
