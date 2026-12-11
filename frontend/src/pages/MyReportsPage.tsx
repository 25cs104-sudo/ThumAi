import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle, 
  Eye, 
  RefreshCw, 
  Calendar, 
  MapPin, 
  Download, 
  Hospital, 
  X,
  Lock,
  AlertTriangle,
  AlertOctagon,
  PlusCircle,
  Database,
  ShieldAlert,
  HelpCircle,
  Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WasteRequest, RequestStatus, RequestType, REQUEST_TYPE_LABELS } from '../types/waste';
import { fetchWasteRequests, cancelWasteRequest } from '../services/supabaseClient';
import { PageId } from '../components/Navbar';

interface MyReportsPageProps {
  onNavigate: (page: PageId) => void;
  selectedRequest?: WasteRequest | null;
}

export const MyReportsPage: React.FC<MyReportsPageProps> = ({ onNavigate, selectedRequest }) => {
  const { user, isAuthenticated } = useAuth();
  const [requests, setRequests] = useState<WasteRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLiveSupabase, setIsLiveSupabase] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRequest, setActiveRequest] = useState<WasteRequest | null>(selectedRequest || null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const loadRequests = async () => {
    if (!isAuthenticated || !user) {
      setRequests([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      // Fetch only the authenticated user's requests, adhering to Supabase RLS
      const res = await fetchWasteRequests(user.id);
      setRequests(res.data);
      setIsLiveSupabase(res.isLiveSupabase);
      if (res.error) {
        setErrorMessage(res.error);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load waste requests from database.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user?.id, isAuthenticated]);

  useEffect(() => {
    if (selectedRequest) {
      setActiveRequest(selectedRequest);
    }
  }, [selectedRequest]);

  const handleCancelRequest = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this waste report?')) return;
    const res = await cancelWasteRequest(id);
    if (res.success) {
      setActionSuccess('Report status updated to cancelled in database.');
      loadRequests();
      if (activeRequest && activeRequest.id === id) {
        setActiveRequest({ ...activeRequest, status: 'cancelled' });
      }
      setTimeout(() => setActionSuccess(null), 4000);
    } else {
      setErrorMessage(res.error || 'Failed to cancel request in database.');
    }
  };

  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchesType = typeFilter === 'all' || r.request_type === typeFilter;
    const query = searchQuery.toLowerCase();
    const typeLabel = (REQUEST_TYPE_LABELS[r.request_type] || r.request_type).toLowerCase();
    const matchesQuery = 
      r.description.toLowerCase().includes(query) ||
      r.waste_category.toLowerCase().includes(query) ||
      r.address.toLowerCase().includes(query) ||
      r.id.toLowerCase().includes(query) ||
      typeLabel.includes(query);
    return matchesStatus && matchesType && matchesQuery;
  });

  const statusBadges: Record<RequestStatus, { bg: string; text: string; icon: any }> = {
    pending: { bg: 'bg-amber-100 border-amber-300', text: 'text-amber-800', icon: Clock },
    scheduled: { bg: 'bg-blue-100 border-blue-300', text: 'text-blue-800', icon: Calendar },
    in_progress: { bg: 'bg-purple-100 border-purple-300', text: 'text-purple-800', icon: Truck },
    completed: { bg: 'bg-emerald-100 border-emerald-300', text: 'text-emerald-800', icon: CheckCircle2 },
    cancelled: { bg: 'bg-slate-100 border-slate-300', text: 'text-slate-600', icon: XCircle },
  };

  const requestTypeBadges: Record<RequestType, { bg: string; text: string; border: string; icon: any; label: string }> = {
    hazard_report: {
      bg: 'bg-rose-50',
      text: 'text-rose-800',
      border: 'border-rose-200',
      icon: AlertOctagon,
      label: 'Hazard Report',
    },
    routine_pickup: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-800',
      border: 'border-emerald-200',
      icon: Truck,
      label: 'Routine Pickup',
    },
    missed_pickup: {
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      icon: Clock,
      label: 'Missed Pickup',
    },
    service_complaint: {
      bg: 'bg-purple-50',
      text: 'text-purple-800',
      border: 'border-purple-200',
      icon: AlertTriangle,
      label: 'Service Complaint',
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Waste Reports & Pickups
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Tracking your records from Supabase table <code className="font-mono text-emerald-800">public.waste_requests</code>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <button
              onClick={loadRequests}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm text-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          )}
          <button
            onClick={() => onNavigate('hazard')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg shadow-sm transition-colors"
          >
            <AlertOctagon className="w-4 h-4 text-emerald-700" />
            <span>AI Hazard Scan</span>
          </button>
          <button
            onClick={() => onNavigate('pickup')}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Request</span>
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-bold">Database Error</div>
            <div className="text-rose-900 mt-0.5">{errorMessage}</div>
          </div>
          <button
            onClick={loadRequests}
            className="text-[11px] underline font-bold hover:text-rose-950 ml-2"
          >
            Retry
          </button>
        </div>
      )}

      {/* Unauthenticated State */}
      {!isAuthenticated ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8 text-emerald-700" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">Authentication Required</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Please sign in with your Supabase account to view your submitted waste reports and track collection manifests.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('welcome')}
              className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow transition-colors"
            >
              Sign In / Register
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Filter and Search Bar */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Request Type Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 shrink-0 flex items-center gap-1">
                  <Filter className="w-3 h-3" />
                  Type:
                </span>
                {[
                  { id: 'all', label: 'All Types' },
                  { id: 'hazard_report', label: 'Hazard Reports' },
                  { id: 'routine_pickup', label: 'Routine Pickups' },
                  { id: 'missed_pickup', label: 'Missed Pickups' },
                  { id: 'service_complaint', label: 'Complaints' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTypeFilter(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      typeFilter === t.id
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by category, type, address..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            {/* Status Filter Badges */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 shrink-0">
                Status:
              </span>
              {['all', 'pending', 'scheduled', 'in_progress', 'completed', 'cancelled'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                    statusFilter === st
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Requests Content Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {isLoading ? (
              /* Real Loading State */
              <div className="p-16 text-center text-slate-500 text-xs space-y-3">
                <RefreshCw className="w-7 h-7 animate-spin mx-auto text-emerald-600" />
                <div className="font-semibold text-slate-700">Querying Supabase database...</div>
                <div className="text-[11px] text-slate-400">Loading records for user {user?.email}</div>
              </div>
            ) : filteredRequests.length === 0 ? (
              /* Real Empty State */
              <div className="p-16 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <FileText className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-800">
                    {searchQuery || statusFilter !== 'all' || typeFilter !== 'all' 
                      ? 'No matching reports found' 
                      : 'No Waste Reports Yet'}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {searchQuery || statusFilter !== 'all' || typeFilter !== 'all'
                      ? 'Try clearing your search query or resetting your status/type filters.'
                      : 'You have not submitted any waste pickup requests yet under your authenticated account.'}
                  </p>
                </div>
                {!searchQuery && statusFilter === 'all' && typeFilter === 'all' && (
                  <div className="pt-2 flex justify-center gap-2">
                    <button
                      onClick={() => onNavigate('hazard')}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow transition-colors"
                    >
                      AI Hazard Scan
                    </button>
                    <button
                      onClick={() => onNavigate('pickup')}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                    >
                      Schedule Pickup
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Success Table */
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Request ID</th>
                      <th className="py-3 px-4">Request Type</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Created Date</th>
                      <th className="py-3 px-4">Preferred Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRequests.map((req) => {
                      const badge = statusBadges[req.status] || statusBadges.pending;
                      const StatusIcon = badge.icon;
                      const typeConfig = requestTypeBadges[req.request_type] || {
                        bg: 'bg-slate-50',
                        text: 'text-slate-800',
                        border: 'border-slate-200',
                        icon: FileText,
                        label: req.request_type,
                      };
                      const TypeIcon = typeConfig.icon;
                      const isBio = req.waste_category.includes('Biomedical');
                      const createdDateStr = req.created_at 
                        ? new Date(req.created_at).toLocaleDateString()
                        : 'Recently';

                      return (
                        <tr key={req.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-mono font-medium text-slate-800 whitespace-nowrap">
                            #{req.id.slice(0, 8)}...
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${typeConfig.bg} ${typeConfig.text} ${typeConfig.border}`}>
                              <TypeIcon className="w-3.5 h-3.5 shrink-0" />
                              <span>{typeConfig.label}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              {isBio && <Hospital className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                              <span>{req.waste_category}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600 max-w-xs truncate" title={req.description}>
                            {req.description}
                          </td>
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            {createdDateStr}
                          </td>
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                            {req.preferred_date || 'TBD'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${badge.bg} ${badge.text}`}>
                              <StatusIcon className="w-3 h-3" />
                              <span>{req.status}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => setActiveRequest(req)}
                              className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 transition-colors inline-flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Details</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Request Details Drawer / Modal */}
      {activeRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base font-bold text-slate-900">
                  Request Manifest #{activeRequest.id}
                </h3>
              </div>
              <button
                onClick={() => setActiveRequest(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stepper Timeline */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3">
                Dispatch Lifecycle Status
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className={`p-2 rounded-lg font-semibold ${
                  activeRequest.status !== 'cancelled' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                }`}>
                  1. Lodged
                </div>
                <div className={`p-2 rounded-lg font-semibold ${
                  ['scheduled', 'in_progress', 'completed'].includes(activeRequest.status)
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  2. Scheduled
                </div>
                <div className={`p-2 rounded-lg font-semibold ${
                  ['in_progress', 'completed'].includes(activeRequest.status)
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  3. In Transit
                </div>
                <div className={`p-2 rounded-lg font-semibold ${
                  activeRequest.status === 'completed'
                    ? 'bg-emerald-200 text-emerald-900'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  4. Disposed
                </div>
              </div>
            </div>

            {/* Request Attributes */}
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500">Request Type:</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5 flex items-center gap-1.5">
                    {activeRequest.request_type === 'hazard_report' && (
                      <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{REQUEST_TYPE_LABELS[activeRequest.request_type] || activeRequest.request_type}</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400 mt-0.5">({activeRequest.request_type})</div>
                </div>
                <div>
                  <span className="text-slate-500">Waste Category:</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{activeRequest.waste_category}</div>
                </div>
              </div>

              <div>
                <span className="text-slate-500">Description:</span>
                <div className="p-3 bg-slate-50 rounded-lg text-slate-800 mt-1 leading-relaxed whitespace-pre-wrap">
                  {activeRequest.description}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500">Preferred Pickup Date:</span>
                  <div className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{activeRequest.preferred_date || 'Unspecified'}</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500">Submission Timestamp:</span>
                  <div className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{new Date(activeRequest.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-slate-500">Pickup Address:</span>
                <div className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{activeRequest.address}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-500">Authenticated User ID:</span>
                <div className="font-mono text-[11px] text-slate-700 mt-0.5 bg-slate-50 p-2 rounded border border-slate-200">
                  {activeRequest.user_id}
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              {activeRequest.status === 'pending' || activeRequest.status === 'scheduled' ? (
                <button
                  onClick={() => handleCancelRequest(activeRequest.id)}
                  className="px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  Cancel Request
                </button>
              ) : (
                <div />
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Print Manifest</span>
                </button>
                <button
                  onClick={() => setActiveRequest(null)}
                  className="px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
