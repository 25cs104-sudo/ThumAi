import React, { useState } from 'react';
import { 
  Truck, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar, 
  MapPin, 
  Hospital, 
  Sparkles, 
  ArrowRight,
  Database,
  Lock,
  User as UserIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RequestType, WasteCategory, WasteRequest, REQUEST_TYPE_LABELS } from '../types/waste';
import { createWasteRequest } from '../services/supabaseClient';
import { PageId } from '../components/Navbar';

interface PickupRequestPageProps {
  onNavigate: (page: PageId) => void;
  prefillCategory?: WasteCategory;
  prefillDescription?: string;
  prefillHazardFlag?: boolean;
}

export const PickupRequestPage: React.FC<PickupRequestPageProps> = ({ 
  onNavigate, 
  prefillCategory, 
  prefillDescription,
  prefillHazardFlag
}) => {
  const { user, isAuthenticated } = useAuth();

  const [requestType, setRequestType] = useState<RequestType>(() => {
    if (prefillHazardFlag) return 'hazard_report';
    return 'routine_pickup';
  });

  const [wasteCategory, setWasteCategory] = useState<WasteCategory>(() => {
    if (prefillCategory) return prefillCategory;
    if (user?.role === 'hospital_staff') return 'Biomedical / Infectious';
    return 'Dry Recyclable';
  });

  const [description, setDescription] = useState(prefillDescription || '');
  const [address, setAddress] = useState(user?.address || '');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().split('T')[0];
  });
  const [biohazardConfirmed, setBiohazardConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<WasteRequest | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Tomorrow's date string for min date attribute
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const isBiomedical = wasteCategory === 'Biomedical / Infectious' || user?.role === 'hospital_staff';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isAuthenticated || !user) {
      setErrorMessage('Authentication Required: Please sign in or register to submit a waste request.');
      return;
    }

    if (isBiomedical && !biohazardConfirmed) {
      setErrorMessage('Biomedical safety confirmation is required before routing to specialized clinical handling.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Direct insertion reusing existing public.waste_requests table schema:
      // id, user_id, request_type, waste_category, description, address, preferred_date, status, created_at, updated_at
      const result = await createWasteRequest({
        user_id: user.id, // Authenticated user ID (auth.uid())
        request_type: requestType, // 'routine_pickup' | 'missed_pickup' | 'service_complaint' | 'hazard_report'
        waste_category: wasteCategory,
        description: description.trim(),
        address: address.trim(),
        preferred_date: preferredDate,
        status: 'pending',
      });

      if (result.success && result.data) {
        setSubmitSuccess(result.data);
      } else {
        setErrorMessage(result.error || 'Failed to submit waste request to Supabase.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred while saving the request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-emerald-700">Dashboard</button>
        <span>/</span>
        <span className="text-slate-800 font-semibold">Request Waste Pickup</span>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-900 to-emerald-950 text-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-800/80 text-emerald-300 text-xs font-semibold mb-2">
                <Truck className="w-3.5 h-3.5" />
                <span>Municipal & Specialized Fleet Manifest</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Schedule a Waste Pickup
              </h1>
              <p className="text-xs sm:text-sm text-emerald-200/80 mt-1">
                Your request is inserted directly into the <code className="bg-emerald-800/60 px-1 py-0.5 rounded text-emerald-200">public.waste_requests</code> table using your authenticated user ID.
              </p>
            </div>
          </div>
        </div>

        {/* AI Pre-fill Badge if available */}
        {prefillCategory && (
          <div className="bg-emerald-50 border-b border-emerald-200 p-3.5 px-6 sm:px-8 text-xs text-emerald-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Pre-filled from recent <strong>YOLO AI Hazard Scan</strong>. You can modify any field prior to dispatch.
            </span>
          </div>
        )}

        {/* Unauthenticated Protection Warning Banner */}
        {!isAuthenticated && (
          <div className="m-6 p-4 bg-amber-50 border-2 border-amber-300 rounded-xl text-xs text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-amber-900">Authentication Required</div>
                <div className="text-amber-800 mt-0.5">
                  You must be signed in with your Supabase account to submit a waste request. Row Level Security requires an authenticated user ID.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('welcome')}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold shrink-0 transition-colors shadow-sm"
            >
              Sign In / Register
            </button>
          </div>
        )}

        {submitSuccess ? (
          /* Submission Success State */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-900">Pickup Request Successfully Saved!</h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                Request <strong className="font-mono text-emerald-800">#{submitSuccess.id}</strong> has been assigned status <strong>pending</strong> in <code className="font-mono text-emerald-800">public.waste_requests</code>.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs max-w-lg mx-auto text-left space-y-2">
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Destination Table:</span>
                <span className="font-mono text-slate-800">public.waste_requests</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Authenticated User ID:</span>
                <span className="font-mono text-slate-800 truncate max-w-[240px]">{submitSuccess.user_id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Request Type:</span>
                <span className="font-semibold text-slate-800">
                  {REQUEST_TYPE_LABELS[submitSuccess.request_type] || submitSuccess.request_type}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Category:</span>
                <span className="font-semibold text-slate-800">{submitSuccess.waste_category}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200">
                <span className="text-slate-500">Preferred Date:</span>
                <span className="font-semibold text-slate-800">{submitSuccess.preferred_date}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Pickup Address:</span>
                <span className="font-semibold text-slate-800 truncate max-w-[240px]">{submitSuccess.address}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={() => onNavigate('reports')}
                className="w-full sm:w-auto px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow transition-colors flex items-center justify-center gap-2"
              >
                <span>Track in My Reports</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setSubmitSuccess(null);
                  setDescription('');
                }}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          /* Pickup Request Form */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {errorMessage && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Request Type - Schema Allowed Values Only */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Request Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as RequestType)}
                  className="w-full p-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white font-medium"
                >
                  <option value="routine_pickup">Routine Scheduled Pickup (routine_pickup)</option>
                  <option value="missed_pickup">Missed Pickup Report (missed_pickup)</option>
                  <option value="service_complaint">Service Complaint (service_complaint)</option>
                  <option value="hazard_report">Hazardous Waste Report (hazard_report)</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">Conforms strictly to allowed schema values in public.waste_requests.</p>
              </div>

              {/* Waste Category */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Waste Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={wasteCategory}
                  onChange={(e) => setWasteCategory(e.target.value as WasteCategory)}
                  className="w-full p-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white font-medium"
                >
                  <option value="Dry Recyclable">Dry Recyclable (Paper, Clean Plastic, Glass, Metal)</option>
                  <option value="Wet Organic / Food">Wet Organic / Food Composting</option>
                  <option value="E-Waste">E-Waste (Electronics, Circuit Boards, Batteries)</option>
                  <option value="Biomedical / Infectious">Biomedical / Infectious (Pathological, Syringes, Swabs)</option>
                  <option value="Hazardous Chemical">Hazardous Chemical (Solvents, Paints, Pesticides)</option>
                  <option value="Construction & Demolition">Construction & Demolition Rubble</option>
                  <option value="General Waste">General Domestic Residual</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">Material stream classification for fleet segregation.</p>
              </div>
            </div>

            {/* Biomedical Safety Directive Warning */}
            {isBiomedical && (
              <div className="p-4 bg-rose-50 rounded-xl border-2 border-rose-300 space-y-3">
                <div className="flex items-start gap-3">
                  <Hospital className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-rose-950 uppercase tracking-wider">
                      Authorized Hospital Biomedical Waste Handling Required
                    </h4>
                    <p className="text-xs text-rose-900 mt-1 leading-relaxed">
                      This consignment will bypass standard municipal landfills and transfer stations. It will be routed under legal manifest to an authorized Common Bio-medical Waste Treatment Facility (CBWTF).
                    </p>
                  </div>
                </div>

                <div className="border-t border-rose-200 pt-3">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-rose-950 font-medium">
                    <input
                      type="checkbox"
                      required
                      checked={biohazardConfirmed}
                      onChange={(e) => setBiohazardConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                    />
                    <span>
                      I certify that all biological, surgical, or infectious items are sealed in puncture-resistant, labeled biohazard containers and ready for certified chain-of-custody pickup.
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Item Description & Quantities <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Example: 4 boxes of corrugated cardboard and 2 sacks of rinsed PET bottles ready by front gate..."
                className="w-full p-3 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                <span>Provide approximate volume, bag counts, or weight.</span>
                <button
                  type="button"
                  onClick={() => onNavigate('hazard')}
                  className="text-emerald-700 hover:underline font-semibold"
                >
                  Unsure? Scan items with AI YOLO
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Preferred Date */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Preferred Pickup Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                  <input
                    type="date"
                    required
                    min={tomorrowStr}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white font-medium"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Earliest collection slot is next operational morning.</p>
              </div>

              {/* Authenticated User ID */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Authenticated User Account
                </label>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-2 truncate">
                    <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate font-mono text-[11px]">
                      {user ? `${user.email} (${user.id.slice(0, 8)}...)` : 'Not Signed In'}
                    </span>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    isAuthenticated ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {isAuthenticated ? 'Authenticated' : 'Sign-in required'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Passed to <code className="font-mono">user_id</code> column to satisfy Supabase Row Level Security.
                </p>
              </div>
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Pickup Location Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address, building, floor/door number, landmark..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  Writes to <code className="font-mono text-emerald-800">public.waste_requests</code> table via Supabase client
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isAuthenticated}
                className="w-full sm:w-auto px-8 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Inserting into Supabase...</span>
                  </>
                ) : (
                  <>
                    <Truck className="w-4 h-4" />
                    <span>Confirm & Schedule Dispatch</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
