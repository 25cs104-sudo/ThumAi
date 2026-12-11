import React from 'react';
import { ShieldCheck, Heart, AlertOctagon, ExternalLink } from 'lucide-react';
import { PageId } from './Navbar';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <div className="w-6 h-6 rounded bg-emerald-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span>ThumAi</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Safe, accountable, and intelligent waste governance for households, apartments, commercial facilities, and hospitals.
            </p>
            <div className="text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 p-2 rounded-lg">
              Ultralytics YOLO Powered Hazard Classification
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Quick Navigation</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate('dashboard')} className="hover:text-emerald-400 transition-colors">Dashboard</button></li>
              <li><button onClick={() => onNavigate('pickup')} className="hover:text-emerald-400 transition-colors">Schedule Pickup</button></li>
              <li><button onClick={() => onNavigate('hazard')} className="hover:text-emerald-400 transition-colors">AI Hazard Detection</button></li>
              <li><button onClick={() => onNavigate('reports')} className="hover:text-emerald-400 transition-colors">My Reports & Requests</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Protocols & Safety</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onNavigate('guide')} className="hover:text-emerald-400 transition-colors">Segregation Guidelines</button></li>
              <li><button onClick={() => onNavigate('schedule')} className="hover:text-emerald-400 transition-colors">Zone Collection Calendars</button></li>
              <li><button onClick={() => onNavigate('insights')} className="hover:text-emerald-400 transition-colors">Diversion & Insights</button></li>
              <li><button onClick={() => onNavigate('settings')} className="hover:text-emerald-400 transition-colors">Supabase Configuration</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-rose-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
              Biomedical Compliance
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
              Hospital infectious and pathological waste must never mix with municipal refuse. Handed exclusively to authorized biohazard transport.
            </p>
            <div className="text-[11px] text-slate-300 bg-slate-800/70 p-2 rounded border border-slate-700">
              Emergency Spills / Sharps Line: <span className="text-emerald-400 font-mono">1800-THUM-AI</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-500">
          <div>© {new Date().getFullYear()} ThumAi Systems. Designed for sustainable urban safety.</div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              Backend: FastAPI + YOLOv8 Nano
            </span>
            <span className="text-slate-600">•</span>
            <span className="flex items-center gap-1 text-slate-400">
              Database: Supabase PostgreSQL
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
