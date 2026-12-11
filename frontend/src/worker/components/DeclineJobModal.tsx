import React, { useState } from 'react';
import { X, AlertTriangle, Send } from 'lucide-react';
import { WasteRequest } from '../../types/waste';

interface DeclineJobModalProps {
  request: WasteRequest;
  isOpen: boolean;
  onClose: () => void;
  onConfirmDecline: (reason: string) => Promise<void>;
}

export const DeclineJobModal: React.FC<DeclineJobModalProps> = ({
  request,
  isOpen,
  onClose,
  onConfirmDecline,
}) => {
  const [reasonCategory, setReasonCategory] = useState('vehicle_capacity');
  const [customExplanation, setCustomExplanation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const categories: Record<string, string> = {
      vehicle_capacity: 'Payload Exceeded / Truck Compactor Full',
      shift_ended: 'Shift Hours Completed / Returning to Depot',
      equipment_issue: 'Vehicle Mechanical Issue / Breakdown',
      safety_concern: 'Safety Hazard: Contamination Outside Worker Certification',
      route_detour: 'Route Obstruction / Unable to Reach Sector Today',
      other: 'Other Operational Exception',
    };

    const finalReason = `${categories[reasonCategory] || reasonCategory}${customExplanation ? ` - ${customExplanation.trim()}` : ''}`;

    try {
      await onConfirmDecline(finalReason);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to record decline.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold">Decline Assignment</h3>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed">
            Declining Job <strong>#{request.id.slice(0, 8)}</strong> will release it back into the pending dispatch pool so another certified crew can accept it.
          </p>

          {errorMessage && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
              Select Operational Reason *
            </label>
            <select
              value={reasonCategory}
              onChange={(e) => setReasonCategory(e.target.value)}
              className="w-full p-2.5 border border-slate-300 rounded-xl bg-white font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            >
              <option value="vehicle_capacity">Payload Exceeded / Truck Compactor Full</option>
              <option value="shift_ended">Shift Hours Completed / Returning to Depot</option>
              <option value="equipment_issue">Vehicle Mechanical Issue / Breakdown</option>
              <option value="safety_concern">Safety Hazard: Contamination Outside Worker Certification</option>
              <option value="route_detour">Route Obstruction / Unable to Reach Sector Today</option>
              <option value="other">Other Operational Exception</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 uppercase tracking-wider block mb-1">
              Additional Details (Optional)
            </label>
            <textarea
              rows={2}
              value={customExplanation}
              onChange={(e) => setCustomExplanation(e.target.value)}
              placeholder="e.g. Compactor reached 95% capacity at 14:30. Re-routing to transfer station."
              className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-sm flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Releasing Job...' : 'Confirm & Release'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
