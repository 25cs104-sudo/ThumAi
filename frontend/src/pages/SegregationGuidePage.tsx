import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Check, 
  X, 
  AlertTriangle, 
  Hospital, 
  ShieldAlert, 
  Sparkles,
  ArrowRight,
  Info,
  HelpCircle
} from 'lucide-react';
import { PageId } from '../components/Navbar';

interface SegregationGuidePageProps {
  onNavigate: (page: PageId) => void;
}

interface WasteItemGuide {
  item: string;
  bin: 'Green (Wet/Compost)' | 'Blue (Dry/Recyclable)' | 'Yellow/Red (Biomedical/Hazard)' | 'Black (Residual/Sanitary)';
  binColor: string;
  howToPrepare: string;
  hazardRisk: 'Low' | 'Medium' | 'High';
  isBiomedical?: boolean;
}

export const SegregationGuidePage: React.FC<SegregationGuidePageProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'universal' | 'hospital'>('universal');

  const guideItems: WasteItemGuide[] = [
    {
      item: 'Plastic PET Water & Soda Bottles',
      bin: 'Blue (Dry/Recyclable)',
      binColor: 'bg-blue-100 text-blue-900 border-blue-300',
      howToPrepare: 'Empty liquid, rinse residue with small water, flatten to conserve space, leave cap on.',
      hazardRisk: 'Low',
    },
    {
      item: 'Vegetable & Fruit Peels, Food Leftovers',
      bin: 'Green (Wet/Compost)',
      binColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      howToPrepare: 'Drain excess gravy/curry liquids. Keep unbagged or in certified compostable starch liner.',
      hazardRisk: 'Low',
    },
    {
      item: 'Hypodermic Needles, Scalpels & Syringes',
      bin: 'Yellow/Red (Biomedical/Hazard)',
      binColor: 'bg-rose-100 text-rose-950 border-rose-400',
      howToPrepare: 'NEVER discard in municipal bin! Deposit into translucent puncture-proof sharps box. Do not recap manually.',
      hazardRisk: 'High',
      isBiomedical: true,
    },
    {
      item: 'Laptop & Smartphone Lithium Batteries',
      bin: 'Yellow/Red (Biomedical/Hazard)',
      binColor: 'bg-amber-100 text-amber-950 border-amber-300',
      howToPrepare: 'Place electrical tape over battery terminals to prevent short-circuit sparks. Hand over on E-Waste Saturday.',
      hazardRisk: 'High',
    },
    {
      item: 'Cardboard Delivery Boxes & Carton Packages',
      bin: 'Blue (Dry/Recyclable)',
      binColor: 'bg-blue-100 text-blue-900 border-blue-300',
      howToPrepare: 'Remove plastic bubble wrap, scrape off excessive shipping tape, flatten flat.',
      hazardRisk: 'Low',
    },
    {
      item: 'Sanitary Napkins, Diapers, Soiled Tissues',
      bin: 'Black (Residual/Sanitary)',
      binColor: 'bg-slate-200 text-slate-800 border-slate-300',
      howToPrepare: 'Wrap tightly in newspaper or disposal envelope, mark with a red dot for sanitization staff safety.',
      hazardRisk: 'Medium',
    },
    {
      item: 'Glass Jam Jars & Glass Beverage Bottles',
      bin: 'Blue (Dry/Recyclable)',
      binColor: 'bg-blue-100 text-blue-900 border-blue-300',
      howToPrepare: 'Rinse thoroughly. Separate metal lid (also recyclable). Wrap in paper if cracked.',
      hazardRisk: 'Low',
    },
    {
      item: 'Expired Medicines & Blister Packs',
      bin: 'Yellow/Red (Biomedical/Hazard)',
      binColor: 'bg-rose-100 text-rose-950 border-rose-400',
      howToPrepare: 'Return to pharmacy takeback box or hand over to dedicated hazardous chemical collection.',
      hazardRisk: 'High',
      isBiomedical: true,
    },
    {
      item: 'Fluorescent CFL Bulbs & LED Tubes',
      bin: 'Yellow/Red (Biomedical/Hazard)',
      binColor: 'bg-amber-100 text-amber-950 border-amber-300',
      howToPrepare: 'Contains toxic mercury vapor. Pack in original protective sleeve or bubble sleeve. Hand to e-waste collector.',
      hazardRisk: 'High',
    },
    {
      item: 'Greasy Pizza Box with Melted Cheese',
      bin: 'Black (Residual/Sanitary)',
      binColor: 'bg-slate-200 text-slate-800 border-slate-300',
      howToPrepare: 'Tear off clean lid into Blue bin; discard grease-soaked bottom half into Black bin (oil ruins pulp recycling).',
      hazardRisk: 'Low',
    },
  ];

  const filteredItems = guideItems.filter((i) =>
    i.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.bin.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.howToPrepare.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-emerald-700" />
            <span>Waste Segregation Master Guide</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Universal color codes, preparation standards, and clinical biohazard guidelines.
          </p>
        </div>

        <button
          onClick={() => onNavigate('hazard')}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Identify Item with YOLO AI</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-slate-200/70 p-1 max-w-md">
        <button
          onClick={() => setActiveTab('universal')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'universal' ? 'bg-white text-emerald-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          4-Bin Universal System
        </button>
        <button
          onClick={() => setActiveTab('hospital')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'hospital' ? 'bg-rose-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Hospital Biohazard Protocol
        </button>
      </div>

      {activeTab === 'universal' ? (
        <div className="space-y-6">
          {/* Bin Cards Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-emerald-50 border-2 border-emerald-400 p-5 rounded-2xl">
              <div className="text-emerald-900 font-extrabold text-base flex items-center gap-1.5 mb-2">
                <span className="w-4 h-4 rounded-full bg-emerald-600 inline-block" />
                <span>Green Bin</span>
              </div>
              <div className="text-xs font-bold text-emerald-800 mb-1">Wet / Compostable Waste</div>
              <p className="text-xs text-emerald-900/80 leading-relaxed">
                Vegetables, fruit peels, leftover meals, coffee grounds, eggshells, fallen garden leaves.
              </p>
            </div>

            <div className="bg-blue-50 border-2 border-blue-400 p-5 rounded-2xl">
              <div className="text-blue-900 font-extrabold text-base flex items-center gap-1.5 mb-2">
                <span className="w-4 h-4 rounded-full bg-blue-600 inline-block" />
                <span>Blue Bin</span>
              </div>
              <div className="text-xs font-bold text-blue-800 mb-1">Dry Recyclable Waste</div>
              <p className="text-xs text-blue-900/80 leading-relaxed">
                Clean plastic bottles, cardboard, newspaper, metal cans, glass jars, aluminum foil.
              </p>
            </div>

            <div className="bg-rose-50 border-2 border-rose-400 p-5 rounded-2xl">
              <div className="text-rose-950 font-extrabold text-base flex items-center gap-1.5 mb-2">
                <span className="w-4 h-4 rounded-full bg-rose-600 inline-block" />
                <span>Red / Yellow Bin</span>
              </div>
              <div className="text-xs font-bold text-rose-900 mb-1">Domestic Hazard / Bio</div>
              <p className="text-xs text-rose-950/80 leading-relaxed">
                Batteries, CFLs, paint cans, expired medicines, thermometers, syringes, pesticide bottles.
              </p>
            </div>

            <div className="bg-slate-100 border-2 border-slate-400 p-5 rounded-2xl">
              <div className="text-slate-900 font-extrabold text-base flex items-center gap-1.5 mb-2">
                <span className="w-4 h-4 rounded-full bg-slate-700 inline-block" />
                <span>Black Bin</span>
              </div>
              <div className="text-xs font-bold text-slate-800 mb-1">Sanitary / Non-Recyclable</div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Sanitary pads, diapers, vacuum bags, sweepings, soiled wrappers, multi-layer pouches.
              </p>
            </div>
          </div>

          {/* Search Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Item Disposal Directory
                </h3>
                <p className="text-xs text-slate-500">Quick search for proper bin & prep instructions</p>
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search item (e.g., batteries, pizza box)..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-semibold">
                    <th className="py-3 px-4">Item Name</th>
                    <th className="py-3 px-4">Assigned Bin</th>
                    <th className="py-3 px-4">Preparation & Handling Steps</th>
                    <th className="py-3 px-4 text-right">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {item.item}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.binColor}`}>
                          {item.bin}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-md leading-relaxed">
                        {item.howToPrepare}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className={`font-semibold ${
                          item.hazardRisk === 'High' ? 'text-rose-600' : item.hazardRisk === 'Medium' ? 'text-amber-600' : 'text-emerald-700'
                        }`}>
                          {item.hazardRisk} Risk
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Hospital Biohazard Protocol Tab */
        <div className="space-y-6">
          <div className="p-5 bg-rose-50 border-2 border-rose-300 rounded-2xl text-xs text-rose-950 space-y-2">
            <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
              <Hospital className="w-5 h-5 text-rose-700" />
              <span>Bio-Medical Waste Management Rules (Statutory Compliance)</span>
            </div>
            <p className="leading-relaxed">
              Healthcare establishments, pathological laboratories, and veterinary clinics must adhere to color-coded segregation at point of generation. Failure to segregate violates environmental safety laws.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border-2 border-amber-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider bg-amber-100 px-2.5 py-1 rounded-full">
                  🟡 Yellow Bag Stream
                </span>
                <span className="text-[11px] font-semibold text-slate-500">Destruction: Incineration / Deep Burial</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Human & Animal Anatomical Waste</h4>
              <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
                <li>Human anatomical tissues, organs, amputated limbs, placenta</li>
                <li>Soiled cotton dressings, plaster casts, blood-soaked gauze</li>
                <li>Expired chemotherapy drugs and cytotoxic pharmaceuticals</li>
                <li>Microbiology cultures and pathology specimen containers</li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-2xl border-2 border-rose-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900 uppercase tracking-wider bg-rose-100 px-2.5 py-1 rounded-full">
                  🔴 Red Bag Stream
                </span>
                <span className="text-[11px] font-semibold text-slate-500">Destruction: Autoclave / Hydroclave & Shred</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Contaminated Recyclable Plastics</h4>
              <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
                <li>Disposable syringes (without needles)</li>
                <li>Intravenous (IV) fluid bottles and delivery tubing sets</li>
                <li>Catheters, urine drainage bags, dialysis kits</li>
                <li>Gloves and face shields contaminated with body fluids</li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-2xl border-2 border-slate-400 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider bg-slate-200 px-2.5 py-1 rounded-full">
                  ⚪ White Translucent Container
                </span>
                <span className="text-[11px] font-semibold text-slate-500">Destruction: Autoclave & Encapsulation</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Sharps & Puncture Hazards</h4>
              <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
                <li>Hypodermic needles and needle hubs</li>
                <li>Surgical scalpels, blades, stitch cutters</li>
                <li>Contaminated lumbar puncture needles and trocars</li>
                <li>Rigid puncture-proof, tamper-proof container required</li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-2xl border-2 border-blue-300 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900 uppercase tracking-wider bg-blue-100 px-2.5 py-1 rounded-full">
                  🔵 Blue Box / Bag
                </span>
                <span className="text-[11px] font-semibold text-slate-500">Destruction: Sodium Hypochlorite & Glass Recovery</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Glassware & Metallic Implants</h4>
              <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
                <li>Broken medicine vials and medicine ampoules</li>
                <li>Contaminated microscope slides and cover slips</li>
                <li>Orthopedic metallic pins, screws, and prosthetic plates</li>
                <li>Cardboard box with blue marking or blue puncture-proof crate</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
