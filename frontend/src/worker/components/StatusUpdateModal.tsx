import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Truck, 
  Clock, 
  AlertTriangle, 
  MapPin, 
  FileCheck2, 
  Send 
} from 'lucide-react';
import { WasteRequest, RequestStatus } from '../../types/waste';

interface StatusUpdateModalProps {
  request: WasteRequest;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (newStatus: RequestStatus, notes?: string) => Promise<void>;
  onReportFailed: (reason: string, notes?: string) => Promise<void>;
}

export const StatusUpdateModal: React.FC<StatusUpdateModalProps> = ({
  request,
  isOpen,
  onClose,
  onUpdateStatus,
  onReportFailed,
}) => {
  const [selectedAction, setSelectedAction] = useState<'in_progress' | 'completed' | 'failed'>('in_progress');
  const [operationalNotes, setOperationalNotes] = useState('');
  const [failureReason, setFailureReason] = useState('access_blocked');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (selectedAction === 'failed') {
        const failureLabels: Record<string, string> = {
          access_blocked: 'Premises Access Blocked / Locked Gate',
          resident_absent: 'Resident Absent / Waste Not Placed for Pickup',
          hazardous_mismatch: 'Safety Violation: Unsegregated Hazardous Contamination',
          oversized_load: 'Oversized Waste Exceeds Vehicle Capacity',
          weather_hazard: 'Severe Weather / Route Road Closure',
        };
        const reasonText = failureLabels[failureReason] || failureReason;
        await onReportFailed(reasonText, operationalNotes.trim());
      } else {
        await onUpdateStatus(selectedAction, operationalNotes.trim());
      }
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update collection status in database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold tracking-tight">Update Collection Status</h3>
              <p className="text-[11px] text-slate-400 font-mono">Job #{request.id.slice(0, 8)}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>{errorMessage}</div>
            </div>
          )}

          {/* Action Selector */}
          <div className="space-y-2">
            <label className="font-bold text-slate-700 uppercase tracking-wider block">
              Choose Lifecycle Milestone:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedAction('in_progress')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedAction === 'in_progress'
                    ? 'border-purple-600 bg-purple-50 text-purple-900 font-bold ring-2 ring-purple-600'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="text-sm">🚚 In Transit</div>
                <div className="text-[10px] text-slate-500 mt-1 font-normal">En route to location</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAction('completed')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedAction === 'completed'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-600'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="text-sm">✅ Collected</div>
                <div className="text-[10px] text-slate-500 mt-1 font-normal">Loaded & manifested</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedAction('failed')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedAction === 'failed'
                    ? 'border-rose-600 bg-rose-50 text-rose-900 font-bold ring-2 ring-rose-600'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="text-sm">⚠️ Missed / Failed</div>
                <div className="text-[10px] text-slate-500 mt-1 font-normal">Collection obstructed</div>
              </button>
            </div>
          </div>

          {/* Failure Reason if Failed is selected */}
          {selectedAction === 'failed' && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
              <label className="font-bold text-rose-950 uppercase tracking-wider block">
                Reason for Failed Collection *
              </label>
              <select
                value={failureReason}
                onChange={(e) => setFailureReason(e.target.value)}
                className="w-full p-2 border border-rose-300 rounded-lg text-xs bg-white text-rose-950 font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="access_blocked">Premises Access Blocked / Locked Gate</option>
                <option value="resident_absent">Resident Absent / Waste Not Placed Out</option>
                <option value="hazardous_mismatch">Safety Violation: Unsegregated Hazardous Contamination</option>
                <option value="oversized_load">Oversized Waste Exceeds Vehicle Capacity</option>
                <option value="weather_hazard">Severe Weather / Route Road Closure</option>
              </select>
            </div>
          )}

          {/* Operational Notes */}
          <div>
            <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
              Field Dispatch Notes (Timestamped)
            </label>
            <textarea
              rows={3}
              value={operationalNotes}
              onChange={(e) => setOperationalNotes(e.target.value)}
              placeholder="e.g. Unit 4B collected, bin disinfected. 2 bags loaded into compactor."
              className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs leading-relaxed"
            />
          </div>

          {/* Modal Actions */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-2.5 rounded-xl text-white font-bold shadow-sm transition-all flex items-center gap-1.5 ${
                selectedAction === 'failed'
                  ? 'bg-rose-700 hover:bg-rose-800'
                  : 'bg-emerald-700 hover:bg-emerald-800'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Updating Database...' : 'Confirm Status Update'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
