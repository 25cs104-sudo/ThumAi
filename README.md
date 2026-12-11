# ThumAi — AI-Enabled Waste Management and Hazard Governance Platform

ThumAi is a modern, responsive waste management platform designed to streamline waste collection, improve operational coordination, and strengthen hazardous waste governance across households, residential communities, commercial establishments, and healthcare facilities.

The platform integrates **Ultralytics YOLO-based computer vision** (`yolo26n.pt`) for preliminary visual hazard detection, **Supabase PostgreSQL** for authentication and data management, and dedicated biomedical waste handling protocols to support safer waste collection and disposal workflows.

ThumAi provides two integrated interfaces: a **Disposer Portal** for citizens and organizations and a **Field Worker Portal** for collection personnel and certified hazardous waste specialists. An additional Interactive Voice Response (IVR) module extends essential services to users without reliable internet or web application access.

---

## Table of Contents

1. [Platform Overview](#platform-overview)
2. [Local Development Services](#local-development-services)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Backend Setup and Configuration](#backend-setup-and-configuration)
6. [Backend Testing](#backend-testing)
7. [AI Safety and Biomedical Waste Governance](#ai-safety-and-biomedical-waste-governance)
8. [Frontend Setup and Configuration](#frontend-setup-and-configuration)
9. [AI Hazard Detection and Reporting Workflow](#ai-hazard-detection-and-reporting-workflow)
10. [Supabase Database Integration](#supabase-database-integration)
11. [Field Worker and Hazardous Specialist Portal](#field-worker-and-hazardous-specialist-portal)
12. [Database Concurrency and Security Architecture](#database-concurrency-and-security-architecture)
13. [Interactive Voice Response (IVR) Module](#interactive-voice-response-ivr-module)

---

## Platform Overview

ThumAi brings waste management operations, preliminary hazard identification, and collection coordination into a unified web-based platform.

### Core Capabilities

- **Waste Collection Management:** Supports pickup requests from households, apartments, commercial establishments, and hospitals.
- **AI-Assisted Hazard Detection:** Uses a pretrained Ultralytics YOLO model to identify visible objects and provide preliminary risk indicators.
- **Hazard Reporting:** Enables users to submit structured hazard reports directly to Supabase.
- **Biomedical Waste Governance:** Implements dedicated handling instructions for clinical and biomedical waste.
- **Collection Coordination:** Connects waste requests with field workers through a structured assignment and dispatch workflow.
- **Worker Certification:** Restricts hazardous and biomedical waste assignments to appropriately certified personnel.
- **Operational Insights:** Provides collection statistics, waste distribution information, and reporting capabilities.
- **Bilingual IVR Support:** Provides telephone-based access through English and Tamil interaction flows.
- **Human Review Integration:** Preserves reporting and escalation workflows when automated AI detection is unavailable or inconclusive.

---

## Local Development Services

The following endpoints are used during local development.

| Service | Local Endpoint |
|---|---|
| Frontend Application | `http://localhost:5173/` |
| FastAPI Backend | `http://127.0.0.1:8000/` |
| Interactive API Documentation | `http://127.0.0.1:8000/docs` |
| Backend Health Check | `http://127.0.0.1:8000/health` |

The frontend and backend operate as separate services and communicate through HTTP API requests.

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19, Vite, TypeScript | Responsive application interface and component architecture |
| Styling | Tailwind CSS v4 | Consistent styling and responsive layouts |
| Icons | Lucide React | Interface iconography |
| Data Visualization | Recharts | Waste distribution and operational analytics |
| Backend | Python, FastAPI, Uvicorn | Asynchronous API services and AI inference |
| Computer Vision | Ultralytics YOLO (`yolo26n.pt`) | Object detection, bounding-box generation, and confidence scoring |
| Database | Supabase PostgreSQL | Persistent storage and request management |
| Authentication | Supabase Auth | User authentication and access management |
| Database Security | PostgreSQL Row Level Security (RLS) | Access control and data protection |
| Image Processing | Pillow | Image validation and processing |

### Architecture Overview

The platform follows a modular client-server architecture:

1. The React frontend manages user interactions and application workflows.
2. The FastAPI backend processes image uploads and executes YOLO inference.
3. Supabase manages authentication, waste requests, worker profiles, assignments, and operational records.
4. The Field Worker Portal retrieves and updates collection assignments.
5. The IVR module provides an alternative interaction channel through simulated or provider-based telephone workflows.

---

## Project Structure

```text
wastesafe/
├── .gitignore
├── README.md
├── backend/
│   ├── .gitignore
│   ├── main.py
│   ├── requirements.txt
│   ├── test_backend.py
│   └── yolo26n.pt
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar
    │   │   ├── Footer
    │   │   └── SafetyAlertBanner
    │   │
    │   ├── context/
    │   │   └── AuthContext
    │   │
    │   ├── pages/
    │   │   ├── WelcomeAuthPage.tsx
    │   │   ├── DashboardPage.tsx
    │   │   ├── PickupRequestPage.tsx
    │   │   ├── HazardDetectionPage.tsx
    │   │   ├── MyReportsPage.tsx
    │   │   ├── SchedulePage.tsx
    │   │   ├── InsightsPage.tsx
    │   │   ├── SegregationGuidePage.tsx
    │   │   └── SettingsPage.tsx
    │   │
    │   ├── services/
    │   │   ├── api.ts
    │   │   └── supabaseClient.ts
    │   │
    │   ├── types/
    │   │   └── waste.ts
    │   │
    │   ├── App.tsx
    │   ├── index.css
    │   └── main.tsx
    │
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

---

## Backend Setup and Configuration

The backend is implemented using Python and FastAPI. It provides REST API endpoints for image processing, YOLO inference, health monitoring, and hazard-related operations.

### 1. Prerequisites

- Python 3.10 or later.
- Windows PowerShell 5.1 or PowerShell 7+.
- Git.
- Internet connectivity for initial dependency and model downloads.

### 2. Create and Activate a Virtual Environment

Open PowerShell and navigate to the backend directory:

```powershell
cd "C:\path\to\wastesafe\backend"

# Create a virtual environment
python -m venv .venv

# Activate the environment
.\.venv\Scripts\Activate.ps1

# Upgrade pip
pip install --upgrade pip

# Install backend dependencies
pip install -r requirements.txt
```

### 3. YOLO Model Configuration

The backend uses the pretrained Ultralytics YOLO26 Nano model:

`yolo26n.pt`

**Model initialization:**

- The model is lightweight and intended for efficient inference.
- If the weights are unavailable locally, Ultralytics can download them automatically during initialization.
- The downloaded weights are stored locally for subsequent use.
- Inference can be configured for CPU or compatible CUDA environments, subject to the installed PyTorch build and hardware support.

Official model asset reference:

[Ultralytics Model Assets](https://github.com/ultralytics/assets/releases/download/v8.4.0/yolo26n.pt)

### 4. Environment Variables

The backend supports the following configuration variables:

| Variable | Description | Default |
|---|---|---|
| `CORS_ORIGIN` | Permitted frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `YOLO_MODEL_PATH` | Location of YOLO model weights | `yolo26n.pt` |

Configure the allowed frontend origins in PowerShell:

```powershell
$env:CORS_ORIGIN = "http://localhost:5173,http://127.0.0.1:5173"
```

The backend uses explicitly configured CORS origins rather than a wildcard configuration.

### 5. Start the FastAPI Server

```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

The backend will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

---

## Backend Testing

The backend includes an automated test suite located at:

`backend/test_backend.py`

The test suite covers the following areas:

| Test Category | Description |
|---|---|
| Health Monitoring | Validates the `/health` endpoint and model initialization status |
| Image Detection | Tests image uploads through the `/detect` endpoint |
| Upload Restrictions | Verifies enforcement of the 5 MB upload limit |
| File Validation | Tests MIME type validation and corrupted image rejection |
| Detection Results | Validates bounding-box coordinates, object labels, and confidence scores |

### Execute the Test Suite

```powershell
cd "C:\path\to\wastesafe\backend"

python test_backend.py
```

### Manual API Testing

**Health Check**

```powershell
Invoke-RestMethod `
  -Uri "http://127.0.0.1:8000/health" `
  -Method Get | ConvertTo-Json
```

Example response:

```json
{
  "status": "healthy",
  "yolo_loaded": true,
  "model_name": "yolo26n.pt",
  "error": null,
  "cors_origins": [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
  ]
}
```

**Image Upload and Detection**

```powershell
$filePath = "C:\path\to\sample_waste.jpg"
$boundary = [System.Guid]::NewGuid().ToString()
$fileBytes = [System.IO.File]::ReadAllBytes($filePath)
$fileEnc = [System.Text.Encoding]::GetEncoding('iso-8859-1').GetString($fileBytes)

$body = (
    "--$boundary`r`n" +
    "Content-Disposition: form-data; name=`"file`"; filename=`"sample_waste.jpg`"`r`n" +
    "Content-Type: image/jpeg`r`n`r`n$fileEnc`r`n--$boundary--`r`n"
)

Invoke-RestMethod `
  -Uri "http://127.0.0.1:8000/detect" `
  -Method Post `
  -ContentType "multipart/form-data; boundary=$boundary" `
  -Body $body | ConvertTo-Json -Depth 5
```

---

## AI Safety and Biomedical Waste Governance

ThumAi adopts a safety-oriented approach to automated visual analysis. AI-generated predictions are treated as preliminary indicators rather than definitive hazard classifications.

### 1. Preliminary Visual Assessment

All AI detection responses include an explicit notice stating that automated visual predictions do not constitute certified chemical, biological, or clinical hazard assessments.

### 2. Absence of Detection Does Not Indicate Safety

A general-purpose pretrained computer vision model cannot reliably identify every hazardous substance or condition.

Examples include:

- Microscopic pathogens.
- Colourless toxic chemicals.
- Radioactive isotopes.
- Unmarked pharmaceutical containers.
- Substances that cannot be distinguished through visible appearance alone.

When no objects are detected, the system assigns an `EVALUATION_REQUIRED` state and sets:

```json
{
  "human_review_required": true
}
```

The absence of a detection is never interpreted as confirmation that the waste is safe.

### 3. Biomedical Waste Handling Protocol

Clinical and biomedical waste must not enter ordinary municipal waste collection streams.

Examples include:

- Contaminated dressings.
- Used syringes and sharps.
- Blood-contaminated materials.
- Clinical specimens.
- Anatomical waste.

The backend provides handling instructions directing users towards the applicable biomedical waste segregation categories:

| Container Colour | General Waste Category |
|---|---|
| Yellow | Human and animal anatomical waste, soiled waste, and specified biomedical waste |
| Red | Contaminated recyclable plastic waste |
| White (Translucent) | Waste sharps, including metals |
| Blue | Glassware and metallic implants |

Biomedical waste must be handled and transferred through authorized Common Bio-medical Waste Treatment Facilities (CBWTF), in accordance with applicable regulations.

### 4. Upload Validation and Protection

The backend implements:

- A maximum image payload size of 5 MB.
- HTTP 413 responses for oversized uploads.
- HTTP 400 responses for invalid or corrupted image submissions.
- Pillow-based image byte verification.

These controls help reduce invalid submissions and unnecessary resource consumption.

### 5. Credential Protection

The backend does not expose Supabase service-role credentials or privileged database keys through its API responses.

---

## Frontend Setup and Configuration

The frontend is developed using React 19, Vite, TypeScript, and Tailwind CSS v4.

### 1. Environment Configuration

Create an environment file inside the frontend directory:

`frontend/.env`

Configure the AI backend endpoints:

```ini
VITE_AI_API_URL=http://localhost:8000
VITE_API_BASE_URL=http://localhost:8000
```

If these variables are not defined, the application defaults to:

`http://localhost:8000`

The backend URL can also be modified through the application's Settings interface.

Configure the Supabase project URL and public Anon Key through the supported environment variables or application settings.

### 2. Install Dependencies and Start the Frontend

Open a separate PowerShell terminal:

```powershell
cd "C:\path\to\wastesafe\frontend"

npm install

npm.cmd run dev -- --host 127.0.0.1 --port 5173
```

Open the application:

`http://localhost:5173/`

**Development requirement:** Keep the FastAPI backend and Vite frontend running in separate terminal sessions.

---

## AI Hazard Detection and Reporting Workflow

The application integrates frontend image uploads, backend YOLO inference, and Supabase-based hazard reporting into a unified workflow.

### Step 1: User Authentication

Open the application and sign in using an existing Supabase account or register through the Welcome / Authentication page.

### Step 2: Access AI Hazard Detection

Navigate to **AI Hazard Detection** through the application navigation interface.

### Step 3: Verify Backend Connectivity

The interface displays the backend connection status and the configured model information.

Example:

`Backend: Online (yolo26n.pt)`

### Step 4: Upload a Waste Image

Users can select or drag and drop an image in JPEG, PNG, WebP, or BMP format.

The interface displays:

- Image preview.
- File name.
- File size.
- Upload validation status.

Images exceeding the 5 MB limit or using unsupported formats are rejected before submission.

### Step 5: Execute AI Inference

Select **Analyze Waste Image** to initiate the detection process.

The interface displays processing stages, including image upload and YOLO inference.

### Step 6: Review Detection Results

The backend returns structured detection results containing:

- Annotated image with detected-object bounding boxes.
- Identified object labels.
- Confidence percentages.
- Detection coordinates.
- Preliminary risk indicators.
- Human-review instructions where applicable.

If no objects are identified, the application explicitly communicates that the result does not establish that the waste is safe.

Additional warnings are displayed for items requiring further assessment or specialized handling.

### Step 7: Submit an Official Hazard Report

Users can submit the detection results through the **Lodge Official Hazard Report to Supabase** form.

The submission process includes:

1. Reviewing the automatically generated report description.
2. Entering the pickup or incident address.
3. Selecting a preferred assessment date.
4. Submitting the report.

The report description contains relevant YOLO predictions, confidence values, risk indicators, and handling instructions. Image data is not embedded as Base64 in the report description.

The application inserts the report into:

`public.waste_requests`

With the following key values:

```text
request_type = 'hazard_report'
user_id = auth.uid()
```

Upon successful insertion, the application displays a confirmation containing the Supabase record identifier.

### Step 8: Track Reports

Users can access submitted requests through **My Reports**.

The interface distinguishes between:

| Request Type | Description |
|---|---|
| `hazard_report` | Hazard-related submissions |
| `routine_pickup` | Regular waste collection requests |
| `missed_pickup` | Missed collection reports |
| `service_complaint` | Service-related complaints |

Users can filter requests by type and status and access detailed request information.

### Step 9: AI Failure Fallback

If the AI backend is unavailable or an inference operation fails, the application provides an alternative reporting option:

**Preserve Report for Human Review (Without AI)**

This allows users to submit urgent hazard reports without generating or fabricating AI predictions.

The request is preserved with:

```text
status = 'pending'
```

This ensures that reporting remains available even when automated detection services are unavailable.

---

## Supabase Database Integration

ThumAi integrates with an existing Supabase PostgreSQL project.

The primary waste request table is:

`public.waste_requests`

### Database Schema

The following represents the expected core table structure:

```sql
CREATE TABLE public.waste_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    request_type TEXT NOT NULL,
    waste_category TEXT NOT NULL,
    description TEXT NOT NULL,
    address TEXT NOT NULL,
    preferred_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);
```

### Configuration

Configure the following Supabase credentials:

- Supabase Project URL.
- Supabase Anon Key (publishable client credential, where applicable).

Credentials can be configured through:

1. `frontend/.env`
2. The in-application Settings interface.

Database access is governed by the configured Supabase authentication and Row Level Security policies.

---

## Field Worker and Hazardous Specialist Portal

ThumAi includes a dedicated **Field Worker Portal** that operates alongside the Disposer Portal.

Both interfaces connect to the same Supabase project and AI backend infrastructure.

### Accessing the Worker Portal

The portal can be accessed through either of the following methods:

**In-App Navigation:** Select the Field Worker option from the main navigation bar or user profile dropdown.

**Direct URL:**

```text
http://localhost:5173/?portal=worker
```

**Return to Disposer Portal:** Use the Disposer Portal option in the worker navigation interface.

### Core Worker Features

| Feature | Description |
|---|---|
| Worker Authentication and Profile | Displays worker identification, vehicle information, operational zone, and specialist certification status |
| Operational Dashboard | Presents assigned jobs, available dispatch requests, completed collections, and pending safety reviews |
| Dispatch Work Pool | Enables workers to review and claim eligible collection requests within their operational zone |
| Safety Review Stream | Provides a dedicated workflow for AI-flagged hazards and biomedical waste |
| Certification Verification | Restricts hazardous waste assignments to appropriately certified personnel |
| Job Manifest | Displays customer addresses, waste categories, collection instructions, and Google Maps navigation links |
| Assignment Lifecycle | Supports assignment transitions from `accepted` to `in_progress` and `completed` |
| Failed Collection Reporting | Records collection failures, reasons, and operational notes |
| Job Declining | Allows workers to decline assignments with a mandatory reason and release requests back into the dispatch pool |

### Hazardous Waste Certification Gate

The system implements a certification-based assignment restriction.

Workers without the following verified attribute cannot claim hazardous or biomedical waste assignments:

```text
is_hazardous_certified = true
```

This restriction separates routine collection responsibilities from specialized waste-handling operations.

### Assignment Status Lifecycle

```text
assigned
   |
   v
accepted
   |
   v
in_progress
   |
   v
completed
```

Additional failure and release workflows preserve operational accountability.

### Failed Collection and Missed Pickup Reporting

Workers can record collection failures using predefined operational reasons, including:

- Access Blocked.
- Prohibited Items Found.
- Container Damaged.
- Payload Exceeded.

Additional notes can be recorded while maintaining the original waste request and its associated status history.

---

## Database Concurrency and Security Architecture

The Field Worker Portal is supported by the migration script:

`supabase_worker_migration.sql`

The migration introduces the worker management and assignment infrastructure while preserving the existing `public.waste_requests` table.

### 1. Existing Data Preservation

The migration does not modify the existing `public.waste_requests` table structure or remove its records.

### 2. Worker Profiles

The following table manages worker identities and permissions:

`public.worker_profiles`

It supports:

- Worker identification.
- Role-based permissions.
- Hazardous waste certification.
- Row Level Security enforcement.

Clients are prevented from independently elevating their worker roles or modifying their hazardous waste certification status.

### 3. Waste Assignments

The following table manages collection assignments:

`public.waste_assignments`

It tracks assignment states:

- `assigned`
- `accepted`
- `in_progress`
- `completed`
- `failed`

### 4. Duplicate Assignment Prevention

A PostgreSQL partial unique index prevents multiple active assignments from being created for the same waste request.

```sql
CREATE UNIQUE INDEX idx_unique_active_assignment
ON public.waste_assignments (request_id)
WHERE assignment_status IN (
    'assigned',
    'accepted',
    'in_progress'
);
```

### 5. Atomic Assignment Claiming

The database exposes an RPC function:

`claim_waste_assignment`

The function uses PostgreSQL row-level locking through:

```sql
SELECT ... FOR UPDATE
```

This ensures that concurrent workers cannot successfully claim the same request simultaneously.

The function also enforces certification restrictions for hazardous and biomedical waste assignments.

### 6. Operational Audit Trail

The table:

`public.waste_status_history`

Maintains an operational record of collection status changes, including:

- Missed collections.
- Failed assignments.
- Rescheduling events.
- Associated timestamps.
- Recorded operational reasons.

This preserves the original request while maintaining a traceable history of subsequent actions.

### Running the Worker Database Migration

1. Open the Supabase Dashboard.
2. Navigate to **SQL Editor**.
3. Open `supabase_worker_migration.sql` from the project root.
4. Execute the migration script.
5. Verify the creation of the worker tables, RLS policies, unique index, and `claim_waste_assignment` function.

Review the migration and confirm compatibility with the existing database before applying it.

---

## Interactive Voice Response (IVR) Module

ThumAi incorporates an independent **Interactive Voice Response (IVR) module** to extend waste management services to citizens and facilities without dependable internet connectivity.

The module provides an alternative telephone-based interaction channel for initiating waste requests, reporting missed collections, and communicating urgent hazards.

### Stage A: Local IVR Development Simulator

The application includes an isolated IVR simulator accessible through the Voice IVR navigation option.

#### Simulator Capabilities

- Interactive DTMF keypad supporting `0–9`, `*`, and `#`.
- Dual-tone audio synthesis for keypad interactions.
- Real-time bilingual voice transcript.
- English and Tamil language support.
- Structured menu-based interaction.
- Waste request generation using the existing database schema.

#### IVR Menu Structure

| Option | Function | Description |
|---|---|---|
| 1 | Routine Waste Pickup | Initiates collection requests for dry recyclables, wet organic waste, and general waste, including zone selection |
| 2 | Missed Collection | Enables users to report missed pickups and provide relevant timeline and zone information |
| 3 | Hazard / Clinical Alert | Initiates urgent hazard reporting and provides preliminary safety instructions |
| 4 | Request Status Inquiry | Supports identity-verified status enquiries using a PIN and ticket identifier |

The simulator follows the existing waste request data structure to maintain consistency with the primary application.

### Stage B: External Telephony Integration

The IVR architecture is designed to support integration with external telephony providers such as Exotel and Twilio.

#### Proposed Integration Architecture

```text
Inbound Caller
      |
      v
Telephony Provider
(Exotel / Twilio)
      |
      v
Inbound Passthru Webhook
      |
      v
FastAPI IVR Endpoint
/api/ivr/webhook/inbound
      |
      v
Voice XML / DTMF Gather
      |
      v
IVR Interaction Workflow
      |
      v
Supabase Request Management
```

#### Environment Configuration

Configure the following provider credentials through backend environment variables:

```env
EXOTEL_API_KEY=your_exotel_api_key
EXOTEL_API_TOKEN=your_exotel_api_token
EXOTEL_SUBDOMAIN=your_exotel_subdomain
EXOTEL_VIRTUAL_NUMBER=your_exophone_number
```

#### Integration Security and Reliability

The telephony integration incorporates the following mechanisms:

**Webhook Signature Verification**

HMAC-SHA256 signature verification through the `X-Exotel-Signature` header.

**Idempotent Request Processing**

Unique `CallSid` identifiers and transaction tokens prevent duplicate request generation when network retries occur.

**Provider Credential Isolation**

Telephony credentials are maintained in backend environment configuration rather than exposed through the frontend.

#### Implementation Status

The FastAPI webhook adapter has been implemented. External telephony activation is pending provider credential configuration and deployment approval.

---

## Project Objectives

ThumAi aims to establish a more coordinated and safety-conscious waste management workflow by combining:

1. Digital waste collection and reporting.
2. AI-assisted preliminary visual hazard identification.
3. Structured biomedical waste handling protocols.
4. Certified field worker assignment and dispatch.
5. Database-level concurrency and access controls.
6. Operational monitoring and reporting.
7. Bilingual telephone-based service accessibility.

The platform is designed to support a connected waste management ecosystem in which citizens, organizations, collection personnel, and specialized waste handlers can interact through a unified operational infrastructure.

---

**ThumAi — Connecting Waste Management, Intelligent Detection, and Safer Collection Operations.**




