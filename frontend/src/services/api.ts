import { DetectionResponse } from '../types/waste';

// Default development base URL for the FastAPI YOLO service
const DEFAULT_API_BASE_URL = 'http://localhost:8000';
const LOCAL_STORAGE_KEY_API_URL = 'thumai_api_url';
const LEGACY_STORAGE_KEY_API_URL = 'wastesafe_api_url';

/**
 * Resolves the backend API base URL from Vite environment variables (VITE_AI_API_URL or VITE_API_BASE_URL),
 * localStorage overrides, or the default localhost:8000.
 */
export function getApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_AI_API_URL || import.meta.env.VITE_API_BASE_URL;
  const storedUrl = localStorage.getItem(LOCAL_STORAGE_KEY_API_URL) || localStorage.getItem('thuimai_api_url') || localStorage.getItem(LEGACY_STORAGE_KEY_API_URL);
  return (storedUrl || envUrl || DEFAULT_API_BASE_URL).replace(/\/$/, '');
}

/**
 * Saves a custom API URL into localStorage for testing against different backend endpoints.
 */
export function saveApiBaseUrl(url: string): void {
  localStorage.setItem(LOCAL_STORAGE_KEY_API_URL, url.trim().replace(/\/$/, ''));
}

/**
 * Queries the FastAPI /health endpoint to check service status, model availability, and CORS origins.
 */
export async function checkBackendHealth(): Promise<{
  isOnline: boolean;
  status?: string;
  yoloLoaded?: boolean;
  modelName?: string;
  error?: string;
  corsOrigins?: string[];
}> {
  const baseUrl = getApiBaseUrl();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    let response: Response;
    try {
      response = await fetch(`${baseUrl}/health`, { signal: controller.signal });
    } catch (err: any) {
      if (err.name === 'AbortError') throw err;
      // Fallback to /api/health if standard /health isn't mapped on an external server
      response = await fetch(`${baseUrl}/api/health`, { signal: controller.signal });
    }
    clearTimeout(timeoutId);

    if (!response.ok) {
      return { isOnline: false, error: `Backend returned HTTP ${response.status}` };
    }
    const data = await response.json();
    return {
      isOnline: true,
      status: data.status,
      yoloLoaded: data.yolo_loaded,
      modelName: data.model_name,
      error: data.error,
      corsOrigins: data.cors_origins,
    };
  } catch (err: any) {
    return {
      isOnline: false,
      error:
        err.name === 'AbortError'
          ? 'Connection timed out'
          : `FastAPI backend is offline or unreachable at ${baseUrl}`,
    };
  }
}

/**
 * Sends a selected image to the FastAPI /detect endpoint as multipart/form-data.
 * NOTE: Does NOT manually set the Content-Type header so that the browser automatically
 * constructs the proper boundary delimiter (e.g., multipart/form-data; boundary=...).
 */
export async function detectWasteHazard(file: File): Promise<DetectionResponse> {
  const baseUrl = getApiBaseUrl();
  const formData = new FormData();
  formData.append('file', file);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000); // 25s timeout for large uploads/inference

  try {
    const response = await fetch(`${baseUrl}/detect`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
      // No Content-Type header set: browser sets boundary automatically
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorDetail = `Detection failed with HTTP ${response.status}`;
      try {
        const errJson = await response.json();
        if (errJson.detail) {
          errorDetail = typeof errJson.detail === 'string' ? errJson.detail : JSON.stringify(errJson.detail);
        }
      } catch {
        if (response.status === 413) {
          errorDetail = 'File size exceeds the 5 MB limit. Please upload an image smaller than 5 MB.';
        } else if (response.status === 400) {
          errorDetail = 'Unsupported or corrupted image file. Please provide a valid JPEG, PNG, or WebP image.';
        }
      }
      throw new Error(errorDetail);
    }

    return await response.json();
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('YOLO inference request timed out after 25 seconds. Please verify the backend is responsive.');
    }
    if (err.message && (err.message.includes('Failed to fetch') || err.message.includes('NetworkError'))) {
      throw new Error(
        `Unable to connect to the FastAPI backend at ${baseUrl}. Ensure the Python server is running on port 8000.`
      );
    }
    throw err;
  }
}
