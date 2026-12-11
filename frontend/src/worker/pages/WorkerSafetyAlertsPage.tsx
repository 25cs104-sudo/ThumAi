import React from 'react';
import { 
  AlertOctagon, 
  Hospital, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Eye, 
  Info,
  Calendar,
  Truck
} from 'lucide-react';
import { WasteRequest, WorkerProfile, REQUEST_TYPE_LABELS } from '../../types/waste';

interface WorkerSafetyAlertsPageProps {
  safetyAlerts: WasteRequest[];
  workerProfile: WorkerProfile;
  isLoading: boolean;
  onSelectJob: (request: WasteRequest) => void;
}

export const WorkerSafetyAlertsPage: React.FC<WorkerSafetyAlertsPageProps> = ({
  safetyAlerts,
  workerProfile,
  isLoading,
  onSelectJob,
}) => {
  return (
    <div className="max-w-md sm:max-w-4xl mx-auto px-4 py-5 space-y-6 pb-24 text-xs">
      {/* Safety Protocol Banner */}
      <div className="p-5 bg-rose-950 text-white rounded-2xl shadow-sm border border-rose-800 space-y-3">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-md bg-rose-500 text-white">
            <AlertOctagon className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight">
              Hazardous & Biomedical Safety Alerts
            </h1>
            <p className="text-[11px] text-rose-200">
              Active incident flags requiring specialized containment and certified routing.
            </p>
          </div>
        </div>

        {/* Worker Certification Status */}
        <div className="p-3 bg-rose-900/60 rounded-xl border border-rose-800/80 flex items-center justify-between text-xs">
          <div>
            <span className="text-rose-300 block text-[10px] uppercase font-bold tracking-wider">
              Your Endorsement:
            </span>
            <div className="font-extrabold text-white">
              {workerProfile.is_hazardous_certified 
                ? 'Certified Hazardous Materials Specialist' 
                : 'Standard Sanitation Crew (Non-Hazardous)'
              }
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
            workerProfile.is_hazardous_certified
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
          }`}>
            {workerProfile.is_hazardous_certified ? 'Certified' : 'Restricted'}
          </span>
        </div>
      </div>

      {/* Hospital Protocol Directives */}
      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-300 text-amber-950 space-y-2">
        <div className="font-bold flex items-center gap-1.5 text-amber-900 text-xs uppercase tracking-wider">
          <Hospital className="w-4 h-4 text-amber-700" />
          <span>Biomedical Manifest Rules</span>
        </div>
        <p className="leading-relaxed text-xs">
          Never compact hospital anatomical waste, syringes, or laboratory vials in standard municipal rear-loaders. Such collections must be transported exclusively under barcode manifest to designated high-temperature incinerators or autoclaves.
        </p>
      </div>

      {/* Safety Alerts Feed */}
      <div className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center justify-between">
          <span>Active Flagged Incidents</span>
          <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full text-xs font-mono font-bold">
            {safetyAlerts.length}
          </span>
        </h2>

        {safetyAlerts.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">No Hazardous Incidents Active</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No high-risk chemical spills, sharps, or clinical biomedical reports are currently unhandled in your zone.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {safetyAlerts.map((req) => {
              const isBio = req.waste_category.includes('Biomedical');

              return (
                <div
                  key={req.id}
                  className="bg-white rounded-2xl border-2 border-rose-200 hover:border-rose-400 p-4 space-y-3 shadow-xs transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300">
                          {REQUEST_TYPE_LABELS[req.request_type] || req.request_type}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">#{req.id.slice(0, 8)}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1 flex items-center gap-1.5">
                        {isBio && <Hospital className="w-4 h-4 text-rose-600 shrink-0" />}
                        <span>{req.waste_category}</span>
                      </h3>
                    </div>

                    <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                      {req.status}
                    </span>
                  </div>

                  {/* Location Address */}
                  <div className="flex items-start gap-1.5 text-xs text-slate-800 font-semibold bg-rose-50/60 p-2.5 rounded-xl border border-rose-100">
                    <MapPin className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    <span>{req.address}</span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                    {req.description}
                  </p>

                  {/* Inspect Details Action */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{req.preferred_date || 'Urgent Response'}</span>
                    </span>

                    <button
                      onClick={() => onSelectJob(req)}
                      className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Manifest</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
