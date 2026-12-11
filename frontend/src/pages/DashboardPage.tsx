import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Clock, 
  AlertTriangle, 
  Calendar, 
  ScanLine, 
  ArrowRight, 
  Database, 
  ShieldAlert, 
  RefreshCw,
  PlusCircle,
  FileText,
  Hospital,
  AlertOctagon,
  Eye,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WasteRequest, RequestStatus, REQUEST_TYPE_LABELS } from '../types/waste';
import { fetchWasteRequests, isSupabaseConfigured } from '../services/supabaseClient';
import { PageId } from '../components/Navbar';

interface DashboardPageProps {
  onNavigate: (page: PageId) => void;
  onSelectRequest?: (request: WasteRequest) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onSelectRequest }) => {
  const { user, isAuthenticated } = useAuth();
  const [requests, setRequests] = useState<WasteRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiveSupabase, setIsLiveSupabase] = useState(isSupabaseConfigured());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async () => {
    if (!isAuthenticated || !user) {
      setRequests([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await fetchWasteRequests(user.id);
      setRequests(result.data);
      setIsLiveSupabase(result.isLiveSupabase);
      if (result.error) {
        setErrorMessage(result.error);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to query Supabase database.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id, isAuthenticated]);

  // Derive actual metrics directly from requests
  const totalCount = requests.length;
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const scheduledCount = requests.filter(r => r.status === 'scheduled').length;
  
  // Calculate overdue/missed pickups (preferred date is in the past and status is still pending/scheduled)
  const todayStr = new Date().toISOString().split('T')[0];
  const missedCount = requests.filter(r => 
    (r.status === 'pending' || r.status === 'scheduled') && 
    r.preferred_date && r.preferred_date < todayStr
  ).length;

  const statusColors: Record<RequestStatus, string> = {
    pending: 'bg-amber-100 text-amber-800 border-amber-300',
    scheduled: 'bg-blue-100 text-blue-800 border-blue-300',
    in_progress: 'bg-purple-100 text-purple-800 border-purple-300',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    cancelled: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  const isHospitalRole = user?.role === 'hospital_staff';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Operational Dashboard
            </h1>
            {user && (
              <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 capitalize">
                {user.role.replace('_', ' ')}
              </span>
            )}
          </div>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            {user ? (
              <>Real-time status for <strong className="text-slate-800">{user.name}</strong> • {user.email}</>
            ) : (
              <>Sign in to track your actual collection requests and fleet manifests.</>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated && (
            <button
              onClick={loadData}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
              title="Refresh database records"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          )}
          <button
            onClick={() => onNavigate('pickup')}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Request Waste Pickup</span>
          </button>
        </div>
      </div>

      {/* Database Connection Notice */}
      <div className={`p-3.5 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
        isLiveSupabase 
          ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
          : 'bg-amber-50 text-amber-900 border-amber-200'
      }`}>
        <div className="flex items-center gap-2.5">
          <Database className="w-4 h-4 shrink-0 text-emerald-700" />
          <span>
            {isLiveSupabase ? (
              <span><strong>Connected to Supabase:</strong> Querying table <code className="bg-emerald-100 px-1 py-0.5 rounded text-[11px] font-mono">public.waste_requests</code> with active RLS.</span>
            ) : (
              <span><strong>Supabase Configuration Notice:</strong> Set <code className="font-mono text-[11px]">VITE_SUPABASE_URL</code> and <code className="font-mono text-[11px]">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono text-[11px]">.env</code> or via <button onClick={() => onNavigate('settings')} className="underline font-bold hover:text-amber-950">Settings</button> to link your live database.</span>
            )}
          </span>
        </div>
        <span className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded ${
          isLiveSupabase ? 'bg-emerald-200/80 text-emerald-950' : 'bg-amber-200/80 text-amber-950'
        }`}>
          {isLiveSupabase ? 'Live Database Active' : 'Credentials Needed'}
        </span>
      </div>

      {/* Unauthenticated Alert Prompt */}
      {!isAuthenticated && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              Sign in to link requests with your authenticated user account and view your real pickup counts.
            </span>
          </div>
          <button
            onClick={() => onNavigate('welcome')}
            className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors shrink-0"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Database notification: {errorMessage}</span>
        </div>
      )}

      {/* Hospital Biomedical Directive Callout if Hospital Role */}
      {isHospitalRole && (
        <div className="p-4 bg-rose-50 rounded-2xl border-2 border-rose-300 flex items-start gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
            <Hospital className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-rose-950 text-sm">Clinical Biomedical Waste Protocol Active</h3>
              <span className="text-[10px] bg-rose-200 text-rose-900 font-bold px-2 py-0.5 rounded uppercase">
                Zero Landfill Strict
              </span>
            </div>
            <p className="text-xs text-rose-900/90 mt-1 leading-relaxed">
              All anatomical, microbiological, sharps, and soiled dressings must be sealed in color-coded bags (Yellow: Pathological, Red: Autoclavable plastics, Blue: Glass vials, White translucent: Puncture-proof sharps container). Do NOT hand over to standard municipal packers.
            </p>
          </div>
        </div>
      )}

      {/* Top 4 Actual Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Requests */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Requests</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-900 tracking-tight">{totalCount}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <span>{isAuthenticated ? 'Actual Supabase records' : '0 records (Signed out)'}</span>
          </div>
        </div>

        {/* Pending Verification */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Pending Action</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-amber-700 tracking-tight">{pendingCount}</div>
          <div className="text-[11px] text-amber-800/80 mt-1">Awaiting fleet dispatch approval</div>
        </div>

        {/* Scheduled Pickups */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Upcoming Pickups</span>
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-blue-700 tracking-tight">{scheduledCount}</div>
          <div className="text-[11px] text-blue-800/80 mt-1">Scheduled on route schedule</div>
        </div>

        {/* Missed / Overdue Pickups */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 hover:border-rose-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Missed / Overdue</span>
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-rose-700 tracking-tight">{missedCount}</div>
          <div className="text-[11px] text-rose-700/80 mt-1">
            {missedCount > 0 ? 'Requires route priority review' : 'Zero overdue collections'}
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('hazard')}
          className="p-4 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-950 text-white flex items-center justify-between group hover:shadow-md transition-all text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600/60 flex items-center justify-center text-white">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Ultralytics YOLO</div>
              <div className="text-sm font-bold text-white">AI Hazard Detection</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-300 group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          onClick={() => onNavigate('pickup')}
          className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 flex items-center justify-between group hover:shadow-md transition-all text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule Route</div>
              <div className="text-sm font-bold text-slate-900">Request Waste Pickup</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          onClick={() => onNavigate('guide')}
          className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 flex items-center justify-between group hover:shadow-md transition-all text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">4-Bin Protocol</div>
              <div className="text-sm font-bold text-slate-900">Segregation Guide</div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Main Content Split: Recent Requests and Upcoming Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Requests Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Waste Pickup Requests</h2>
              <p className="text-xs text-slate-500">Live records from <code className="font-mono text-emerald-800">public.waste_requests</code></p>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs text-emerald-700 font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>View All ({requests.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {!isAuthenticated ? (
            <div className="py-12 text-center space-y-2">
              <Lock className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-700">Authentication Required</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Sign in to view your actual submitted waste requests and track dispatch status.
              </p>
              <button
                onClick={() => onNavigate('welcome')}
                className="mt-2 px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors"
              >
                Sign In
              </button>
            </div>
          ) : isLoading ? (
            <div className="py-12 text-center space-y-2 text-xs text-slate-500">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-600" />
              <div>Loading requests from Supabase...</div>
            </div>
          ) : requests.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-700">No pickup requests recorded yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Create your first waste pickup request or run an AI hazard scan to classify your waste.
              </p>
              <button
                onClick={() => onNavigate('pickup')}
                className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors"
              >
                Create First Request
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.slice(0, 5).map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-semibold text-slate-900 whitespace-nowrap">
                        {REQUEST_TYPE_LABELS[req.request_type] || req.request_type}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {req.waste_category.includes('Biomedical') || req.waste_category.includes('Hazardous') ? (
                            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                          ) : req.waste_category.includes('E-Waste') ? (
                            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                          )}
                          <span>{req.waste_category}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-xs truncate" title={req.description}>
                        {req.description}
                      </td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {req.preferred_date || 'Not specified'}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${statusColors[req.status] || 'bg-slate-100 text-slate-700'}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => {
                            if (onSelectRequest) onSelectRequest(req);
                            onNavigate('reports');
                          }}
                          className="text-emerald-700 hover:text-emerald-900 font-semibold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Sidebar: Upcoming Route Collections */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span>Zone Collection Timetable</span>
              </h3>
              <button 
                onClick={() => onNavigate('schedule')}
                className="text-[11px] text-emerald-700 hover:underline font-semibold"
              >
                Full Calendar
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-900">
                  <span>Wet Waste (Compostable)</span>
                  <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">Daily</span>
                </div>
                <div className="text-[11px] text-emerald-800 mt-1">Morning Route: 06:30 AM – 09:30 AM</div>
                <div className="text-[10px] text-emerald-700/80 mt-0.5">Green Bins / Household Kitchen scraps</div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                <div className="flex items-center justify-between text-xs font-bold text-blue-900">
                  <span>Dry Recyclables (Blue Bin)</span>
                  <span className="text-[10px] bg-blue-200 text-blue-800 px-1.5 py-0.2 rounded font-semibold">Tue / Fri</span>
                </div>
                <div className="text-[11px] text-blue-800 mt-1">Afternoon Route: 02:00 PM – 05:00 PM</div>
                <div className="text-[10px] text-blue-700/80 mt-0.5">Paper, plastics, metals, rinsed glass</div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                  <span>E-Waste & Hazardous Domestic</span>
                  <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded font-semibold">1st & 3rd Sat</span>
                </div>
                <div className="text-[11px] text-amber-800 mt-1">Special Fleet Manifest</div>
                <div className="text-[10px] text-amber-700/80 mt-0.5">Batteries, tube lights, broken electronics</div>
              </div>

              {isHospitalRole && (
                <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200">
                  <div className="flex items-center justify-between text-xs font-bold text-rose-900">
                    <span>Clinical Biohazard Manifest</span>
                    <span className="text-[10px] bg-rose-200 text-rose-900 px-1.5 py-0.2 rounded font-semibold">Bi-Daily</span>
                  </div>
                  <div className="text-[11px] text-rose-800 mt-1">Incinerator Transit: 11:00 AM & 08:00 PM</div>
                  <div className="text-[10px] text-rose-700/80 mt-0.5">Authorized GPS-tagged bio-carrier only</div>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <button
                onClick={() => onNavigate('schedule')}
                className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <AlertOctagon className="w-3.5 h-3.5 text-amber-600" />
                <span>Report Missed Collection</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
