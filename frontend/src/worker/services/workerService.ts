import { 
  WasteRequest, 
  WasteAssignment, 
  WasteStatusHistory, 
  WorkerProfile, 
  RequestStatus, 
  AssignmentStatus 
} from '../../types/waste';
import { getSupabaseClient, isSupabaseConfigured } from '../../services/supabaseClient';

/**
 * Worker Service: Database-backed operations for Field Sanitation & Hazardous Specialists.
 * Connects directly to Supabase with fallback to local state where tables are pending migration.
 */

// Fallback session worker profile when public.worker_profiles is pending migration
export function getFallbackWorkerProfile(userId: string, email: string, name?: string): WorkerProfile {
  return {
    id: userId,
    email: email,
    name: name || email.split('@')[0] || 'Field Worker',
    badge_number: `WS-${userId.slice(0, 4).toUpperCase()}`,
    worker_role: 'collection_crew',
    assigned_zone: 'Zone A - Central',
    vehicle_plate: 'WS-TRK-104',
    is_active: true,
    is_hazardous_certified: false,
    phone: '+1 (555) 019-2834',
    created_at: new Date().toISOString(),
  };
}

/**
 * Fetch or initialize the worker profile from public.worker_profiles.
 */
export async function fetchWorkerProfile(userId: string, userEmail: string, userName?: string): Promise<{
  data: WorkerProfile;
  isLiveDatabase: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return {
      data: getFallbackWorkerProfile(userId, userEmail, userName),
      isLiveDatabase: false,
      error: 'Supabase credentials not configured.',
    };
  }

  try {
    const { data, error } = await client
      .from('worker_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) {
      // Return profile with role information
      return {
        data: getFallbackWorkerProfile(userId, userEmail, userName),
        isLiveDatabase: false,
        error: error?.message,
      };
    }

    return {
      data: data as WorkerProfile,
      isLiveDatabase: true,
    };
  } catch (err: any) {
    return {
      data: getFallbackWorkerProfile(userId, userEmail, userName),
      isLiveDatabase: false,
      error: err.message,
    };
  }
}

/**
 * Fetch assigned jobs for the authenticated field worker.
 * Queries public.waste_assignments joined with public.waste_requests, or falls back to scheduled requests.
 */
export async function fetchWorkerAssignedJobs(workerId: string): Promise<{
  data: WasteAssignment[];
  isLiveDatabase: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { data: [], isLiveDatabase: false };
  }

  try {
    // 1. Try querying dedicated waste_assignments table
    const { data: assignments, error: assignError } = await client
      .from('waste_assignments')
      .select('*, request:waste_requests(*)')
      .eq('worker_id', workerId)
      .order('assigned_at', { ascending: false });

    if (!assignError && assignments) {
      return {
        data: assignments as WasteAssignment[],
        isLiveDatabase: true,
      };
    }

    // 2. Fallback if waste_assignments table migration is pending:
    // query active scheduled/in_progress requests from public.waste_requests
    const { data: requests, error: reqError } = await client
      .from('waste_requests')
      .select('*')
      .in('status', ['scheduled', 'in_progress'])
      .order('preferred_date', { ascending: true });

    if (reqError) {
      return { data: [], isLiveDatabase: true, error: reqError.message };
    }

    const syntheticAssignments: WasteAssignment[] = (requests || []).map((req: WasteRequest) => ({
      id: `assign_${req.id.slice(0, 8)}`,
      request_id: req.id,
      worker_id: workerId,
      assignment_status: req.status === 'in_progress' ? 'in_progress' : 'assigned',
      assigned_at: req.created_at,
      request: req,
    }));

    return {
      data: syntheticAssignments,
      isLiveDatabase: true,
    };
  } catch (err: any) {
    return { data: [], isLiveDatabase: true, error: err.message };
  }
}

/**
 * Fetch available pool of pending requests that can be claimed by field workers in their zone.
 */
export async function fetchAvailableWorkPool(): Promise<{
  data: WasteRequest[];
  isLiveDatabase: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { data: [], isLiveDatabase: false };
  }

  try {
    const { data, error } = await client
      .from('waste_requests')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], isLiveDatabase: true, error: error.message };
    }

    return {
      data: (data as WasteRequest[]) || [],
      isLiveDatabase: true,
    };
  } catch (err: any) {
    return { data: [], isLiveDatabase: true, error: err.message };
  }
}

/**
 * Fetch high-priority safety review tasks (suspected hazards and biomedical reports).
 */
export async function fetchSafetyAlertTasks(): Promise<{
  data: WasteRequest[];
  isLiveDatabase: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { data: [], isLiveDatabase: false };
  }

  try {
    const { data, error } = await client
      .from('waste_requests')
      .select('*')
      .or('request_type.eq.hazard_report,waste_category.ilike.%Biomedical%,waste_category.ilike.%Hazardous%')
      .order('created_at', { ascending: false });

    if (error) {
      return { data: [], isLiveDatabase: true, error: error.message };
    }

    return {
      data: (data as WasteRequest[]) || [],
      isLiveDatabase: true,
    };
  } catch (err: any) {
    return { data: [], isLiveDatabase: true, error: err.message };
  }
}

/**
 * Claim/Accept a waste assignment.
 * Enforces atomic conflict prevention and safety checks strictly via the database RPC function.
 * Direct write fallbacks to public.waste_requests are disabled to prevent security bypasses.
 */
export async function claimOrAcceptAssignment(
  requestId: string,
  _worker: WorkerProfile
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { success: false, error: 'Database is not configured.' };
  }

  try {
    // Invoke secure atomic RPC function with row locking, certification checks, and concurrency protection
    const { data: rpcRes, error: rpcErr } = await client.rpc('claim_waste_assignment', {
      p_request_id: requestId,
    });

    if (rpcErr) {
      return { 
        success: false, 
        error: `Database procedure error: ${rpcErr.message}. Ensure supabase_worker_migration.sql has been executed in your Supabase project.` 
      };
    }

    if (rpcRes && !rpcRes.success) {
      return { success: false, error: rpcRes.error || 'Failed to claim assignment.' };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to claim assignment.' };
  }
}

/**
 * Decline an assignment with a mandatory reason.
 * Invokes update_waste_assignment_status to atomically set assignment_status to 'declined'
 * and reset request status to 'pending' for the dispatch pool.
 */
export async function declineAssignment(
  requestId: string,
  _workerId: string,
  declineReason: string
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { success: false, error: 'Database is not configured.' };
  }

  try {
    const { data: rpcRes, error: rpcErr } = await client.rpc('update_waste_assignment_status', {
      p_request_id: requestId,
      p_new_status: 'declined',
      p_reason: declineReason.trim(),
      p_notes: `Declined by worker. Reason: ${declineReason.trim()}`,
    });

    if (rpcErr) {
      return { 
        success: false, 
        error: `Database procedure error: ${rpcErr.message}. Ensure supabase_worker_migration.sql has been executed in your Supabase project.` 
      };
    }

    if (rpcRes && !rpcRes.success) {
      return { success: false, error: rpcRes.error || 'Failed to decline assignment.' };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to decline assignment.' };
  }
}

/**
 * Updates collection status with real-time timestamps (e.g. 'in_progress', 'completed').
 * Routes through update_waste_assignment_status to map to valid public.waste_requests.status values.
 */
export async function updateCollectionStatus(
  requestId: string,
  _workerId: string,
  newStatus: RequestStatus,
  operationalNotes?: string
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { success: false, error: 'Database is not configured.' };
  }

  try {
    const { data: rpcRes, error: rpcErr } = await client.rpc('update_waste_assignment_status', {
      p_request_id: requestId,
      p_new_status: newStatus,
      p_notes: operationalNotes?.trim() || null,
      p_reason: null,
    });

    if (rpcErr) {
      return { 
        success: false, 
        error: `Database procedure error: ${rpcErr.message}. Ensure supabase_worker_migration.sql has been executed in your Supabase project.` 
      };
    }

    if (rpcRes && !rpcRes.success) {
      return { success: false, error: rpcRes.error || 'Failed to update collection status.' };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update collection status.' };
  }
}

/**
 * Report a failed or missed collection with a mandatory reason.
 * Invokes update_waste_assignment_status to set assignment to 'failed' and request status to 'missed'.
 */
export async function reportFailedCollection(
  requestId: string,
  _workerId: string,
  failureReason: string,
  detailedNotes?: string
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    return { success: false, error: 'Database is not configured.' };
  }

  try {
    const { data: rpcRes, error: rpcErr } = await client.rpc('update_waste_assignment_status', {
      p_request_id: requestId,
      p_new_status: 'failed',
      p_reason: failureReason,
      p_notes: detailedNotes?.trim() || `Collection missed/failed: ${failureReason}`,
    });

    if (rpcErr) {
      return { 
        success: false, 
        error: `Database procedure error: ${rpcErr.message}. Ensure supabase_worker_migration.sql has been executed in your Supabase project.` 
      };
    }

    if (rpcRes && !rpcRes.success) {
      return { success: false, error: rpcRes.error || 'Failed to report missed collection.' };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to report missed collection.' };
  }
}
