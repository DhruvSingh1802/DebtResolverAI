import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Users, 
  Settings,
  HelpCircle,
  TrendingUp
} from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { 
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      path: '/dashboard',
      dataTestId: 'dashboard'
    },
    { 
      icon: Users, 
      label: 'Borrowers', 
      path: '/borrowers',
      dataTestId: 'borrowers'
    },
    // Future features
    // { icon: TrendingUp, label: 'Analytics', path: '/analytics', dataTestId: 'analytics' },
    // { icon: Settings, label: 'Settings', path: '/settings', dataTestId: 'settings' },
  ];

  return (
    <div className="w-64 border-r bg-card/50 backdrop-blur-sm h-screen flex flex-col" data-testid="sidebar">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="mb-4">
          <h2 className="font-heading font-bold text-2xl flex items-center gap-3 mb-2" data-testid="app-title">
            <div className="p-2 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl border">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            DebtResolve AI
          </h2>
          <p className="text-xs text-muted-foreground leading-tight">
            Autonomous Recovery Agent
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Button
              key={item.path}
              variant={isActive ? 'secondary' : 'ghost'}
              className={`
                w-full justify-start h-12 px-3 py-2
                ${isActive 
                  ? 'bg-primary/10 text-primary border-primary/20 shadow-sm' 
                  : 'hover:bg-accent hover:text-foreground border-transparent'
                }
                transition-all duration-200 group
              `}
              onClick={() => navigate(item.path)}
              data-testid={`nav-${item.dataTestId}`}
            >
              <Icon className="mr-3 h-4 w-4 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="font-medium">{item.label}</span>
            </Button>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-4 pt-0 border-t mt-auto">
        <div className="space-y-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-10 text-muted-foreground hover:text-foreground hover:bg-accent"
            data-testid="nav-settings"
          >
            <Settings className="mr-3 h-4 w-4" />
            Settings
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-10 text-muted-foreground hover:text-foreground hover:bg-accent"
            data-testid="nav-help"
          >
            <HelpCircle className="mr-3 h-4 w-4" />
            Help & Support
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

