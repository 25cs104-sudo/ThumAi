import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Database, 
  Server, 
  Bell, 
  User, 
  Key, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ShieldCheck, 
  Save, 
  Eye, 
  EyeOff,
  Hospital,
  Building2,
  Home,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  getSupabaseCredentials, 
  saveSupabaseCredentials, 
  testSupabaseConnection 
} from '../services/supabaseClient';
import { 
  getApiBaseUrl, 
  saveApiBaseUrl, 
  checkBackendHealth 
} from '../services/api';
import { UserRole } from '../types/waste';
import { PageId } from '../components/Navbar';

interface SettingsPageProps {
  onNavigate: (page: PageId) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { user, updateProfile, switchRole } = useAuth();

  // Supabase state
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState('');
  const [showAnonKey, setShowAnonKey] = useState(false);
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<{ ok: boolean; message: string } | null>(null);

  // Backend state
  const [apiUrl, setApiUrl] = useState('');
  const [testingApi, setTestingApi] = useState(false);
  const [apiStatus, setApiStatus] = useState<{ isOnline: boolean; message: string } | null>(null);

  // Profile Form state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileFacility, setProfileFacility] = useState(user?.facility_name || '');
  const [profileAddress, setProfileAddress] = useState(user?.address || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  // Notifications State
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [biohazardBroadcasts, setBiohazardBroadcasts] = useState(true);
  const [missedPickupAlerts, setMissedPickupAlerts] = useState(true);

  useEffect(() => {
    const creds = getSupabaseCredentials();
    setSupabaseUrl(creds.url);
    setSupabaseAnonKey(creds.anonKey);
    setApiUrl(getApiBaseUrl());
  }, []);

  const handleTestSupabase = async () => {
    if (!supabaseUrl.trim() || !supabaseAnonKey.trim()) {
      setSupabaseStatus({ ok: false, message: 'Please enter both Supabase Project URL and Anon Key.' });
      return;
    }
    setTestingSupabase(true);
    setSupabaseStatus(null);
    try {
      const result = await testSupabaseConnection(supabaseUrl, supabaseAnonKey);
      setSupabaseStatus(result);
    } finally {
      setTestingSupabase(false);
    }
  };

  const handleSaveSupabase = () => {
    saveSupabaseCredentials(supabaseUrl, supabaseAnonKey);
    setSupabaseStatus({ ok: true, message: 'Supabase credentials saved to local configuration.' });
    setTimeout(() => setSupabaseStatus(null), 4000);
  };

  const handleTestApi = async () => {
    setTestingApi(true);
    setApiStatus(null);
    try {
      saveApiBaseUrl(apiUrl);
      const res = await checkBackendHealth();
      if (res.isOnline) {
        setApiStatus({
          isOnline: true,
          message: `FastAPI Online. Model: ${res.modelName || 'yolov8n.pt'}. YOLO ready: ${res.yoloLoaded ? 'Yes' : 'Loading'}.`,
        });
      } else {
        setApiStatus({
          isOnline: false,
          message: `Failed to reach backend at ${apiUrl}: ${res.error || 'Server is not responding'}`,
        });
      }
    } finally {
      setTestingApi(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: profileName,
      facility_name: profileFacility,
      address: profileAddress,
      phone: profilePhone,
    });
    setProfileSavedMsg(true);
    setTimeout(() => setProfileSavedMsg(false), 3000);
  };

  const roleLabels: Record<UserRole, { title: string; desc: string; icon: any }> = {
    household: { title: 'Household Resident', desc: 'Standard residential domestic waste segregation & weekly collection.', icon: Home },
    apartment_admin: { title: 'Apartment Complex Admin', desc: 'Manage multi-unit waste aggregation and bulk compactor pickups.', icon: Building2 },
    hospital_staff: { title: 'Hospital / Clinical EHS', desc: 'Strict biomedical, sharps, and pathological waste chain of custody.', icon: Hospital },
    business_facility: { title: 'Commercial Facility', desc: 'Industrial, retail, packaging corrugated cartons, and enterprise e-waste.', icon: Briefcase },
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-7 h-7 text-emerald-700" />
          <span>System Settings & Supabase Configuration</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Configure database connectivity, verify YOLO FastAPI backend endpoints, and manage user profile preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Supabase & Backend API Configuration */}
        <div className="lg:col-span-7 space-y-6">
          {/* Supabase Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Supabase Project Integration</h3>
                  <p className="text-[11px] text-slate-500">Reuses your existing <code className="font-mono text-emerald-800">public.waste_requests</code> table</p>
                </div>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded border">
                RLS Protected
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-600 border border-slate-200 leading-relaxed space-y-1.5">
              <div>
                <strong>Schema Mapping:</strong> Maps directly to <code className="font-mono font-bold text-slate-800">public.waste_requests</code> columns: <code className="font-mono text-[11px]">id, user_id, request_type, waste_category, description, address, preferred_date, status, created_at, updated_at</code>.
              </div>
              <div className="text-[11px] text-slate-500">
                <strong>Allowed request_type values:</strong> <code className="font-mono bg-slate-200/80 px-1 py-0.5 rounded text-emerald-900">routine_pickup</code>, <code className="font-mono bg-slate-200/80 px-1 py-0.5 rounded text-emerald-900">missed_pickup</code>, <code className="font-mono bg-slate-200/80 px-1 py-0.5 rounded text-emerald-900">service_complaint</code>, <code className="font-mono bg-slate-200/80 px-1 py-0.5 rounded text-emerald-900">hazard_report</code>.
              </div>
              <div className="text-[11px] text-rose-700 font-semibold">
                SECURITY: Never enter a service_role secret key in this browser application. Use your project's anon (public) key.
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Supabase Project URL
                </label>
                <input
                  type="url"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Supabase Anon Public Key
                </label>
                <div className="relative">
                  <input
                    type={showAnonKey ? 'text' : 'password'}
                    value={supabaseAnonKey}
                    onChange={(e) => setSupabaseAnonKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full pl-3 pr-10 py-2.5 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAnonKey(!showAnonKey)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showAnonKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Stored securely in your local browser sandbox. Never transmitted to third parties.
                </p>
              </div>

              {supabaseStatus && (
                <div className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
                  supabaseStatus.ok
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border-rose-200'
                }`}>
                  {supabaseStatus.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{supabaseStatus.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleTestSupabase}
                  disabled={testingSupabase}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingSupabase ? 'animate-spin' : ''}`} />
                  <span>Test Connection</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSupabase}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Supabase Credentials</span>
                </button>
              </div>
            </div>
          </div>

          {/* FastAPI YOLO Backend Configuration Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Server className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Ultralytics YOLO Backend Service</h3>
                  <p className="text-[11px] text-slate-500">FastAPI microservice executing computer vision inference</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  FastAPI Server Endpoint
                </label>
                <input
                  type="text"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="http://localhost:8000"
                  className="w-full p-2.5 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              {apiStatus && (
                <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  apiStatus.isOnline
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border-rose-200'
                }`}>
                  {apiStatus.isOnline ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{apiStatus.message}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleTestApi}
                disabled={testingApi}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingApi ? 'animate-spin' : ''}`} />
                <span>Test FastAPI & YOLO Engine</span>
              </button>
            </div>
          </div>

          {/* Notifications Preferences */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-700" />
              <span>Operational Notification Preferences</span>
            </h3>

            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-800">Biomedical & Hazard Escalation Alerts</div>
                  <div className="text-[11px] text-slate-500">Instant notification when a pickup is flagged with hazardous risk.</div>
                </div>
                <input
                  type="checkbox"
                  checked={biohazardBroadcasts}
                  onChange={(e) => setBiohazardBroadcasts(e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-800">Fleet Arrival Reminders (SMS / Email)</div>
                  <div className="text-[11px] text-slate-500">Receive 30-minute advance notification before truck arrival.</div>
                </div>
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-800">Missed Route Priority Tracking</div>
                  <div className="text-[11px] text-slate-500">Alerts for re-scheduled collection sweeps in your ward.</div>
                </div>
                <input
                  type="checkbox"
                  checked={missedPickupAlerts}
                  onChange={(e) => setMissedPickupAlerts(e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: User Profile & Role Switcher */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-700" />
              <span>User Profile & Persona</span>
            </h3>

            {profileSavedMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Profile details updated successfully.</span>
              </div>
            )}

            {/* Role Switcher */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Active Operational Role
              </label>
              <div className="space-y-2">
                {(['household', 'apartment_admin', 'hospital_staff', 'business_facility'] as UserRole[]).map((r) => {
                  const details = roleLabels[r];
                  const Icon = details.icon;
                  const isSelected = user?.role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => switchRole(r)}
                      className={`w-full p-3 rounded-xl border text-left transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-emerald-50/80 border-emerald-600 ring-1 ring-emerald-600'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900">{details.title}</div>
                        <div className="text-[11px] text-slate-500 leading-tight mt-0.5">{details.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Profile Form */}
            <form onSubmit={handleSaveProfile} className="space-y-4 pt-2 text-xs border-t border-slate-100">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Facility / Unit Name</label>
                <input
                  type="text"
                  value={profileFacility}
                  onChange={(e) => setProfileFacility(e.target.value)}
                  placeholder="e.g. CityCare Clinic, Flat 304, TechHub Block A"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Default Address</label>
                <input
                  type="text"
                  required
                  value={profileAddress}
                  onChange={(e) => setProfileAddress(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold transition-colors shadow-sm"
              >
                Save Profile Changes
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
