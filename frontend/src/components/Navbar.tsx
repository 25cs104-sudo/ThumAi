import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  Truck, 
  ScanLine, 
  FileText, 
  Calendar, 
  BarChart3, 
  BookOpen, 
  Settings, 
  Menu, 
  X, 
  User, 
  LogOut, 
  Activity, 
  Building2, 
  Home, 
  Hospital, 
  Briefcase,
  PhoneCall
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { checkBackendHealth } from '../services/api';
import { UserRole } from '../types/waste';

export type PageId = 
  | 'welcome'
  | 'dashboard'
  | 'pickup'
  | 'hazard'
  | 'reports'
  | 'schedule'
  | 'insights'
  | 'guide'
  | 'settings'
  | 'ivr';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onRequestWithAiPreFill?: (category: string, notes: string) => void;
  onSwitchToWorker?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentPage, 
  onNavigate,
  onSwitchToWorker 
}) => {
  const { user, isAuthenticated, signOut, switchRole } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const verifyBackend = async () => {
      const res = await checkBackendHealth();
      if (mounted) setBackendOnline(res.isOnline && !!res.yoloLoaded);
    };
    verifyBackend();
    const interval = setInterval(verifyBackend, 15000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const navItems = [
    { id: 'dashboard' as PageId, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pickup' as PageId, label: 'Request Pickup', icon: Truck },
    { id: 'hazard' as PageId, label: 'AI Hazard Scan', icon: ScanLine, highlight: true },
    { id: 'ivr' as PageId, label: 'Voice IVR', icon: PhoneCall },
    { id: 'reports' as PageId, label: 'My Reports', icon: FileText },
    { id: 'schedule' as PageId, label: 'Schedule', icon: Calendar },
    { id: 'insights' as PageId, label: 'Insights', icon: BarChart3 },
    { id: 'guide' as PageId, label: 'Segregation Guide', icon: BookOpen },
    { id: 'settings' as PageId, label: 'Settings', icon: Settings },
  ];

  const roleIcons: Record<UserRole, any> = {
    household: Home,
    apartment_admin: Building2,
    hospital_staff: Hospital,
    business_facility: Briefcase,
  };

  const roleTitles: Record<UserRole, string> = {
    household: 'Household Resident',
    apartment_admin: 'Apartment Admin',
    hospital_staff: 'Hospital / Clinical EHS',
    business_facility: 'Commercial Facility',
  };

  const CurrentRoleIcon = user ? roleIcons[user.role] : Home;

  return (
    <header className="sticky top-0 z-40 bg-emerald-950 text-white shadow-md border-b border-emerald-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            onClick={() => onNavigate('dashboard')} 
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-inner group-hover:bg-emerald-500 transition-colors">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                ThumAi
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-800/80 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-700/60">
                  AI + Bio
                </span>
              </span>
              <p className="text-[11px] text-emerald-300/80 -mt-0.5 hidden sm:block">Responsible Waste Ecosystem</p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'text-emerald-100/90 hover:bg-emerald-900/80 hover:text-white'
                  } ${item.highlight && !isActive ? 'text-emerald-300 font-semibold' : ''}`}
                >
                  <Icon className={`w-4 h-4 ${item.highlight ? 'text-emerald-400' : ''}`} />
                  <span>{item.label}</span>
                  {item.highlight && (
                    <span className="ml-1 text-[9px] bg-emerald-500 text-emerald-950 font-bold px-1 rounded-sm uppercase tracking-wider">
                      YOLO
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Status & Profile */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Backend status pill */}
            <div 
              title={backendOnline ? "FastAPI YOLO Server: Ready" : "FastAPI YOLO Server: Offline (Port 8000)"}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                backendOnline === true
                  ? 'bg-emerald-900/60 text-emerald-200 border-emerald-700'
                  : backendOnline === false
                  ? 'bg-rose-950/60 text-rose-200 border-rose-800'
                  : 'bg-emerald-900/40 text-emerald-300/70 border-emerald-800'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${
                backendOnline === true ? 'bg-emerald-400 animate-pulse' : backendOnline === false ? 'bg-rose-500' : 'bg-amber-400'
              }`} />
              <span className="text-[11px]">
                {backendOnline === true ? 'YOLO v8 AI' : backendOnline === false ? 'AI Offline' : 'Checking'}
              </span>
            </div>

            {/* Field Worker Portal Trigger */}
            {onSwitchToWorker && (
              <button
                onClick={onSwitchToWorker}
                title="Open Field Worker & Hazardous Specialist Operations"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-900/90 hover:bg-emerald-800 border border-emerald-600/60 text-xs font-semibold text-emerald-100 transition-colors shadow-sm"
              >
                <Truck className="w-3.5 h-3.5 text-emerald-300" />
                <span className="hidden xl:inline">Field Worker</span>
              </button>
            )}

            {/* User Profile / Role Trigger */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-emerald-900/60 hover:bg-emerald-900 border border-emerald-700/60 text-xs text-white transition-colors"
                >
                  <div className="w-7 h-7 rounded-md bg-emerald-700 flex items-center justify-center text-emerald-200 font-semibold text-xs">
                    <CurrentRoleIcon className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-left hidden md:block">
                    <div className="font-medium text-xs leading-none truncate max-w-[120px]">{user.name}</div>
                    <div className="text-[10px] text-emerald-300 capitalize">{roleTitles[user.role].split(' ')[0]}</div>
                  </div>
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-slate-900 text-slate-100 rounded-xl shadow-2xl border border-slate-700 py-2 z-50">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <p className="text-xs font-semibold text-white">{user.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                      <p className="text-[10px] text-emerald-400 mt-1 font-medium bg-emerald-950/80 px-2 py-0.5 rounded inline-block">
                        {roleTitles[user.role]}
                      </p>
                    </div>

                    <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Switch Role View
                    </div>
                    {(['household', 'apartment_admin', 'hospital_staff', 'business_facility'] as UserRole[]).map((r) => {
                      const RIcon = roleIcons[r];
                      return (
                        <button
                          key={r}
                          onClick={() => {
                            switchRole(r);
                            setProfileDropdownOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left transition-colors ${
                            user.role === r ? 'bg-emerald-950 text-emerald-300 font-medium' : 'hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          <RIcon className="w-3.5 h-3.5" />
                          <span>{roleTitles[r]}</span>
                        </button>
                      );
                    })}

                    <div className="border-t border-slate-800 mt-2 pt-1">
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          onNavigate('settings');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 transition-colors"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Settings & Supabase Config</span>
                      </button>
                      {onSwitchToWorker && (
                        <button
                          onClick={() => {
                            setProfileDropdownOpen(false);
                            onSwitchToWorker();
                          }}
                          className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-emerald-400 hover:bg-slate-800 transition-colors font-medium"
                        >
                          <Truck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Field Worker Portal</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          signOut();
                          onNavigate('welcome');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-950/40 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => onNavigate('welcome')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition-colors"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile hamburger button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-900 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-emerald-800 bg-emerald-950 px-4 pt-2 pb-6 space-y-1">
          <div className="py-2 mb-2 border-b border-emerald-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <CurrentRoleIcon className="w-4 h-4 text-emerald-400" />
              <span>{user ? roleTitles[user.role] : 'Guest'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-300">
              <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-emerald-400' : 'bg-rose-500'}`} />
              <span>{backendOnline ? 'AI Ready' : 'AI Offline'}</span>
            </div>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-800 text-white'
                    : 'text-emerald-100 hover:bg-emerald-900'
                }`}
              >
                <Icon className="w-5 h-5 text-emerald-400" />
                <span>{item.label}</span>
                {item.highlight && (
                  <span className="ml-auto text-[10px] bg-emerald-500 text-emerald-950 font-bold px-1.5 py-0.5 rounded">
                    YOLO
                  </span>
                )}
              </button>
            );
          })}

          {onSwitchToWorker && (
            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSwitchToWorker();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold bg-emerald-800 hover:bg-emerald-700 text-emerald-100 rounded-lg transition-colors border border-emerald-700 shadow-sm"
              >
                <Truck className="w-4 h-4 text-emerald-300" />
                <span>Switch to Field Worker App</span>
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-emerald-800/80 flex gap-2">
            <button
              onClick={() => {
                onNavigate('welcome');
                setMobileMenuOpen(false);
              }}
              className="flex-1 py-2 text-center text-xs bg-emerald-900 text-emerald-200 rounded-lg hover:bg-emerald-800"
            >
              Account / Welcome
            </button>
            {isAuthenticated && (
              <button
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                  onNavigate('welcome');
                }}
                className="py-2 px-3 text-xs bg-rose-950 text-rose-300 rounded-lg hover:bg-rose-900"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
