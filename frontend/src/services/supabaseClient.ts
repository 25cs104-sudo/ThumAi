import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { WasteRequest, RequestStatus, RequestType } from '../types/waste';

const LOCAL_STORAGE_KEY_URL = 'thumai_supabase_url';
const LOCAL_STORAGE_KEY_KEY = 'thumai_supabase_anon_key';
const LEGACY_STORAGE_KEY_URL = 'wastesafe_supabase_url';
const LEGACY_STORAGE_KEY_KEY = 'wastesafe_supabase_anon_key';

/**
 * Validates that a provided key is strictly an anon (public) key and NEVER a service_role key.
 */
function assertNotServiceRoleKey(key: string): void {
  if (!key) return;
  const lower = key.toLowerCase();
  if (lower.includes('service_role')) {
    throw new Error(
      'SECURITY VIOLATION: A service_role key was provided. Never expose a service_role key in client-side code! Please use the anon (public) key from your Supabase dashboard.'
    );
  }

  // Attempt base64 decode of JWT payload to check role claim
  try {
    const parts = key.split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(atob(parts[1]));
      if (payload.role === 'service_role') {
        throw new Error(
          'SECURITY VIOLATION: The provided JWT has the "service_role" role. Never expose this secret key in the browser! Please use your public "anon" key.'
        );
      }
    }
  } catch (err: any) {
    if (err.message && err.message.includes('SECURITY VIOLATION')) {
      throw err;
    }
  }
}

/**
 * Retrieves current Supabase credentials, prioritizing Vite environment variables.
 */
export function getSupabaseCredentials(): { url: string; anonKey: string; isConfigured: boolean } {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const storedUrl = localStorage.getItem(LOCAL_STORAGE_KEY_URL) || localStorage.getItem('thuimai_supabase_url') || localStorage.getItem(LEGACY_STORAGE_KEY_URL) || '';
  const storedKey = localStorage.getItem(LOCAL_STORAGE_KEY_KEY) || localStorage.getItem('thuimai_supabase_anon_key') || localStorage.getItem(LEGACY_STORAGE_KEY_KEY) || '';

  const url = (envUrl || storedUrl).trim();
  const anonKey = (envKey || storedKey).trim();

  assertNotServiceRoleKey(anonKey);

  const isConfigured = 
    Boolean(url) && 
    Boolean(anonKey) && 
    !url.includes('your-project-ref') && 
    !anonKey.includes('your-anon-key');

  return {
    url,
    anonKey,
    isConfigured,
  };
}

/**
 * Persists Supabase credentials into localStorage for custom project testing.
 */
export function saveSupabaseCredentials(url: string, anonKey: string): void {
  const trimmedKey = anonKey.trim();
  assertNotServiceRoleKey(trimmedKey);

  localStorage.setItem(LOCAL_STORAGE_KEY_URL, url.trim());
  localStorage.setItem(LOCAL_STORAGE_KEY_KEY, trimmedKey);
  cachedClient = null;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;

  const { url, anonKey, isConfigured } = getSupabaseCredentials();
  if (isConfigured && url && anonKey) {
    try {
      assertNotServiceRoleKey(anonKey);
      cachedClient = createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return cachedClient;
    } catch (err) {
      console.warn('Failed to initialize Supabase client:', err);
      return null;
    }
  }
  return null;
}

export const supabase = getSupabaseClient();

export function isSupabaseConfigured(): boolean {
  return getSupabaseCredentials().isConfigured;
}

/**
 * Inspects whether Supabase Storage has an accessible private bucket configured for waste photos.
 */
export async function checkSupabaseStorageConfigured(): Promise<{
  isConfigured: boolean;
  bucketName?: string;
  error?: string;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return { isConfigured: false, error: 'Supabase credentials are not configured.' };
  }

  try {
    // Check for 'waste-reports' or 'waste-photos' bucket
    const { data: bucketData, error: bucketError } = await client.storage.getBucket('waste-reports');
    if (!bucketError && bucketData) {
      return { isConfigured: true, bucketName: 'waste-reports' };
    }

    const { data: altData, error: altError } = await client.storage.getBucket('waste-photos');
    if (!altError && altData) {
      return { isConfigured: true, bucketName: 'waste-photos' };
    }

    return {
      isConfigured: false,
      error: bucketError?.message || altError?.message || 'Storage bucket not found',
    };
  } catch (err: any) {
    return { isConfigured: false, error: err.message || 'Storage check failed' };
  }
}

/**
 * Uploads a waste photo to a private Supabase Storage bucket if configured.
 * Strictly avoids exposing private photos publicly and never stores base64 data in the database.
 */
export async function uploadWastePhotoIfConfigured(
  file: File,
  userId: string
): Promise<{ success: boolean; storagePath?: string; message?: string; isConfigured: boolean }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, isConfigured: false, message: 'Supabase is not configured.' };
  }

  const { isConfigured, bucketName } = await checkSupabaseStorageConfigured();
  if (!isConfigured || !bucketName) {
    return {
      success: false,
      isConfigured: false,
      message: 'Supabase Storage is not configured. The photo remains a local browser session preview and is not uploaded to cloud storage.',
    };
  }

  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${userId}/${Date.now()}_${safeName}`;

    const { data, error } = await client.storage
      .from(bucketName)
      .upload(storagePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      return {
        success: false,
        isConfigured: true,
        message: `Storage upload failed: ${error.message}. Continuing with local preview.`,
      };
    }

    return {
      success: true,
      isConfigured: true,
      storagePath: data?.path || storagePath,
      message: 'Photo securely stored in private Supabase Storage bucket.',
    };
  } catch (err: any) {
    return {
      success: false,
      isConfigured: true,
      message: err.message || 'Error uploading file to storage.',
    };
  }
}

/**
 * Fetch waste requests from the existing public.waste_requests table for the authenticated user.
 * Row Level Security (RLS) restricts rows to auth.uid() == user_id.
 */
export async function fetchWasteRequests(userId?: string): Promise<{
  data: WasteRequest[];
  isLiveSupabase: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();

  if (!client) {
    return {
      data: [],
      isLiveSupabase: false,
      error: 'Supabase credentials are not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file or Settings.',
    };
  }

  try {
    let query = client
      .from('waste_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) {
      return {
        data: [],
        isLiveSupabase: true,
        error: error.message,
      };
    }
    return {
      data: (data as WasteRequest[]) || [],
      isLiveSupabase: true,
    };
  } catch (err: any) {
    return {
      data: [],
      isLiveSupabase: true,
      error: err.message || 'Failed to fetch waste requests from database.',
    };
  }
}

/**
 * Insert a new request into the existing public.waste_requests table.
 * Reuses existing schema:
 * id, user_id, request_type, waste_category, description, address, preferred_date, status, created_at, updated_at
 * Allowed request_type values: routine_pickup, missed_pickup, service_complaint, hazard_report
 */
export async function createWasteRequest(
  newRequest: {
    user_id: string;
    request_type: RequestType;
    waste_category: string;
    description: string;
    address: string;
    preferred_date: string;
    status?: RequestStatus;
  }
): Promise<{ success: boolean; data?: WasteRequest; isLiveSupabase: boolean; error?: string }> {
  const client = getSupabaseClient();

  if (!client) {
    return {
      success: false,
      isLiveSupabase: false,
      error: 'Supabase credentials are not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file or Settings.',
    };
  }

  if (!newRequest.user_id) {
    return {
      success: false,
      isLiveSupabase: true,
      error: 'Authentication Required: Cannot submit request without an authenticated user ID.',
    };
  }

  const validTypes: RequestType[] = ['routine_pickup', 'missed_pickup', 'service_complaint', 'hazard_report'];
  if (!validTypes.includes(newRequest.request_type)) {
    return {
      success: false,
      isLiveSupabase: true,
      error: `Invalid request_type "${newRequest.request_type}". Allowed values are: ${validTypes.join(', ')}.`,
    };
  }

  // Safety protection: Do not allow base64 in description
  if (newRequest.description.includes('data:image/') || newRequest.description.includes('base64,')) {
    return {
      success: false,
      isLiveSupabase: true,
      error: 'Invalid Payload: Base64 image data must not be stored in the description field.',
    };
  }

  try {
    const payload = {
      user_id: newRequest.user_id,
      request_type: newRequest.request_type,
      waste_category: newRequest.waste_category,
      description: newRequest.description.trim(),
      address: newRequest.address.trim(),
      preferred_date: newRequest.preferred_date,
      status: newRequest.status || 'pending',
    };

    const { data, error } = await client
      .from('waste_requests')
      .insert([payload])
      .select()
      .single();

    if (error) {
      return {
        success: false,
        isLiveSupabase: true,
        error: error.message,
      };
    }

    return {
      success: true,
      data: data as WasteRequest,
      isLiveSupabase: true,
    };
  } catch (err: any) {
    return {
      success: false,
      isLiveSupabase: true,
      error: err.message || 'Database insert failed.',
    };
  }
}

/**
 * Cancel an existing waste request by updating its status to 'cancelled'.
 */
export async function cancelWasteRequest(id: string): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  if (!client) {
    return { success: false, error: 'Supabase is not configured' };
  }

  try {
    const { error } = await client
      .from('waste_requests')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to cancel request.' };
  }
}

/**
 * Test connectivity to public.waste_requests using the provided credentials.
 */
export async function testSupabaseConnection(
  url: string, 
  key: string
): Promise<{ ok: boolean; message: string }> {
  try {
    assertNotServiceRoleKey(key);
    const testClient = createClient(url.trim(), key.trim());
    const { error } = await testClient.from('waste_requests').select('id').limit(1);
    if (error) {
      return { ok: false, message: `Supabase returned: ${error.message}` };
    }
    return { ok: true, message: 'Successfully connected to table public.waste_requests!' };
  } catch (err: any) {
    return { ok: false, message: err.message || 'Connection test failed.' };
  }
}
