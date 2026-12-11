import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Truck, 
  AlertTriangle, 
  Building2, 
  Hospital, 
  Home, 
  Briefcase, 
  CheckCircle2, 
  ArrowRight, 
  Database,
  Lock,
  Mail,
  MapPin,
  User as UserIcon,
  RefreshCw,
  Key
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types/waste';
import { PageId } from '../components/Navbar';

interface WelcomeAuthPageProps {
  onNavigate: (page: PageId) => void;
}

export const WelcomeAuthPage: React.FC<WelcomeAuthPageProps> = ({ onNavigate }) => {
  const { user, isAuthenticated, isLiveSupabase, signIn, signUp } = useAuth();
  
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'helper'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('household');
  const [authError, setAuthError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      const res = await signIn(email, password);
      if (res.success) {
        onNavigate('dashboard');
      } else {
        setAuthError(res.error || 'Failed to authenticate with Supabase.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      const res = await signUp(email, password, name, selectedRole, address);
      if (res.success) {
        if (res.message) {
          setSuccessMsg(res.message);
        } else {
          onNavigate('dashboard');
        }
      } else {
        setAuthError(res.error || 'Failed to register account with Supabase.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = (role: UserRole) => {
    const rolePresets: Record<UserRole, { email: string; name: string; addr: string }> = {
      household: { email: 'alex.rivera@thumai.org', name: 'Alex Rivera', addr: '42 Greenway Gardens, Sector 4' },
      apartment_admin: { email: 'admin@greenridge-apts.com', name: 'Sunita Rao', addr: 'Greenridge Towers, Tower A' },
      hospital_staff: { email: 'm.vance@citycare-hospital.org', name: 'Dr. Marcus Vance', addr: 'CityCare Medical Center, OPD Block' },
      business_facility: { email: 'priya@techhub-park.in', name: 'Priya Sharma', addr: 'TechHub Innovation Campus, Block 2' },
    };

    const p = rolePresets[role];
    setEmail(p.email);
    setName(p.name);
    setAddress(p.addr);
    setSelectedRole(role);
    setAuthMode('signin');
  };

  return (
    <div className="min-h-screen bg-[#f8faf8] text-[#1c261e] pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-950 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-600/60 text-emerald-200 text-xs font-semibold tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Next-Gen Waste Logistics & Hazard Verification</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Modern, safe, and accountable <span className="text-emerald-400">waste governance.</span>
              </h1>

              <p className="text-base sm:text-lg text-emerald-100/90 max-w-2xl leading-relaxed">
                ThumAi bridges households, apartments, medical clinics, and commercial operations with municipal collection fleets. Equipped with real <strong>Ultralytics YOLO AI</strong> hazard scanning and strict clinical biomedical compliance.
              </p>

              {/* Badges / Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="bg-emerald-900/60 border border-emerald-700/50 p-3 rounded-xl">
                  <div className="text-emerald-400 font-bold text-lg">YOLOv8</div>
                  <div className="text-xs text-emerald-200/80">Computer Vision Hazard Scan</div>
                </div>
                <div className="bg-emerald-900/60 border border-emerald-700/50 p-3 rounded-xl">
                  <div className="text-emerald-400 font-bold text-lg">Supabase</div>
                  <div className="text-xs text-emerald-200/80">Row Level Security & Schema</div>
                </div>
                <div className="bg-emerald-900/60 border border-emerald-700/50 p-3 rounded-xl">
                  <div className="text-amber-400 font-bold text-lg">BioSafe</div>
                  <div className="text-xs text-amber-200/80">Clinical Sharps & Path-Waste</div>
                </div>
                <div className="bg-emerald-900/60 border border-emerald-700/50 p-3 rounded-xl">
                  <div className="text-emerald-400 font-bold text-lg">100%</div>
                  <div className="text-xs text-emerald-200/80">Real-Time Fleet Routing</div>
                </div>
              </div>

              {isAuthenticated && user && (
                <div className="pt-4 flex items-center gap-4">
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-lg transition-transform hover:-translate-y-0.5"
                  >
                    <span>Enter Dashboard ({user.name})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onNavigate('hazard')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-emerald-100 font-semibold border border-emerald-700 transition-colors"
                  >
                    <span>Try AI Hazard Scan</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Card: Authentication & Supabase Access */}
            <div className="lg:col-span-5">
              <div className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-emerald-100 p-6 sm:p-8">
                {/* Supabase Status Header */}
                <div className="mb-5 pb-3 border-b border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-700" />
                    <span className="font-bold text-slate-800">Supabase Authentication</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    isLiveSupabase ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                  }`}>
                    {isLiveSupabase ? 'Live Project' : 'Credentials Needed'}
                  </span>
                </div>

                {!isLiveSupabase && (
                  <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-amber-700" />
                      <span>Configuration Required</span>
                    </div>
                    <p className="leading-relaxed">
                      Add <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> and <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code> to <code className="font-mono">frontend/.env</code> (see <code className="font-mono">.env.example</code>) or enter them in <button onClick={() => onNavigate('settings')} className="underline font-bold hover:text-amber-950">Settings</button>.
                    </p>
                  </div>
                )}

                {/* Mode Selector */}
                <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('signin'); setAuthError(null); setSuccessMsg(null); }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                      authMode === 'signin' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('signup'); setAuthError(null); setSuccessMsg(null); }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                      authMode === 'signup' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Register
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('helper'); setAuthError(null); setSuccessMsg(null); }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                      authMode === 'helper' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Personas
                  </button>
                </div>

                {authError && (
                  <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {/* SIGN IN TAB */}
                {authMode === 'signin' && (
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="user@example.com"
                          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">Authenticated securely using Supabase Auth.</p>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-lg font-semibold text-sm shadow transition-colors flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Signing In...</span>
                        </>
                      ) : (
                        <span>Sign In with Supabase</span>
                      )}
                    </button>
                  </form>
                )}

                {/* SIGN UP TAB */}
                {authMode === 'signup' && (
                  <form onSubmit={handleSignUp} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Dr. Marcus Vance"
                          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="marcus@cityclinic.org"
                          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Default Address</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Unit 102, Green Heights, Bangalore"
                          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">User Role</label>
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                      >
                        <option value="household">Household Resident</option>
                        <option value="apartment_admin">Apartment Complex Manager</option>
                        <option value="hospital_staff">Hospital / Medical Clinic EHS</option>
                        <option value="business_facility">Commercial Business Facility</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white rounded-lg font-semibold text-sm shadow transition-colors flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Creating Account...</span>
                        </>
                      ) : (
                        <span>Register with Supabase</span>
                      )}
                    </button>
                  </form>
                )}

                {/* QUICK FILL PERSONAS TAB */}
                {authMode === 'helper' && (
                  <div className="space-y-4">
                    <div className="text-xs text-slate-500 mb-2">
                      Click a role to pre-fill the form with standard testing credentials:
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      <button
                        onClick={() => handleQuickFill('household')}
                        className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-all text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                            <Home className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-800">
                              Household Resident
                            </div>
                            <div className="text-xs text-slate-500">Alex Rivera • Apartment #304</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-transform" />
                      </button>

                      <button
                        onClick={() => handleQuickFill('hospital_staff')}
                        className="w-full flex items-center justify-between p-3 rounded-xl border border-rose-200 bg-rose-50/30 hover:border-rose-500 hover:bg-rose-50/70 transition-all text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-800 flex items-center justify-center font-bold">
                            <Hospital className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 group-hover:text-rose-800 flex items-center gap-1.5">
                              Hospital / Clinical Lead
                              <span className="text-[10px] bg-rose-200/80 text-rose-800 px-1.5 py-0.2 rounded font-semibold">Biohazard</span>
                            </div>
                            <div className="text-xs text-slate-500">Dr. Marcus Vance • CityCare Clinic</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-rose-700 transition-transform" />
                      </button>

                      <button
                        onClick={() => handleQuickFill('apartment_admin')}
                        className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-all text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center font-bold">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 group-hover:text-sky-800">
                              Apartment Admin (240 Units)
                            </div>
                            <div className="text-xs text-slate-500">Sunita Rao • Greenridge Towers</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-700 transition-transform" />
                      </button>

                      <button
                        onClick={() => handleQuickFill('business_facility')}
                        className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-all text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                            <Briefcase className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 group-hover:text-amber-800">
                              Commercial Facility
                            </div>
                            <div className="text-xs text-slate-500">Priya Sharma • TechHub Campus</div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-700 transition-transform" />
                      </button>
                    </div>

                    <div className="pt-2 text-center">
                      <button
                        onClick={() => onNavigate('settings')}
                        className="text-xs text-emerald-700 hover:underline inline-flex items-center gap-1 font-medium"
                      >
                        <Database className="w-3.5 h-3.5" />
                        <span>Configure Supabase Project in Settings</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200/80 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">On-Demand Collection Fleet</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-4">
              Schedule residential dry recyclables, compostable organics, e-waste, or bulk debris with precise timestamps and tracked vehicle dispatch.
            </p>
            <button
              onClick={() => onNavigate('pickup')}
              className="text-emerald-700 text-xs font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>Schedule a pickup</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-md border border-emerald-200 hover:shadow-lg transition-shadow relative overflow-hidden">
            <div className="absolute top-3 right-3 text-[10px] font-bold uppercase bg-emerald-700 text-white px-2 py-0.5 rounded-full">
              Real YOLO Model
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-700 text-white flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">AI Hazard Identification</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-4">
              Snap an image to identify sharp instruments, electronics, or toxic containers before disposal. Backed by human-review escalation rules.
            </p>
            <button
              onClick={() => onNavigate('hazard')}
              className="text-emerald-700 text-xs font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>Open YOLO Vision Scanner</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-md border border-rose-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center mb-4">
              <Hospital className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Clinical Biomedical Governance</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-4">
              Strict isolation for sharps, contaminated bandages, and pharmacological reagents. Color-coded manifests prevent hazardous landfill contamination.
            </p>
            <button
              onClick={() => onNavigate('guide')}
              className="text-rose-700 text-xs font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>View Biohazard Segregation Protocols</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
