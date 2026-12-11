import React from 'react';
import { 
  Truck, 
  ListTodo, 
  Layers, 
  AlertOctagon, 
  UserCheck, 
  ArrowLeftRight,
  ShieldCheck,
  Radio,
  MapPin
} from 'lucide-react';
import { WorkerProfile } from '../../types/waste';

export type WorkerPageId = 'jobs' | 'pool' | 'safety' | 'profile';

interface WorkerNavbarProps {
  currentPage: WorkerPageId;
  onNavigate: (page: WorkerPageId) => void;
  workerProfile: WorkerProfile;
  activeJobCount: number;
  safetyAlertCount: number;
  onSwitchToDisposer: () => void;
}

export const WorkerNavbar: React.FC<WorkerNavbarProps> = ({
  currentPage,
  onNavigate,
  workerProfile,
  activeJobCount,
  safetyAlertCount,
  onSwitchToDisposer,
}) => {
  return (
    <>
      {/* Top Field Operations Header */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm font-bold">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-sm text-white flex items-center gap-1.5">
                  ThumAi <span className="text-emerald-400 font-mono text-xs uppercase bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">FIELD OPS</span>
                </span>
                <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                  LIVE
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1 font-medium">
                  <MapPin className="w-3 h-3 text-emerald-500" />
                  {workerProfile.assigned_zone}
                </span>
                <span>•</span>
                <span className="font-mono text-slate-300">#{workerProfile.badge_number}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch to Disposer Portal */}
            <button
              onClick={onSwitchToDisposer}
              title="Switch to Resident / Disposer Portal"
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Disposer Portal</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile-First Bottom Navigation Bar (Persistent on Field Devices) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900 border-t border-slate-800 shadow-2xl safe-area-inset-bottom">
        <div className="max-w-md mx-auto grid grid-cols-4 h-16">
          {/* Active Jobs */}
          <button
            onClick={() => onNavigate('jobs')}
            className={`flex flex-col items-center justify-center relative transition-colors ${
              currentPage === 'jobs' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <ListTodo className="w-5 h-5" />
              {activeJobCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-emerald-500 text-slate-950 text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                  {activeJobCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold mt-1">My Jobs</span>
          </button>

          {/* Available Work Pool */}
          <button
            onClick={() => onNavigate('pool')}
            className={`flex flex-col items-center justify-center transition-colors ${
              currentPage === 'pool' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-1">Work Pool</span>
          </button>

          {/* Safety Alerts */}
          <button
            onClick={() => onNavigate('safety')}
            className={`flex flex-col items-center justify-center relative transition-colors ${
              currentPage === 'safety' ? 'text-rose-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <AlertOctagon className="w-5 h-5 text-rose-500" />
              {safetyAlertCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                  {safetyAlertCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold mt-1">Safety Alerts</span>
          </button>

          {/* Worker Profile */}
          <button
            onClick={() => onNavigate('profile')}
            className={`flex flex-col items-center justify-center transition-colors ${
              currentPage === 'profile' ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-1">Profile</span>
          </button>
        </div>
      </nav>
    </>
  );
};
