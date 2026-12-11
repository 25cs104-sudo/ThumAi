import React from 'react';
import { 
  Truck, 
  Clock, 
  CheckCircle2, 
  AlertOctagon, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  Layers, 
  RefreshCw,
  Eye,
  ShieldAlert,
  Hospital
} from 'lucide-react';
import { WasteAssignment, WasteRequest, WorkerProfile, REQUEST_TYPE_LABELS } from '../../types/waste';
import { WorkerPageId } from '../components/WorkerNavbar';

interface WorkerDashboardPageProps {
  workerProfile: WorkerProfile;
  assignedJobs: WasteAssignment[];
  availablePool: WasteRequest[];
  safetyAlerts: WasteRequest[];
  isLoading: boolean;
  onRefresh: () => void;
  onSelectJob: (request: WasteRequest) => void;
  onNavigate: (page: WorkerPageId) => void;
  onOpenStatusModal: (request: WasteRequest) => void;
}

export const WorkerDashboardPage: React.FC<WorkerDashboardPageProps> = ({
  workerProfile,
  assignedJobs,
  availablePool,
  safetyAlerts,
  isLoading,
  onRefresh,
  onSelectJob,
  onNavigate,
  onOpenStatusModal,
}) => {
  const activeJobs = assignedJobs.filter(
    (a) => a.assignment_status !== 'completed' && a.assignment_status !== 'declined' && a.assignment_status !== 'failed'
  );
  const completedJobs = assignedJobs.filter((a) => a.assignment_status === 'completed');

  return (
    <div className="max-w-md sm:max-w-4xl mx-auto px-4 py-5 space-y-6 pb-24">
      {/* Worker Greeting & Shift Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5 rounded-2xl shadow-sm border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded border border-emerald-500/30">
              ON DUTY
            </span>
            <span className="text-xs text-slate-400">{workerProfile.vehicle_plate || 'Compactor 104'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold mt-1">
            Hello, {workerProfile.name}
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Zone: <strong className="text-white">{workerProfile.assigned_zone}</strong> • Badge #{workerProfile.badge_number}
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="self-start sm:self-auto px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Sync Database</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Active Jobs */}
        <div 
          onClick={() => onNavigate('jobs')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-emerald-500 transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>My Active Jobs</span>
            <Truck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {activeJobs.length}
          </div>
          <span className="text-[10px] text-emerald-700 font-medium">Assigned to you</span>
        </div>

        {/* Work Pool Pending */}
        <div 
          onClick={() => onNavigate('pool')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-emerald-500 transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Available Pool</span>
            <Layers className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {availablePool.length}
          </div>
          <span className="text-[10px] text-sky-700 font-medium">Claimable in zone</span>
        </div>

        {/* Completed Today */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {completedJobs.length}
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Shift total</span>
        </div>

        {/* High-Risk Safety Tasks */}
        <div 
          onClick={() => onNavigate('safety')}
          className="bg-white p-4 rounded-2xl border border-rose-200 shadow-xs cursor-pointer hover:border-rose-400 transition-all bg-rose-50/20"
        >
          <div className="flex items-center justify-between text-rose-800 text-xs font-semibold">
            <span>Safety Alerts</span>
            <AlertOctagon className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-900 mt-2">
            {safetyAlerts.length}
          </div>
          <span className="text-[10px] text-rose-700 font-medium">Hazards & Clinical</span>
        </div>
      </div>

      {/* Primary Active Assigned Jobs Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
            <span>Assigned Tasks for Today</span>
            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full text-xs font-bold font-mono">
              {activeJobs.length}
            </span>
          </h2>
          {activeJobs.length > 0 && (
            <span className="text-[11px] text-emerald-700 font-semibold">Tap to update status</span>
          )}
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-500 space-y-2 bg-white rounded-2xl border border-slate-200">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-600" />
            <div>Syncing dispatch manifest from database...</div>
          </div>
        ) : activeJobs.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">No Active Jobs Assigned</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Your queue is clear. Claim pending routine requests from the work pool to begin collections.
              </p>
            </div>
            <button
              onClick={() => onNavigate('pool')}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors inline-flex items-center gap-1.5"
            >
              <span>View Available Work Pool ({availablePool.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeJobs.map((assignment) => {
              const req = assignment.request;
              if (!req) return null;
              const isHazardous = req.request_type === 'hazard_report';
              const isBio = req.waste_category.includes('Biomedical');

              return (
                <div
                  key={assignment.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3 hover:border-emerald-500 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                          isHazardous
                            ? 'bg-rose-50 text-rose-800 border-rose-300'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        }`}>
                          {REQUEST_TYPE_LABELS[req.request_type] || req.request_type}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">#{req.id.slice(0, 8)}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1 flex items-center gap-1.5">
                        {isBio && <Hospital className="w-4 h-4 text-rose-600 shrink-0" />}
                        <span>{req.waste_category}</span>
                      </h3>
                    </div>

                    <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200">
                      {req.status}
                    </span>
                  </div>

                  {/* Location Address */}
                  <div className="flex items-start gap-1.5 text-xs text-slate-700 font-semibold bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span className="leading-tight">{req.address}</span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {req.description}
                  </p>

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onSelectJob(req)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>

                    <button
                      onClick={() => onOpenStatusModal(req)}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Update Status</span>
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
