import React, { useState, useRef, useEffect } from 'react';
import { 
  ScanLine, 
  Upload, 
  AlertTriangle, 
  CheckCircle2, 
  AlertOctagon, 
  FileImage, 
  RefreshCw, 
  Truck, 
  Info, 
  ArrowRight,
  Server,
  XCircle,
  FileCheck2,
  HelpCircle,
  Send,
  Database,
  Lock,
  MapPin,
  Calendar,
  CloudOff
} from 'lucide-react';
import { detectWasteHazard, checkBackendHealth, getApiBaseUrl } from '../services/api';
import { 
  createWasteRequest, 
  checkSupabaseStorageConfigured, 
  uploadWastePhotoIfConfigured,
  isSupabaseConfigured 
} from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { DetectionResponse, WasteCategory, WasteRequest } from '../types/waste';
import { PageId } from '../components/Navbar';

interface HazardDetectionPageProps {
  onNavigate: (page: PageId) => void;
  onProceedToPickup: (category: WasteCategory, description: string, hazardFlag: boolean) => void;
}

// 5 MB maximum file upload limit consistent with FastAPI backend
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/bmp',
  'image/tiff'
];

export const HazardDetectionPage: React.FC<HazardDetectionPageProps> = ({ 
  onNavigate, 
  onProceedToPickup 
}) => {
  const { user, isAuthenticated } = useAuth();

  // Image & Detection State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingPhase, setLoadingPhase] = useState<string>('');
  const [result, setResult] = useState<DetectionResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Backend Connectivity State
  const [backendHealth, setBackendHealth] = useState<{
    isOnline: boolean;
    modelName?: string;
    yoloLoaded?: boolean;
    error?: string;
  }>({ isOnline: false });
  const [isCheckingHealth, setIsCheckingHealth] = useState<boolean>(true);

  // Direct Hazard Report Submission State
  const [reportAddress, setReportAddress] = useState<string>('');
  const [reportDescription, setReportDescription] = useState<string>('');
  const [reportDate, setReportDate] = useState<string>(() => {
    const d = new Date(Date.now() + 86400000);
    return d.toISOString().split('T')[0];
  });
  const [biohazardConfirmed, setBiohazardConfirmed] = useState<boolean>(false);
  const [isSubmittingReport, setIsSubmittingReport] = useState<boolean>(false);
  const [submittedReport, setSubmittedReport] = useState<WasteRequest | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [manualReviewMode, setManualReviewMode] = useState<boolean>(false);

  // Storage Bucket Availability State
  const [storageStatus, setStorageStatus] = useState<{ isConfigured: boolean; message?: string }>({
    isConfigured: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiBaseUrl = getApiBaseUrl();

  // Verify backend and storage connectivity on mount
  const verifyServices = async () => {
    setIsCheckingHealth(true);
    try {
      const health = await checkBackendHealth();
      setBackendHealth(health);
    } catch {
      setBackendHealth({ isOnline: false, error: 'Failed to query backend health' });
    } finally {
      setIsCheckingHealth(false);
    }

    if (isSupabaseConfigured()) {
      const storage = await checkSupabaseStorageConfigured();
      setStorageStatus({
        isConfigured: storage.isConfigured,
        message: storage.isConfigured
          ? 'Supabase Storage configured'
          : 'Supabase Storage bucket not configured (temporary local preview only)',
      });
    }
  };

  useEffect(() => {
    verifyServices();
  }, []);

  // Sync default address from user profile when authenticated
  useEffect(() => {
    if (user?.address && !reportAddress) {
      setReportAddress(user.address);
    }
  }, [user?.address]);

  // Sync prefilled description when YOLO result changes
  useEffect(() => {
    if (result) {
      const labels = result.detections.length > 0
        ? result.detections.map(d => `${d.label} (${d.confidence_percent}%)`).join(', ')
        : 'No standard objects detected by YOLO';

      // Strictly textual description — NEVER include base64
      const autoText = `Preliminary YOLO Detection: [${labels}]. Evaluated Category: ${result.primary_category}. Risk Level: ${result.risk_level}. Human Review Required: ${result.human_review_required ? 'YES' : 'NO'}. Instructions: ${result.handling_instructions}`;
      setReportDescription(autoText);
    }
  }, [result]);

  /**
   * Validates file size (<= 5MB) and MIME type consistent with FastAPI requirements.
   */
  const validateSelectedFile = (file: File): boolean => {
    setValidationError(null);
    setErrorMessage(null);

    if (file.size > MAX_FILE_SIZE_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      setValidationError(
        `File size (${sizeMB} MB) exceeds the strict 5 MB limit. Please select an image under 5 MB.`
      );
      return false;
    }

    const fileType = file.type.toLowerCase();
    const isAllowed = ALLOWED_MIME_TYPES.some((type) => fileType === type) || fileType.startsWith('image/');
    if (!isAllowed) {
      setValidationError(
        `Unsupported file type '${file.type || 'unknown'}'. Please upload a valid image (JPEG, PNG, WebP, BMP).`
      );
      return false;
    }

    return true;
  };

  const processFile = (file: File) => {
    if (validateSelectedFile(file)) {
      setSelectedFile(file);
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      setResult(null);
      setErrorMessage(null);
      setSubmittedReport(null);
      setSubmissionError(null);
      setManualReviewMode(false);
    } else {
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setResult(null);
    setErrorMessage(null);
    setValidationError(null);
    setSubmittedReport(null);
    setSubmissionError(null);
    setManualReviewMode(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * Executes inference by sending multipart/form-data to FastAPI /detect endpoint.
   */
  const handleRunInference = async () => {
    if (!selectedFile) return;

    if (!validateSelectedFile(selectedFile)) {
      return;
    }

    setIsLoading(true);
    setLoadingPhase('Uploading image to FastAPI...');
    setErrorMessage(null);
    setSubmittedReport(null);
    setSubmissionError(null);
    setManualReviewMode(false);

    try {
      const phaseTimer = setTimeout(() => {
        setLoadingPhase('Running Ultralytics YOLO (yolo26n) neural inference...');
      }, 700);

      const data = await detectWasteHazard(selectedFile);
      clearTimeout(phaseTimer);
      setResult(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during YOLO detection.');
    } finally {
      setIsLoading(false);
      setLoadingPhase('');
    }
  };

  /**
   * Direct submission of the hazard report into Supabase table public.waste_requests.
   * Sets request_type = 'hazard_report' and user_id = authenticated user ID.
   */
  const handleSubmitHazardReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionError(null);

    if (!isAuthenticated || !user) {
      setSubmissionError('Authentication Required: Please sign in or register to submit a hazard report to Supabase.');
      return;
    }

    if (!reportAddress.trim()) {
      setSubmissionError('Please specify the pickup or incident location.');
      return;
    }

    if (!reportDescription.trim()) {
      setSubmissionError('Please provide a description of the hazard.');
      return;
    }

    // Determine target category safely
    let targetCategory: WasteCategory = 'Hazardous Chemical';
    if (result) {
      if (result.primary_category.includes('Hazardous') || result.primary_category.includes('Sharps')) {
        targetCategory = 'Biomedical / Infectious';
      } else if (result.primary_category.includes('E-Waste')) {
        targetCategory = 'E-Waste';
      } else if (result.primary_category.includes('Organic')) {
        targetCategory = 'Wet Organic / Food';
      } else if (result.primary_category.includes('Recyclable')) {
        targetCategory = 'Dry Recyclable';
      }
    }

    const isBiomedical = targetCategory === 'Biomedical / Infectious' || user.role === 'hospital_staff';
    if (isBiomedical && !biohazardConfirmed) {
      setSubmissionError('Clinical Safety Confirmation Required: Please confirm hospital clinical protocol adherence before submitting.');
      return;
    }

    setIsSubmittingReport(true);

    try {
      // Optional: upload to private Supabase storage bucket if configured
      let photoNotice = '';
      if (selectedFile && storageStatus.isConfigured) {
        const uploadRes = await uploadWastePhotoIfConfigured(selectedFile, user.id);
        if (uploadRes.success && uploadRes.storagePath) {
          photoNotice = ` [Private Storage: ${uploadRes.storagePath}]`;
        }
      }

      // Clean textual description — NEVER base64
      const finalDescription = `${reportDescription.trim()}${photoNotice}`;

      // Insert directly into public.waste_requests
      const insertRes = await createWasteRequest({
        user_id: user.id, // Authenticated Supabase user ID (auth.uid())
        request_type: 'hazard_report', // Strictly 'hazard_report'
        waste_category: targetCategory,
        description: finalDescription,
        address: reportAddress.trim(),
        preferred_date: reportDate,
        status: 'pending',
      });

      // Never show success unless Supabase confirms insert succeeded
      if (insertRes.success && insertRes.data) {
        setSubmittedReport(insertRes.data);
      } else {
        setSubmissionError(insertRes.error || 'Database insert failed. Supabase did not return a confirmed record.');
      }
    } catch (err: any) {
      setSubmissionError(err.message || 'An unexpected error occurred while communicating with Supabase.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  /**
   * Activates manual hazard submission mode when AI inference is unavailable or fails.
   */
  const handleEnableManualSubmission = () => {
    setManualReviewMode(true);
    setReportDescription(`[Preserved for Human Review - AI Detection Unavailable: ${errorMessage || 'Backend offline'}]. Please provide visual details of the hazard.`);
  };

  /**
   * Routes to the pickup page with prefilled values
   */
  const handleTransferToPickup = () => {
    if (!result) return;

    let targetCategory: WasteCategory = 'Dry Recyclable';
    let isHazardous = result.human_review_required;

    if (result.primary_category.includes('Hazardous') || result.primary_category.includes('Sharps')) {
      targetCategory = 'Biomedical / Infectious';
      isHazardous = true;
    } else if (result.primary_category.includes('E-Waste')) {
      targetCategory = 'E-Waste';
      isHazardous = true;
    } else if (result.primary_category.includes('Organic')) {
      targetCategory = 'Wet Organic / Food';
    } else if (result.primary_category.includes('Unclassified')) {
      targetCategory = 'Hazardous Chemical';
      isHazardous = true;
    }

    const detectedLabelsStr = result.detections.length > 0 
      ? result.detections.map(d => `${d.label} (${d.confidence_percent}%)`).join(', ')
      : 'No standard objects identified';

    const notes = `YOLO Detection [${detectedLabelsStr}]. Category: ${result.primary_category}. Risk Level: ${result.risk_level}. ${result.handling_instructions}`;

    onProceedToPickup(targetCategory, notes, isHazardous);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>AI Hazard Detection & Reporting</span>
              <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Ultralytics YOLO (yolo26n)
              </span>
            </h1>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm mt-1">
            Real computer vision inference and official hazard reporting to Supabase table <code className="font-mono text-emerald-800">public.waste_requests</code>.
          </p>
        </div>

        {/* Backend Connectivity Status Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border ${
            backendHealth.isOnline
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}>
            <Server className="w-4 h-4 shrink-0" />
            <div className="flex flex-col">
              <span className="leading-tight font-bold">
                {backendHealth.isOnline 
                  ? `Backend: Online (${backendHealth.modelName || 'yolo26n.pt'})`
                  : 'Backend: Offline / Unreachable'
                }
              </span>
              <span className="text-[10px] opacity-75 font-mono">{apiBaseUrl}</span>
            </div>
            <button
              onClick={verifyServices}
              disabled={isCheckingHealth}
              title="Re-check backend connectivity"
              className="p-1 hover:bg-black/5 rounded-md transition-colors ml-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCheckingHealth ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mandatory Safety Notice & Governance Banner */}
      <div className="p-4 bg-amber-50 rounded-2xl border-2 border-amber-300 text-xs text-amber-950 space-y-2 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span className="uppercase tracking-wider">Mandatory AI Safety Principles</span>
        </div>
        <p className="leading-relaxed">
          <strong>1. Preliminary Visual Detections:</strong> Object detections are preliminary visual evaluations from a generic computer vision model, NOT certified chemical or pathological classifications.
          <br />
          <strong>2. Absence of Detection Is NOT Proof of Safety:</strong> Generic models cannot detect microscopic pathogens, colorless toxins, or unlabeled pharmaceuticals. Empty or low-confidence results are flagged for human evaluation and never assumed safe.
          <br />
          <strong>3. Biomedical Isolation:</strong> Clinical waste (dressings, syringes, vials, sharps) must NEVER be routed to ordinary municipal waste collection.
        </p>
      </div>

      {/* Main Grid: Upload & Controls on Left, Results & Submission on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image Selection & Preview */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <FileImage className="w-4 h-4 text-emerald-700" />
                <span>Select Waste Image</span>
              </h2>
              <span className="text-[11px] text-slate-500 font-medium">Max Size: 5 MB</span>
            </div>

            {/* Hidden HTML5 File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/bmp"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Drop Zone / Image Preview */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => !isLoading && fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                isLoading
                  ? 'opacity-60 cursor-not-allowed bg-slate-50 border-slate-200'
                  : previewUrl
                  ? 'border-emerald-400 bg-emerald-50/20 hover:border-emerald-500 cursor-pointer'
                  : 'border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/30 cursor-pointer group'
              }`}
            >
              {previewUrl ? (
                <div className="space-y-4">
                  <div className="relative max-h-72 mx-auto overflow-hidden rounded-xl bg-slate-950 flex items-center justify-center border border-slate-200 shadow-inner">
                    <img
                      src={previewUrl}
                      alt="Selected waste preview"
                      className="max-h-72 w-auto object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs">
                    <div className="truncate text-left max-w-[200px]">
                      <div className="font-bold text-slate-800 truncate">{selectedFile?.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {((selectedFile?.size || 0) / (1024 * 1024)).toFixed(2)} MB • {selectedFile?.type || 'Image'}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                      <FileCheck2 className="w-3.5 h-3.5" />
                      Ready
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    Click image or drag a new file here to change
                  </p>
                </div>
              ) : (
                <div className="space-y-4 py-8">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto group-hover:scale-105 transition-transform shadow-sm">
                    <Upload className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-slate-800 block">
                      Choose an image or drag & drop here
                    </span>
                    <p className="text-xs text-slate-500">
                      Supports JPEG, PNG, WebP, and BMP files up to 5 MB
                    </p>
                  </div>
                  <div className="inline-block px-3 py-1 bg-slate-200/80 text-slate-700 text-xs font-semibold rounded-lg">
                    Browse Local Files
                  </div>
                </div>
              )}
            </div>

            {/* Photo Storage Notice */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2">
              <CloudOff className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                <strong>Photo Handling Notice:</strong> Uploaded images are rendered as temporary local previews in your browser session for YOLO inference. Photo persistence requires an authorized private Supabase Storage bucket.
              </div>
            </div>

            {/* Client-side Validation Error */}
            {validationError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold block">Invalid File Selection</span>
                  <p>{validationError}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleRunInference}
                disabled={!selectedFile || isLoading || !!validationError}
                className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl text-sm shadow transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{loadingPhase || 'Analyzing image with YOLO...'}</span>
                  </>
                ) : (
                  <>
                    <ScanLine className="w-4 h-4" />
                    <span>Analyze Waste Image</span>
                  </>
                )}
              </button>

              {/* Reset Button */}
              {(selectedFile || result || manualReviewMode) && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading || isSubmittingReport}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Analyze Another Image</span>
                </button>
              )}
            </div>

            {/* Server / Network Error Message with Preservation Fallback */}
            {errorMessage && (
              <div className="p-4 bg-rose-50 border-2 border-rose-200 text-rose-900 text-xs rounded-xl space-y-3 shadow-sm">
                <div className="flex items-center gap-2 font-bold text-rose-800">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Inference Request Failed</span>
                </div>
                <p className="leading-relaxed font-medium">{errorMessage}</p>

                {/* Preserve for Human Review button when AI fails */}
                <div className="pt-2 border-t border-rose-200/80">
                  <button
                    type="button"
                    onClick={handleEnableManualSubmission}
                    className="w-full py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold rounded-lg text-xs shadow-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <AlertOctagon className="w-4 h-4" />
                    <span>Preserve Report for Human Review (Without AI)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Real Detection Results & Official Hazard Submission */}
        <div className="lg:col-span-7 space-y-6">
          {/* Confirmed Submission Success Banner */}
          {submittedReport && (
            <div className="p-5 bg-emerald-50 border-2 border-emerald-400 rounded-2xl shadow-sm text-emerald-950 space-y-3">
              <div className="flex items-center gap-2.5 font-bold text-emerald-900 text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Hazard Report Successfully Lodged into Supabase!</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Your report has been inserted into table <code className="font-mono bg-emerald-100 px-1 py-0.5 rounded text-emerald-900">public.waste_requests</code> with <code className="font-mono bg-emerald-100 px-1 py-0.5 rounded text-emerald-900">request_type = 'hazard_report'</code> under authenticated user ID <code className="font-mono bg-emerald-100 px-1 py-0.5 rounded text-emerald-900">{submittedReport.user_id}</code>.
              </p>
              <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs space-y-1">
                <div><strong>Record ID:</strong> <code className="font-mono text-emerald-800 font-bold">{submittedReport.id}</code></div>
                <div><strong>Category:</strong> {submittedReport.waste_category}</div>
                <div><strong>Address:</strong> {submittedReport.address}</div>
                <div><strong>Status:</strong> <span className="uppercase font-bold text-emerald-700">{submittedReport.status}</span></div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => onNavigate('reports')}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs shadow-sm transition-colors inline-flex items-center gap-1.5"
                >
                  <span>View in My Reports</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-colors"
                >
                  Lodge Another Report
                </button>
              </div>
            </div>
          )}

          {/* Real Detection Results View */}
          {result && !submittedReport && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-6">
              {/* Header & Risk Badge */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    YOLO Computer Vision Evaluation
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {result.primary_category}
                  </h3>
                </div>

                <div className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border shadow-sm ${
                  result.risk_level === 'HIGH'
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : result.risk_level === 'MEDIUM'
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : result.risk_level === 'EVALUATION_REQUIRED'
                    ? 'bg-purple-100 text-purple-800 border-purple-300'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                }`}>
                  Risk: {result.risk_level}
                </div>
              </div>

              {/* Preliminary Notice */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 text-xs flex items-start gap-2.5">
                <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <strong>Preliminary Visual Prediction:</strong> {result.preliminary_notice || 'Automated visual prediction by generic computer vision model. Not a certified hazard classification.'}
                </div>
              </div>

              {/* Annotated Image with Bounding Boxes */}
              {result.annotated_image && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <ScanLine className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Visual Detections ({result.detection_count} bounding box{result.detection_count === 1 ? '' : 'es'})</span>
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {result.image_size ? `${result.image_size.width} × ${result.image_size.height} px` : ''}
                    </span>
                  </div>
                  <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center shadow-inner">
                    <img
                      src={result.annotated_image}
                      alt="YOLO bounding box detections"
                      className="max-h-72 w-auto object-contain"
                    />
                  </div>
                </div>
              )}

              {/* Detected Objects List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Identified Objects & Confidence Scores
                </h4>

                {result.detections.length === 0 ? (
                  /* Empty Detection State with Safety Warning */
                  <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl text-xs space-y-2 text-purple-950">
                    <div className="flex items-center gap-2 font-bold text-purple-900">
                      <HelpCircle className="w-4 h-4 text-purple-700 shrink-0" />
                      <span>No Standard Visual Objects Identified</span>
                    </div>
                    <p className="leading-relaxed">
                      Ultralytics YOLO (confidence threshold ≥ 0.25) did not detect common predefined object classes in this photo.
                    </p>
                    <div className="p-2.5 bg-white rounded-lg border border-purple-200 text-[11px] font-medium text-purple-900">
                      ⚠️ <strong>Safety Principle:</strong> The absence of a detected object DOES NOT prove the waste is safe. Colorless chemicals, infectious biological agents, and unmarked containers lack standard visual signatures. Manual human verification is required.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {result.detections.map((detection, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs transition-colors hover:bg-slate-100/60"
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 capitalize text-sm">
                              {detection.label}
                            </span>
                            <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-semibold">
                              {detection.category}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            Box: [{detection.bounding_box.map(b => Math.round(b)).join(', ')}]
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="inline-block px-2 py-0.5 rounded font-mono font-bold text-xs bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {detection.confidence_percent}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Human-Review Warning for Suspected Hazards */}
              <div className={`p-4 rounded-xl border-2 space-y-2.5 shadow-sm ${
                result.human_review_required
                  ? 'bg-rose-50 border-rose-300 text-rose-950'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950'
              }`}>
                <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
                  <AlertOctagon className={`w-4 h-4 shrink-0 ${result.human_review_required ? 'text-rose-600' : 'text-emerald-600'}`} />
                  <span>
                    {result.human_review_required
                      ? 'Human-Review Warning: Suspected Hazard or Clinical Risk'
                      : 'Routine Domestic Waste Stream'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed font-medium">
                  {result.hazard_warning}
                </p>
                <div className="text-[11px] font-semibold pt-1.5 border-t border-rose-200/80">
                  <strong>Handling Directive:</strong> {result.handling_instructions}
                </div>
              </div>
            </div>
          )}

          {/* Direct Hazard Report Submission Form (when result is available OR in manual review mode) */}
          {(result || manualReviewMode) && !submittedReport && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-base font-bold text-slate-900">
                    Lodge Official Hazard Report to Supabase
                  </h3>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-mono font-bold px-2 py-0.5 rounded border border-emerald-200">
                  request_type: 'hazard_report'
                </span>
              </div>

              {/* Authentication check notice */}
              {!isAuthenticated ? (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-3">
                  <Lock className="w-6 h-6 text-slate-400 mx-auto" />
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-800">Authentication Required</div>
                    <div className="text-[11px] text-slate-500">
                      Sign in with your Supabase credentials to submit a report with your authenticated user ID.
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate('welcome')}
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs shadow-sm transition-colors"
                  >
                    Sign In / Register
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitHazardReport} className="space-y-4">
                  {/* Location Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Incident / Pickup Location *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={reportAddress}
                      onChange={(e) => setReportAddress(e.target.value)}
                      placeholder="e.g. Unit 4B, 102 West Avenue, North Gate"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                    />
                  </div>

                  {/* Hazard Description */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                      Hazard Description & Operational Notes *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={reportDescription}
                      onChange={(e) => setReportDescription(e.target.value)}
                      placeholder="Describe observed hazards, odors, container labels, or physical condition..."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white leading-relaxed"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Text description only. Base64 binary image data is never saved in the database.
                    </p>
                  </div>

                  {/* Preferred Pickup Date */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Preferred Assessment / Collection Date *</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
                    />
                  </div>

                  {/* Biomedical Checkbox if applicable */}
                  {(result?.primary_category.includes('Sharps') || 
                    result?.primary_category.includes('Hazardous') || 
                    user?.role === 'hospital_staff') && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={biohazardConfirmed}
                          onChange={(e) => setBiohazardConfirmed(e.target.checked)}
                          className="mt-0.5 w-4 h-4 text-rose-600 rounded focus:ring-rose-500"
                        />
                        <span className="text-xs font-medium text-rose-950 leading-tight">
                          <strong>Clinical / Biomedical Protocol Confirmation:</strong> I confirm this item must be handled by an authorized Common Bio-medical Waste Treatment Facility (CBWTF) and kept out of ordinary municipal waste.
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Submission Error Banner */}
                  {submissionError && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold">Database Submission Failed</div>
                        <div>{submissionError}</div>
                      </div>
                    </div>
                  )}

                  {/* Submit & Navigation Actions */}
                  <div className="pt-2 flex flex-col sm:flex-row gap-2">
                    <button
                      type="submit"
                      disabled={isSubmittingReport}
                      className="flex-1 py-3.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white font-bold rounded-xl text-sm shadow transition-all flex items-center justify-center gap-2"
                    >
                      {isSubmittingReport ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Saving to public.waste_requests...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Submit Hazard Report to Supabase</span>
                        </>
                      )}
                    </button>

                    {result && (
                      <button
                        type="button"
                        onClick={handleTransferToPickup}
                        disabled={isSubmittingReport}
                        className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Open in Full Scheduler</span>
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Empty Awaiting State */}
          {!result && !manualReviewMode && !submittedReport && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto shadow-inner">
                <ScanLine className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-800">Ready for Waste Scanning</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Select an image of discarded materials from your device to run real-time YOLO object detection and evaluate hazard classifications.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl text-left text-xs border border-slate-200 space-y-2.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Detection Categories Handled by YOLO</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 text-[11px]">
                  <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                    <strong className="text-emerald-800 block">Recyclables:</strong>
                    Plastic bottles, glass bottles, cups, bowls, books
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                    <strong className="text-rose-800 block">Sharps & Cutting Hazards:</strong>
                    Scissors, blades, knives (triggers high-risk warning)
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                    <strong className="text-amber-800 block">E-Waste:</strong>
                    Monitors, phones, laptops, microwaves, keyboards
                  </div>
                  <div className="p-2 bg-white rounded-lg border border-slate-200/80">
                    <strong className="text-lime-800 block">Compostable Wet Waste:</strong>
                    Food scraps, fruits, vegetables, organic matter
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
