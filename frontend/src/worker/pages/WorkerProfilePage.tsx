import React from 'react';
import { 
  UserCheck, 
  ShieldCheck, 
  MapPin, 
  Truck, 
  Phone, 
  LogOut, 
  ArrowLeftRight, 
  Award,
  CheckCircle2,
  AlertTriangle,
  BadgeAlert
} from 'lucide-react';
import { WorkerProfile, WORKER_ROLE_LABELS } from '../../types/waste';
import { useAuth } from '../../context/AuthContext';

interface WorkerProfilePageProps {
  workerProfile: WorkerProfile;
  onSwitchToDisposer: () => void;
  onToggleHazardousEndorsement: () => void;
}

export const WorkerProfilePage: React.FC<WorkerProfilePageProps> = ({
  workerProfile,
  onSwitchToDisposer,
  onToggleHazardousEndorsement,
}) => {
  const { signOut, user } = useAuth();

  return (
    <div className="max-w-md sm:max-w-xl mx-auto px-4 py-5 space-y-6 pb-28 text-xs">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center font-black text-xl shadow-md border-2 border-emerald-500/40">
            {workerProfile.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-slate-900">{workerProfile.name}</h1>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                ACTIVE
              </span>
            </div>
            <p className="text-slate-500 text-xs">{workerProfile.email}</p>
            <div className="text-[11px] font-mono text-slate-400 mt-0.5">
              Badge Number: <strong>#{workerProfile.badge_number}</strong>
            </div>
          </div>
        </div>

        {/* Operational Attributes Grid */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Role:</span>
            <span className="font-bold text-slate-900 mt-0.5 block">
              {WORKER_ROLE_LABELS[workerProfile.worker_role] || workerProfile.worker_role}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Assigned Sector:</span>
            <span className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              <span>{workerProfile.assigned_zone}</span>
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Fleet Vehicle:</span>
            <span className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-slate-500" />
              <span>{workerProfile.vehicle_plate || 'Compactor 104'}</span>
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Contact Phone:</span>
            <span className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-slate-500" />
              <span>{workerProfile.phone || '+1 (555) 019-2834'}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Security Endorsements & Hazardous Certification */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
          <Award className="w-4 h-4 text-emerald-700" />
          <span>Field Endorsements & Security Clearances</span>
        </h2>

        <div className="space-y-3">
          <div className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Municipal Solid Waste Endorsement</span>
              </div>
              <p className="text-[11px] text-slate-500">Authorized for routine dry recyclables, e-waste, and organics</p>
            </div>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
              ACTIVE
            </span>
          </div>

          <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
            workerProfile.is_hazardous_certified
              ? 'bg-emerald-50/50 border-emerald-300'
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="space-y-0.5">
              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                {workerProfile.is_hazardous_certified ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                ) : (
                  <BadgeAlert className="w-4 h-4 text-slate-400" />
                )}
                <span>Hazardous Materials (HAZWOPER) Specialist</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Authorizes claiming suspected chemical hazards and hospital biomedical manifests
              </p>
            </div>
            <button
              onClick={onToggleHazardousEndorsement}
              title="Toggle endorsement for testing certified workflows"
              className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                workerProfile.is_hazardous_certified
                  ? 'bg-emerald-700 text-white border-emerald-800'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {workerProfile.is_hazardous_certified ? 'Certified ✓' : 'Demo Certify'}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-2">
        <button
          onClick={onSwitchToDisposer}
          className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeftRight className="w-4 h-4 text-emerald-400" />
          <span>Switch to Resident / Disposer App</span>
        </button>

        {user && (
          <button
            onClick={() => signOut()}
            className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 border border-rose-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Field Worker</span>
          </button>
        )}
      </div>
    </div>
  );
};
