import React from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Clock, 
  Truck, 
  AlertOctagon, 
  Hospital, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Navigation, 
  Phone, 
  ShieldCheck,
  Send,
  User
} from 'lucide-react';
import { WasteRequest, WorkerProfile, REQUEST_TYPE_LABELS } from '../../types/waste';

interface WorkerJobDetailsPageProps {
  request: WasteRequest;
  workerProfile: WorkerProfile;
  isAssignedToCurrentWorker: boolean;
  onBack: () => void;
  onOpenStatusModal: () => void;
  onOpenDeclineModal: () => void;
  onClaimJob: () => Promise<void>;
  isClaiming: boolean;
}

export const WorkerJobDetailsPage: React.FC<WorkerJobDetailsPageProps> = ({
  request,
  workerProfile,
  isAssignedToCurrentWorker,
  onBack,
  onOpenStatusModal,
  onOpenDeclineModal,
  onClaimJob,
  isClaiming,
}) => {
  const isHazardous = request.request_type === 'hazard_report' || 
                      request.waste_category.toLowerCase().includes('hazardous');
  const isBiomedical = request.waste_category.toLowerCase().includes('biomedical');

  // Can the current worker claim this job?
  const canClaim = !isHazardous && !isBiomedical || workerProfile.is_hazardous_certified;

  return (
    <div className="max-w-md sm:max-w-2xl mx-auto px-4 py-5 space-y-6 pb-28 text-xs">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Queue</span>
      </button>

      {/* Main Job Manifest Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-5 p-5 sm:p-6">
        {/* Header Badges */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded border shadow-xs ${
                isHazardous || isBiomedical
                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300'
              }`}>
                {REQUEST_TYPE_LABELS[request.request_type] || request.request_type}
              </span>
              <span className="font-mono text-slate-400">#{request.id.slice(0, 8)}</span>
            </div>
            <h1 className="text-xl font-black text-slate-900 mt-1.5 flex items-center gap-1.5">
              {isBiomedical && <Hospital className="w-5 h-5 text-rose-600 shrink-0" />}
              <span>{request.waste_category}</span>
            </h1>
          </div>

          <span className="text-[11px] font-bold uppercase px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-300">
            {request.status}
          </span>
        </div>

        {/* Safety Alert Warning Banner */}
        {(isHazardous || isBiomedical) && (
          <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-xl space-y-2 text-rose-950">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-rose-900">
              <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Safety Protocol Alert: Suspected Hazardous Material</span>
            </div>
            <p className="leading-relaxed">
              {isBiomedical 
                ? 'CRITICAL BIOMEDICAL RESTRICTION: Hospital clinical waste (sharps, anatomical waste, blood vials) is strictly barred from domestic compactors. Must be routed in approved rigid color-coded containers for certified CBWTF treatment.'
                : 'CAUTION: Potential sharp instruments, chemicals, or unclassified toxic waste. Wear puncture-resistant PPE and avoid loose handling.'
              }
            </p>
            {!workerProfile.is_hazardous_certified && (
              <div className="p-2 bg-white rounded-lg border border-rose-200 font-bold text-rose-800 text-[11px]">
                ⚠️ Your profile lacks Certified Hazardous Specialist endorsement. Ordinary workers cannot collect this item.
              </div>
            )}
          </div>
        )}

        {/* Location & Navigation */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Collection Location
          </div>
          <div className="flex items-start gap-2 text-slate-900 font-bold text-sm">
            <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span className="leading-snug">{request.address}</span>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(request.address)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs transition-colors shadow-xs"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Launch Navigation (Google Maps)</span>
            </a>
          </div>
        </div>

        {/* Description & Operational Finding */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Operational Description & Preliminary YOLO AI Findings
          </div>
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 leading-relaxed whitespace-pre-wrap font-medium">
            {request.description}
          </div>
        </div>

        {/* Key Dates */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60">
            <span className="text-slate-500 block">Preferred Date:</span>
            <div className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{request.preferred_date || 'Unspecified'}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60">
            <span className="text-slate-500 block">Lodged Timestamp:</span>
            <div className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{new Date(request.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Field Actions Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
        {isAssignedToCurrentWorker ? (
          <>
            <button
              onClick={onOpenStatusModal}
              className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold rounded-xl text-sm shadow transition-all flex items-center justify-center gap-2"
            >
              <Truck className="w-4 h-4" />
              <span>Update Collection Status</span>
            </button>

            <button
              onClick={onOpenDeclineModal}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <XCircle className="w-4 h-4 text-amber-600" />
              <span>Decline Job & Release to Pool</span>
            </button>
          </>
        ) : request.status === 'pending' ? (
          <button
            onClick={onClaimJob}
            disabled={!canClaim || isClaiming}
            className={`w-full py-3.5 text-white font-extrabold rounded-xl text-sm shadow transition-all flex items-center justify-center gap-2 ${
              canClaim
                ? 'bg-emerald-700 hover:bg-emerald-800'
                : 'bg-slate-400 cursor-not-allowed'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {isClaiming
                ? 'Claiming Assignment in Supabase...'
                : canClaim
                ? 'Claim & Accept Job'
                : 'Requires Certified Hazardous Specialist'}
            </span>
          </button>
        ) : (
          <div className="p-3 bg-slate-50 rounded-xl text-center text-slate-500 text-xs">
            Job is currently {request.status}. No field actions available.
          </div>
        )}
      </div>
    </div>
  );
};
