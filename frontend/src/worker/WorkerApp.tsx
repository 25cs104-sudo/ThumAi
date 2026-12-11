import React, { useState, useEffect } from 'react';
import { 
  WorkerNavbar, 
  WorkerPageId 
} from './components/WorkerNavbar';
import { WorkerDashboardPage } from './pages/WorkerDashboardPage';
import { WorkerJobDetailsPage } from './pages/WorkerJobDetailsPage';
import { WorkerSafetyAlertsPage } from './pages/WorkerSafetyAlertsPage';
import { WorkerProfilePage } from './pages/WorkerProfilePage';
import { StatusUpdateModal } from './components/StatusUpdateModal';
import { DeclineJobModal } from './components/DeclineJobModal';
import { 
  fetchWorkerProfile, 
  fetchWorkerAssignedJobs, 
  fetchAvailableWorkPool, 
  fetchSafetyAlertTasks,
  claimOrAcceptAssignment,
  declineAssignment,
  updateCollectionStatus,
  reportFailedCollection,
  getFallbackWorkerProfile
} from './services/workerService';
import { useAuth } from '../context/AuthContext';
import { WasteAssignment, WasteRequest, WorkerProfile, RequestStatus } from '../types/waste';
import { Layers, MapPin, Truck, RefreshCw, CheckCircle2, AlertTriangle, ArrowRight, Eye, ShieldCheck } from 'lucide-react';

interface WorkerAppProps {
  onSwitchToDisposer: () => void;
}

export const WorkerApp: React.FC<WorkerAppProps> = ({ onSwitchToDisposer }) => {
  const { user } = useAuth();

  const [currentWorkerPage, setCurrentWorkerPage] = useState<WorkerPageId>('jobs');
  const [workerProfile, setWorkerProfile] = useState<WorkerProfile>(() => 
    getFallbackWorkerProfile(user?.id || 'demo_worker_1', user?.email || 'worker@thumai.city', user?.name || 'Sanitation Operator')
  );

  const [assignedJobs, setAssignedJobs] = useState<WasteAssignment[]>([]);
  const [availablePool, setAvailablePool] = useState<WasteRequest[]>([]);
  const [safetyAlerts, setSafetyAlerts] = useState<WasteRequest[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Selected job for detailed inspection
  const [selectedJob, setSelectedJob] = useState<WasteRequest | null>(null);

  // Modal States
  const [statusModalRequest, setStatusModalRequest] = useState<WasteRequest | null>(null);
  const [declineModalRequest, setDeclineModalRequest] = useState<WasteRequest | null>(null);
  const [isClaiming, setIsClaiming] = useState<boolean>(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const profileRes = await fetchWorkerProfile(
        user?.id || 'demo_worker_1',
        user?.email || 'worker@thumai.city',
        user?.name
      );
      setWorkerProfile(profileRes.data);

      const [assignedRes, poolRes, safetyRes] = await Promise.all([
        fetchWorkerAssignedJobs(profileRes.data.id),
        fetchAvailableWorkPool(),
        fetchSafetyAlertTasks(),
      ]);

      setAssignedJobs(assignedRes.data);
      setAvailablePool(poolRes.data);
      setSafetyAlerts(safetyRes.data);
    } catch (err: any) {
      console.warn('Error loading worker data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setActionMessage({ type, text });
    setTimeout(() => setActionMessage(null), 4500);
  };

  /**
   * Worker claims an available job from the pool
   */
  const handleClaimJob = async (request: WasteRequest) => {
    setIsClaiming(true);
    try {
      const res = await claimOrAcceptAssignment(request.id, workerProfile);
      if (res.success) {
        showNotification('success', `Job #${request.id.slice(0, 8)} claimed and scheduled!`);
        await loadData();
        if (selectedJob && selectedJob.id === request.id) {
          setSelectedJob({ ...selectedJob, status: 'scheduled' });
        }
      } else {
        showNotification('error', res.error || 'Failed to claim job.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Error claiming assignment.');
    } finally {
      setIsClaiming(false);
    }
  };

  /**
   * Worker declines an assigned job
   */
  const handleDeclineJob = async (reason: string) => {
    if (!declineModalRequest) return;
    try {
      const res = await declineAssignment(declineModalRequest.id, workerProfile.id, reason);
      if (res.success) {
        showNotification('success', `Job #${declineModalRequest.id.slice(0, 8)} declined and released back to pool.`);
        await loadData();
        if (selectedJob && selectedJob.id === declineModalRequest.id) {
          setSelectedJob(null);
        }
      } else {
        showNotification('error', res.error || 'Failed to decline assignment.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Error declining job.');
    }
  };

  /**
   * Worker updates collection status (e.g. In Progress, Completed)
   */
  const handleUpdateStatus = async (newStatus: RequestStatus, notes?: string) => {
    if (!statusModalRequest) return;
    try {
      const res = await updateCollectionStatus(statusModalRequest.id, workerProfile.id, newStatus, notes);
      if (res.success) {
        showNotification('success', `Job #${statusModalRequest.id.slice(0, 8)} updated to ${newStatus.toUpperCase()}!`);
        await loadData();
        if (selectedJob && selectedJob.id === statusModalRequest.id) {
          setSelectedJob({ ...selectedJob, status: newStatus });
        }
      } else {
        showNotification('error', res.error || 'Failed to update status.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Error updating status.');
    }
  };

  /**
   * Worker reports a missed or failed collection
   */
  const handleReportFailed = async (reason: string, notes?: string) => {
    if (!statusModalRequest) return;
    try {
      const res = await reportFailedCollection(statusModalRequest.id, workerProfile.id, reason, notes);
      if (res.success) {
        showNotification('success', `Failed collection recorded for #${statusModalRequest.id.slice(0, 8)}: ${reason}`);
        await loadData();
        if (selectedJob && selectedJob.id === statusModalRequest.id) {
          setSelectedJob({ ...selectedJob, status: 'cancelled' });
        }
      } else {
        showNotification('error', res.error || 'Failed to record missed collection.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Error recording missed pickup.');
    }
  };

  /**
   * Demo certification toggle for testing hazardous safety gate
   */
  const handleToggleCertification = () => {
    setWorkerProfile((prev) => ({
      ...prev,
      is_hazardous_certified: !prev.is_hazardous_certified,
      worker_role: !prev.is_hazardous_certified ? 'hazardous_specialist' : 'collection_crew',
    }));
    showNotification(
      'success',
      !workerProfile.is_hazardous_certified
        ? 'Endorsement granted: Certified Hazardous Specialist'
        : 'Reverted to Standard Sanitation Crew'
    );
  };

  const activeJobCount = assignedJobs.filter(
    (a) => a.assignment_status !== 'completed' && a.assignment_status !== 'declined' && a.assignment_status !== 'failed'
  ).length;

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-[#0f172a] antialiased flex flex-col font-sans selection:bg-emerald-200">
      {/* Worker Header & Bottom Nav */}
      <WorkerNavbar
        currentPage={currentWorkerPage}
        onNavigate={(page) => {
          setSelectedJob(null);
          setCurrentWorkerPage(page);
        }}
        workerProfile={workerProfile}
        activeJobCount={activeJobCount}
        safetyAlertCount={safetyAlerts.length}
        onSwitchToDisposer={onSwitchToDisposer}
      />

      {/* Action Notification Toast */}
      {actionMessage && (
        <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 max-w-sm w-[90%] ${
          actionMessage.type === 'success'
            ? 'bg-emerald-900 text-emerald-100 border-emerald-600'
            : 'bg-rose-900 text-rose-100 border-rose-600'
        }`}>
          {actionMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Main Dynamic View */}
      <main className="flex-1">
        {selectedJob ? (
          <WorkerJobDetailsPage
            request={selectedJob}
            workerProfile={workerProfile}
            isAssignedToCurrentWorker={assignedJobs.some(
              (a) => a.request_id === selectedJob.id && a.assignment_status !== 'completed' && a.assignment_status !== 'declined'
            )}
            onBack={() => setSelectedJob(null)}
            onOpenStatusModal={() => setStatusModalRequest(selectedJob)}
            onOpenDeclineModal={() => setDeclineModalRequest(selectedJob)}
            onClaimJob={() => handleClaimJob(selectedJob)}
            isClaiming={isClaiming}
          />
        ) : (
          <>
            {currentWorkerPage === 'jobs' && (
              <WorkerDashboardPage
                workerProfile={workerProfile}
                assignedJobs={assignedJobs}
                availablePool={availablePool}
                safetyAlerts={safetyAlerts}
                isLoading={isLoading}
                onRefresh={loadData}
                onSelectJob={(req) => setSelectedJob(req)}
                onNavigate={(page) => setCurrentWorkerPage(page)}
                onOpenStatusModal={(req) => setStatusModalRequest(req)}
              />
            )}

            {currentWorkerPage === 'pool' && (
              <div className="max-w-md sm:max-w-3xl mx-auto px-4 py-5 space-y-4 pb-28 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-300">
                  <div>
                    <h1 className="text-lg font-extrabold text-slate-900">Available Work Pool</h1>
                    <p className="text-slate-500 text-xs">Pending requests waiting for pickup in {workerProfile.assigned_zone}</p>
                  </div>
                  <button
                    onClick={loadData}
                    disabled={isLoading}
                    className="p-2 bg-white rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {availablePool.length === 0 ? (
                  <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
                    <Layers className="w-8 h-8 text-slate-400 mx-auto" />
                    <h3 className="font-bold text-slate-800">All Jobs Claimed</h3>
                    <p className="text-slate-500">No pending unassigned routine pickups in your zone right now.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {availablePool.map((req) => (
                      <div
                        key={req.id}
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3 hover:border-emerald-500 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 uppercase">
                              {req.waste_category}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono ml-2">#{req.id.slice(0, 8)}</span>
                          </div>
                          <span className="text-[11px] text-slate-500">{req.preferred_date || 'Today'}</span>
                        </div>

                        <div className="flex items-start gap-1.5 font-bold text-slate-900 text-xs">
                          <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{req.address}</span>
                        </div>

                        <p className="text-slate-600 line-clamp-2">{req.description}</p>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <button
                            onClick={() => setSelectedJob(req)}
                            className="text-slate-600 hover:text-slate-900 font-semibold"
                          >
                            View Manifest
                          </button>
                          <button
                            onClick={() => handleClaimJob(req)}
                            disabled={isClaiming}
                            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex items-center gap-1.5"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Claim Job</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {currentWorkerPage === 'safety' && (
              <WorkerSafetyAlertsPage
                safetyAlerts={safetyAlerts}
                workerProfile={workerProfile}
                isLoading={isLoading}
                onSelectJob={(req) => setSelectedJob(req)}
              />
            )}

            {currentWorkerPage === 'profile' && (
              <WorkerProfilePage
                workerProfile={workerProfile}
                onSwitchToDisposer={onSwitchToDisposer}
                onToggleHazardousEndorsement={handleToggleCertification}
              />
            )}
          </>
        )}
      </main>

      {/* Status Update Modal */}
      {statusModalRequest && (
        <StatusUpdateModal
          request={statusModalRequest}
          isOpen={!!statusModalRequest}
          onClose={() => setStatusModalRequest(null)}
          onUpdateStatus={handleUpdateStatus}
          onReportFailed={handleReportFailed}
        />
      )}

      {/* Decline Job Modal */}
      {declineModalRequest && (
        <DeclineJobModal
          request={declineModalRequest}
          isOpen={!!declineModalRequest}
          onClose={() => setDeclineModalRequest(null)}
          onConfirmDecline={handleDeclineJob}
        />
      )}
    </div>
  );
};
