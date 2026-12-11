export type RequestType = 
  | 'routine_pickup'
  | 'missed_pickup'
  | 'service_complaint'
  | 'hazard_report';

export const REQUEST_TYPE_LABELS: Record<RequestType, string> = {
  routine_pickup: 'Routine Scheduled Pickup',
  missed_pickup: 'Missed Pickup Report',
  service_complaint: 'Service Complaint',
  hazard_report: 'Hazardous Waste Report',
};

export type WasteCategory =
  | 'Dry Recyclable'
  | 'Wet Organic / Food'
  | 'E-Waste'
  | 'Biomedical / Infectious'
  | 'Hazardous Chemical'
  | 'Construction & Demolition'
  | 'General Waste';

export type RequestStatus =
  | 'pending'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface WasteRequest {
  id: string;
  user_id: string;
  request_type: RequestType;
  waste_category: WasteCategory;
  description: string;
  address: string;
  preferred_date: string;
  status: RequestStatus;
  created_at: string;
  updated_at?: string;
  notes?: string;
  hazard_flag?: boolean;
}

export interface YoloDetection {
  label: string;
  confidence: number;
  confidence_percent: number;
  category: string;
  bounding_box: [number, number, number, number];
}

export interface DetectionResponse {
  success: boolean;
  filename: string;
  image_size?: { width: number; height: number };
  detection_count: number;
  detections: YoloDetection[];
  primary_category: string;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'EVALUATION_REQUIRED';
  human_review_required: boolean;
  hazard_warning: string;
  handling_instructions: string;
  safety_disclaimer: string;
  preliminary_notice?: string;
  biomedical_directive?: string;
  annotated_image?: string;
}

export type UserRole = 
  | 'household'
  | 'apartment_admin'
  | 'hospital_staff'
  | 'business_facility';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  facility_name?: string;
  address: string;
  phone?: string;
}

export interface CollectionEvent {
  id: string;
  day: string;
  date: string;
  category: WasteCategory;
  zone: string;
  timeWindow: string;
  frequency: string;
  vehicleType: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'delayed';
}

export type WorkerRole = 
  | 'sanitation_driver'
  | 'collection_crew'
  | 'hazardous_specialist'
  | 'depot_supervisor';

export const WORKER_ROLE_LABELS: Record<WorkerRole, string> = {
  sanitation_driver: 'Sanitation Truck Driver',
  collection_crew: 'Field Collection Crew',
  hazardous_specialist: 'Certified Hazardous Specialist',
  depot_supervisor: 'Operations / Depot Supervisor',
};

export interface WorkerProfile {
  id: string; // auth.users UUID
  email: string;
  name: string;
  badge_number: string;
  worker_role: WorkerRole;
  assigned_zone: string;
  vehicle_plate?: string;
  is_active: boolean;
  is_hazardous_certified: boolean;
  phone?: string;
  created_at?: string;
}

export type AssignmentStatus = 
  | 'assigned'
  | 'accepted'
  | 'declined'
  | 'in_progress'
  | 'completed'
  | 'missed'
  | 'failed';

export interface WasteAssignment {
  id: string;
  request_id: string;
  worker_id: string;
  assignment_status: AssignmentStatus;
  decline_reason?: string;
  failure_reason?: string;
  assigned_at: string;
  accepted_at?: string;
  completed_at?: string;
  request?: WasteRequest;
}

export interface WasteStatusHistory {
  id: string;
  request_id: string;
  changed_by: string;
  previous_status: RequestStatus;
  new_status: RequestStatus;
  notes?: string;
  reason?: string;
  created_at: string;
}

