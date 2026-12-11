import React, { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  PhoneOff, 
  PhoneCall, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  Sparkles, 
  AlertTriangle, 
  RotateCcw, 
  CheckCircle2, 
  Radio, 
  Languages, 
  Hash, 
  ArrowRight, 
  ExternalLink,
  Layers,
  FileCheck2,
  Lock
} from 'lucide-react';
import { PageId } from '../components/Navbar';
import { 
  startIvrCall, 
  sendIvrDtmf, 
  endIvrCall, 
  checkIvrHealth,
  IvrCallResponse, 
  IvrTicket 
} from '../services/ivrApi';

interface IvrSimulatorPageProps {
  onNavigate: (page: PageId) => void;
}

// Synthesizes DTMF Dual-Tone frequencies using browser Web Audio API
function playDtmfTone(digit: string) {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const dtmfFreqs: Record<string, [number, number]> = {
      '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
      '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
      '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
      '*': [941, 1209], '0': [941, 1336], '#': [941, 1477],
    };

    const freqs = dtmfFreqs[digit] || [770, 1336];
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.frequency.value = freqs[0];
    osc2.frequency.value = freqs[1];

    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.15);
    osc2.stop(ctx.currentTime + 0.15);
  } catch {
    // Audio context may be restricted before user gesture
  }
}

export const IvrSimulatorPage: React.FC<IvrSimulatorPageProps> = ({ onNavigate }) => {
  const [callerPhone, setCallerPhone] = useState('+91 98765 43210');
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [activeSession, setActiveSession] = useState<IvrCallResponse | null>(null);
  const [transcriptLog, setTranscriptLog] = useState<{ role: 'ivr' | 'user'; text: string; time: string }[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'ta'>('en');
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [generatedTicket, setGeneratedTicket] = useState<IvrTicket | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [backendHealth, setBackendHealth] = useState<boolean | null>(null);
  const [customInputDigits, setCustomInputDigits] = useState('');

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Check IVR microservice health on mount
  useEffect(() => {
    checkIvrHealth().then(res => setBackendHealth(!!res));
  }, []);

  // Timer for active call
  useEffect(() => {
    let interval: any = null;
    if (callStatus === 'connected') {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  // Auto-scroll transcript feed
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcriptLog]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStartCall = async () => {
    setIsProcessing(true);
    setGeneratedTicket(null);
    setCallStatus('calling');
    setTranscriptLog([]);

    try {
      const res = await startIvrCall(callerPhone.replace(/\s+/g, ''), selectedLanguage);
      setActiveSession(res);
      setCallStatus('connected');
      setTranscriptLog([
        {
          role: 'ivr',
          text: res.prompt_text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      setCallStatus('idle');
      alert(`Could not connect IVR call: ${err.message}. Ensure the FastAPI backend is running.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleHangUp = async () => {
    if (activeSession) {
      await endIvrCall(activeSession.session_id);
    }
    setCallStatus('ended');
    setTranscriptLog(prev => [
      ...prev,
      {
        role: 'ivr',
        text: 'Call disconnected.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      },
    ]);
    setTimeout(() => {
      setCallStatus('idle');
      setActiveSession(null);
    }, 1800);
  };

  const handlePressKeypad = async (digit: string) => {
    playDtmfTone(digit);
    if (callStatus !== 'connected' || !activeSession || isProcessing) return;

    // Log user DTMF keypress in transcript
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setTranscriptLog(prev => [
      ...prev,
      {
        role: 'user',
        text: `Pressed Keypad: [ ${digit} ]`,
        time: timeStr,
      },
    ]);

    setIsProcessing(true);
    try {
      const res = await sendIvrDtmf(activeSession.session_id, digit);
      setActiveSession(res);

      if (res.ticket) {
        setGeneratedTicket(res.ticket);
      }

      setTranscriptLog(prev => [
        ...prev,
        {
          role: 'ivr',
          text: res.prompt_text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        },
      ]);

      if (res.is_terminal) {
        setTimeout(() => {
          setCallStatus('ended');
          setTimeout(() => {
            setCallStatus('idle');
          }, 2000);
        }, 1500);
      }
    } catch (err: any) {
      setTranscriptLog(prev => [
        ...prev,
        {
          role: 'ivr',
          text: `Error: ${err.message}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendCustomDigits = () => {
    if (!customInputDigits.trim()) return;
    handlePressKeypad(customInputDigits.trim());
    setCustomInputDigits('');
  };

  const keypadButtons = [
    { key: '1', sub: 'Routine' },
    { key: '2', sub: 'Missed' },
    { key: '3', sub: 'Hazard' },
    { key: '4', sub: 'Status' },
    { key: '5', sub: 'JKL' },
    { key: '6', sub: 'MNO' },
    { key: '7', sub: 'PQRS' },
    { key: '8', sub: 'TUV' },
    { key: '9', sub: 'Repeat' },
    { key: '*', sub: 'Back' },
    { key: '0', sub: 'Operator' },
    { key: '#', sub: 'Enter' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-emerald-700">Dashboard</button>
        <span>/</span>
        <span className="text-slate-800 font-semibold">IVR Telephony Voice Hotline</span>
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 rounded-3xl text-white p-6 sm:p-8 shadow-xl border border-emerald-800/60 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-600/60 text-emerald-200 text-xs font-semibold">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-300" />
              <span>Interactive Voice Response (IVR) Engine</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-1" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              ThumAi Telephone Voice Hotline
              <span className="text-xs font-mono font-normal uppercase bg-emerald-900/90 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-700">
                DTMF 1800-THUM-AI
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
              Enables residents and clinical staff without internet connectivity to request pickups, report missed runs, 
              lodge urgent hazard alerts, or verify tracking status over standard phone lines.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            {/* Backend Gateway Health Pill */}
            <div className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-2 ${
              backendHealth 
                ? 'bg-emerald-950/80 text-emerald-200 border-emerald-700' 
                : 'bg-rose-950/80 text-rose-200 border-rose-800'
            }`}>
              <span className={`w-2 h-2 rounded-full ${backendHealth ? 'bg-emerald-400 animate-ping' : 'bg-rose-500'}`} />
              <span>{backendHealth ? 'IVR Gateway: Ready' : 'IVR Gateway: Offline'}</span>
            </div>

            {/* Language Selector */}
            <div className="flex items-center bg-slate-900/90 rounded-xl p-1 border border-slate-700 text-xs">
              <button
                onClick={() => setSelectedLanguage('en')}
                className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                  selectedLanguage === 'en' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setSelectedLanguage('ta')}
                className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                  selectedLanguage === 'ta' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                தமிழ் (Tamil)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Stage A Layout: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (5 Cols): Virtual Phone Device Simulator */}
        <div className="lg:col-span-5 bg-slate-950 text-white rounded-3xl p-6 shadow-2xl border border-slate-800 flex flex-col justify-between space-y-6">
          {/* Phone Screen Display */}
          <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 relative overflow-hidden shadow-inner">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 font-mono">
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                {callStatus === 'connected' ? 'IN-CALL ACTIVE' : callStatus === 'calling' ? 'CONNECTING...' : 'CARRIER READY'}
              </span>
              <span>{callStatus === 'connected' ? formatTimer(callDuration) : '1800-848-4624'}</span>
            </div>

            {/* Main Phone Target Number */}
            <div className="text-center py-3">
              <div className="text-xs uppercase tracking-widest text-emerald-400 font-bold">ThumAi Municipal Voice Line</div>
              <div className="text-xl sm:text-2xl font-black font-mono tracking-tight text-white mt-0.5">
                1800-THUM-AI
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Caller ID: <span className="font-mono text-emerald-300">{callerPhone}</span>
              </div>
            </div>

            {/* Audio Wave / Pulse Indicator */}
            {callStatus === 'connected' && (
              <div className="flex items-center justify-center gap-1 py-2 text-emerald-400">
                <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-7 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="w-1 h-4 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
                <span className="w-1 h-6 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '100ms' }} />
                <span className="text-[11px] font-mono ml-2 text-emerald-300">Speaking Prompt...</span>
              </div>
            )}
          </div>

          {/* Caller ID Input (Pre-call Config) */}
          {callStatus === 'idle' && (
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 font-semibold block">Simulated Caller Phone Number:</label>
              <input
                type="text"
                value={callerPhone}
                onChange={(e) => setCallerPhone(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="+91 98765 43210"
              />
            </div>
          )}

          {/* Keypad Grid (DTMF Dual Tone Multifrequency) */}
          <div className="grid grid-cols-3 gap-3">
            {keypadButtons.map((btn) => (
              <button
                key={btn.key}
                onClick={() => handlePressKeypad(btn.key)}
                disabled={callStatus !== 'connected' || isProcessing}
                className={`py-3 rounded-2xl border flex flex-col items-center justify-center transition-all ${
                  callStatus === 'connected'
                    ? 'bg-slate-900 hover:bg-emerald-900/60 active:scale-95 border-slate-700/80 text-white shadow-md'
                    : 'bg-slate-900/40 border-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                <span className="text-xl font-extrabold font-mono">{btn.key}</span>
                <span className="text-[9px] font-semibold text-slate-400 tracking-wider uppercase mt-0.5">
                  {btn.sub}
                </span>
              </button>
            ))}
          </div>

          {/* PIN / Tracking Multi-digit input (for Status checks) */}
          {callStatus === 'connected' && activeSession?.current_step.startsWith('STATUS_INPUT') && (
            <div className="p-3 bg-slate-900/90 rounded-2xl border border-emerald-800/60 space-y-2">
              <div className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" />
                <span>Enter 4-Digit Ticket ID or Verification PIN:</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={customInputDigits}
                  onChange={(e) => setCustomInputDigits(e.target.value)}
                  placeholder="e.g. 1234#"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                />
                <button
                  onClick={handleSendCustomDigits}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Send
                </button>
              </div>
            </div>
          )}

          {/* Call Control Actions (Call / Hangup) */}
          <div className="pt-2 flex gap-3">
            {callStatus === 'idle' ? (
              <button
                onClick={handleStartCall}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Phone className="w-5 h-5 fill-current" />
                <span>Simulate Inbound Call</span>
              </button>
            ) : (
              <button
                onClick={handleHangUp}
                className="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <PhoneOff className="w-5 h-5" />
                <span>Hang Up Call</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column (7 Cols): Live Transcript, State Machine & Generated Ticket */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Live Transcript & Voice Audio Console */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Live Voice Menu Transcript & Audio Stream</h3>
                  <p className="text-[11px] text-slate-500">Real-time prompt reproduction and DTMF tone responses</p>
                </div>
              </div>
              <div className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                Step: <strong className="text-emerald-700">{activeSession?.current_step || 'IDLE'}</strong>
              </div>
            </div>

            {/* Transcript Messages Feed */}
            <div className="h-72 overflow-y-auto space-y-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
              {transcriptLog.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
                  <PhoneCall className="w-8 h-8 stroke-1 text-slate-300" />
                  <p>Dial or click "Simulate Inbound Call" to test the voice menu flow.</p>
                </div>
              ) : (
                transcriptLog.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl ${
                      msg.role === 'ivr'
                        ? 'bg-emerald-950 text-white mr-6 shadow-sm border border-emerald-800'
                        : 'bg-white text-slate-900 ml-6 border border-slate-200 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] mb-1 opacity-70">
                      <span className="font-bold">{msg.role === 'ivr' ? 'ThumAi Voice System' : 'Caller Input'}</span>
                      <span className="font-mono">{msg.time}</span>
                    </div>
                    <p className="leading-relaxed text-xs">{msg.text}</p>
                  </div>
                ))
              )}
              <div ref={transcriptEndRef} />
            </div>
          </div>

          {/* Generated Request Manifest (When call completes successfully) */}
          {generatedTicket && (
            <div className="bg-emerald-50 border-2 border-emerald-500 rounded-3xl p-6 shadow-md space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-emerald-950">IVR Request Confirmed & Dispatched</h3>
                    <p className="text-xs text-emerald-800 font-mono">Record ID: {generatedTicket.id}</p>
                  </div>
                </div>

                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                  Status: {generatedTicket.status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-white/80 p-4 rounded-2xl border border-emerald-200">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Request Type</span>
                  <span className="font-mono font-bold text-slate-800">{generatedTicket.request_type}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Category</span>
                  <span className="font-semibold text-slate-800">{generatedTicket.waste_category}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Caller Contact</span>
                  <span className="font-mono text-slate-800">{generatedTicket.caller_phone}</span>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Location / Address</span>
                  <span className="text-slate-800">{generatedTicket.address}</span>
                </div>
              </div>

              {/* Specialist Routing Alert if Hazard */}
              {generatedTicket.request_type === 'hazard_report' && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Certified Specialist Gate Active:</strong> Because this IVR report is tagged as <code>hazard_report</code>, 
                    our database RPC <code>claim_waste_assignment</code> strictly blocks ordinary collection crews. Only certified specialists may claim it.
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => onNavigate('reports')}
                  className="flex-1 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Inspect in My Reports</span>
                </button>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Architecture & Telephony Integration Guide */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-3 text-xs text-slate-600">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Telephony Security & Non-Disruption Guarantees
            </h4>
            <ul className="list-disc list-inside space-y-1.5 leading-relaxed text-slate-500">
              <li><strong>Zero Schema Disruption:</strong> Calls write directly to <code>public.waste_requests</code> using standard valid values (<code>pending</code>, <code>routine_pickup</code>, <code>hazard_report</code>).</li>
              <li><strong>Caller Privacy:</strong> Phone numbers are masked in audit logs. Street addresses are never disclosed over audio prompts.</li>
              <li><strong>Bilingual Voice Architecture:</strong> Prompts are separated in <code>backend/ivr/prompts.py</code>, ready for studio audio recording or text-to-speech synthesis in English and தமிழ்.</li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};
