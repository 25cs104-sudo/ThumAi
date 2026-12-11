import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Truck, 
  AlertTriangle, 
  CheckCircle2, 
  Filter, 
  Hospital, 
  Building2, 
  Home, 
  ChevronRight,
  Send,
  AlertOctagon
} from 'lucide-react';
import { PageId } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { createWasteRequest } from '../services/supabaseClient';

interface SchedulePageProps {
  onNavigate: (page: PageId) => void;
}

export const SchedulePage: React.FC<SchedulePageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [selectedDay, setSelectedDay] = useState<string>('today');
  const [showMissedModal, setShowMissedModal] = useState(false);
  const [missedForm, setMissedForm] = useState({
    zone: 'Zone A - Green Valley Residential',
    wasteType: 'Dry Recyclables (Blue Bin)',
    date: new Date().toISOString().split('T')[0],
    comment: '',
  });
  const [missedSubmitted, setMissedSubmitted] = useState(false);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const scheduleEvents = [
    {
      id: 'sch-1',
      day: 'Daily',
      category: 'Wet Organic & Food Waste',
      color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      time: '06:30 AM – 09:30 AM',
      zone: 'Zone A - Residential',
      vehicle: 'Compactor Truck #04',
      instructions: 'Keep bins sealed outside the premise gate before 06:30 AM.',
    },
    {
      id: 'sch-2',
      day: 'Tuesday & Friday',
      category: 'Dry Recyclables (Plastic, Paper, Glass)',
      color: 'bg-blue-100 text-blue-800 border-blue-300',
      time: '02:00 PM – 05:00 PM',
      zone: 'Zone A & B',
      vehicle: 'Dual-Compartment Truck #09',
      instructions: 'Rinse cans and bottles. Flatten all cardboard packaging.',
    },
    {
      id: 'sch-3',
      day: 'Twice Daily (11:00 AM & 08:00 PM)',
      category: 'Biomedical & Clinical Pathological',
      color: 'bg-rose-100 text-rose-800 border-rose-300',
      zone: 'Zone C - Healthcare Corridor',
      vehicle: 'Authorized GPS Bio-Carrier #01',
      instructions: 'Pre-weighed color-coded bags with barcode manifests required.',
    },
    {
      id: 'sch-4',
      day: '1st & 3rd Saturday',
      category: 'E-Waste & Domestic Hazardous (Batteries/Bulbs)',
      color: 'bg-amber-100 text-amber-800 border-amber-300',
      time: '10:00 AM – 03:00 PM',
      zone: 'All Municipal Zones',
      vehicle: 'Special Hazardous Carrier #02',
      instructions: 'Tape battery terminals. Wrap tube lights carefully.',
    },
    {
      id: 'sch-5',
      day: 'Wednesday',
      category: 'Commercial Bulk & Corrugated Cartons',
      color: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      time: '08:00 PM – 11:00 PM',
      zone: 'Zone B - Commercial Hub',
      vehicle: 'Heavy Flatbed Fleet #07',
      instructions: 'Ensure loading dock clearance for heavy vehicle.',
    },
  ];

  const handleMissedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMissedSubmitted(true);

    if (user?.id) {
      try {
        await createWasteRequest({
          user_id: user.id,
          request_type: 'missed_pickup',
          waste_category: missedForm.wasteType,
          description: `[MISSED COLLECTION REPORT] Zone: ${missedForm.zone}. ${missedForm.comment}`,
          address: user.address || missedForm.zone,
          preferred_date: missedForm.date,
          status: 'pending',
        });
      } catch (err) {
        console.warn('Failed to insert missed pickup to database:', err);
      }
    }

    setTimeout(() => {
      setMissedSubmitted(false);
      setShowMissedModal(false);
      setMissedForm({
        zone: 'Zone A - Green Valley Residential',
        wasteType: 'Dry Recyclables (Blue Bin)',
        date: new Date().toISOString().split('T')[0],
        comment: '',
      });
    }, 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="w-7 h-7 text-emerald-700" />
            <span>Zone Collection Schedule</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Weekly route manifests, neighborhood zones, and missed pickup dispatch protocols.
          </p>
        </div>

        <button
          onClick={() => setShowMissedModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
        >
          <AlertOctagon className="w-4 h-4" />
          <span>Report Missed Collection</span>
        </button>
      </div>

      {/* Zone Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setSelectedZone(selectedZone === 'Zone A - Residential' ? 'all' : 'Zone A - Residential')}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedZone === 'Zone A - Residential'
              ? 'bg-emerald-50 border-emerald-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Home className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Zone A: Residential</div>
              <div className="text-[11px] text-slate-500">Houses, Villas & Apartments</div>
            </div>
          </div>
          <div className="text-xs text-slate-600">Daily wet compost + Tue/Fri recyclables.</div>
        </button>

        <button
          onClick={() => setSelectedZone(selectedZone === 'Zone B - Commercial Hub' ? 'all' : 'Zone B - Commercial Hub')}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedZone === 'Zone B - Commercial Hub'
              ? 'bg-blue-50 border-blue-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Zone B: Commercial & Tech</div>
              <div className="text-[11px] text-slate-500">Offices, Malls & Retail</div>
            </div>
          </div>
          <div className="text-xs text-slate-600">High-volume evening compaction routes.</div>
        </button>

        <button
          onClick={() => setSelectedZone(selectedZone === 'Zone C - Healthcare Corridor' ? 'all' : 'Zone C - Healthcare Corridor')}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedZone === 'Zone C - Healthcare Corridor'
              ? 'bg-rose-50 border-rose-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-800 flex items-center justify-center">
              <Hospital className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Zone C: Healthcare Corridor</div>
              <div className="text-[11px] text-slate-500">Hospitals, Clinics & Labs</div>
            </div>
          </div>
          <div className="text-xs text-slate-600">Twice-daily strict biohazard incinerator transit.</div>
        </button>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Active Route Manifests {selectedZone !== 'all' ? `(${selectedZone})` : '(All Zones)'}
        </h2>

        <div className="grid grid-cols-1 gap-4">
          {scheduleEvents
            .filter((ev) => selectedZone === 'all' || ev.zone.includes(selectedZone.split(' - ')[0]))
            .map((ev) => (
              <div
                key={ev.id}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${ev.color}`}>
                      {ev.category}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{ev.time}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{ev.day}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{ev.instructions}</p>

                  <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-1">
                    <span className="flex items-center gap-1 font-medium text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{ev.zone}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium text-slate-700">
                      <Truck className="w-3.5 h-3.5 text-slate-400" />
                      <span>{ev.vehicle}</span>
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0">
                  <button
                    onClick={() => onNavigate('pickup')}
                    className="px-4 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 rounded-lg text-xs font-bold transition-colors"
                  >
                    Request Custom Slot
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Missed Collection Modal */}
      {showMissedModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertOctagon className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">Report Missed Collection</h3>
              </div>
              <button
                onClick={() => setShowMissedModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            {missedSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-900">Missed Route Alert Lodged!</h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Fleet supervisor has been alerted. Backup sweeper or afternoon routing assigned.
                </p>
              </div>
            ) : (
              <form onSubmit={handleMissedSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Select Zone</label>
                  <select
                    value={missedForm.zone}
                    onChange={(e) => setMissedForm({ ...missedForm, zone: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option>Zone A - Green Valley Residential</option>
                    <option>Zone B - Commercial Hub / Tech Park</option>
                    <option>Zone C - Healthcare & Hospital Corridor</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Missed Waste Stream</label>
                  <select
                    value={missedForm.wasteType}
                    onChange={(e) => setMissedForm({ ...missedForm, wasteType: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  >
                    <option>Wet Organic (Green Bin)</option>
                    <option>Dry Recyclables (Blue Bin)</option>
                    <option>Biomedical / Hospital Bin (Red/Yellow)</option>
                    <option>Domestic Hazardous / E-Waste</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Date Missed</label>
                  <input
                    type="date"
                    required
                    value={missedForm.date}
                    onChange={(e) => setMissedForm({ ...missedForm, date: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Details / House Number</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="e.g., Truck did not enter 4th Cross Road; bins still outside gate..."
                    value={missedForm.comment}
                    onChange={(e) => setMissedForm({ ...missedForm, comment: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMissedModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-lg font-bold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Lodge Alert</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
