# ThumAi — Modern Waste Management & AI Hazard Governance

ThumAi is a responsive, modern waste-management web application designed for **households, apartments, commercial facilities, and hospitals**. It provides real **Ultralytics YOLO AI** (`yolo26n.pt`) computer vision for preliminary hazard detection, direct integration with your existing **Supabase** database (`public.waste_requests` table), and clinical biomedical waste handling protocols.

---

## 🚀 Live Services

- **Frontend (Web Application):** [http://127.0.0.1:5173/](http://127.0.0.1:5173/) or [http://localhost:5173/](http://localhost:5173/)
- **Backend (FastAPI YOLO Service):** [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
- **Interactive API Documentation:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) (Swagger UI)
- **Health Check Endpoint:** [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite, TypeScript | Modern, high-performance mobile-first user interface |
| **Styling** | Tailwind CSS v4 | Forest-green (`#14532d`), off-white (`#f8faf8`), and charcoal palette |
| **Icons** | Lucide React | Clean, accessible iconography |
| **Charts** | Recharts | Material stream distribution and weekly fleet collection modeling |
| **Backend** | Python + FastAPI + Uvicorn | High-performance asynchronous microservice for AI inference |
| **AI Vision** | Ultralytics YOLO (`yolo26n.pt`) | Real bounding-box object detection, confidence scoring, and hazard evaluation |
| **Database & Auth** | Supabase PostgreSQL + Row Level Security | Direct integration with existing `public.waste_requests` schema |

---

## 📁 Project Directory Structure

```text
wastesafe/
├── .gitignore               # Root gitignore (model weights, virtual environments, node_modules)
├── README.md                # Project documentation and Windows run guide
├── backend/
│   ├── .gitignore           # Backend gitignore (*.pt, *.onnx, .venv/, __pycache__/, *.log)
│   ├── main.py              # FastAPI server (CORS, /health, /detect, safety governance)
│   ├── requirements.txt     # Python dependencies (fastapi, uvicorn, ultralytics, pillow)
│   ├── test_backend.py      # Automated test suite (health, detect, 5MB limit, bad files)
│   └── yolo26n.pt           # Ultralytics YOLO26 Nano pretrained model weights
└── frontend/
    ├── public/              # Static assets and favicons
    ├── src/
    │   ├── components/      # Navbar, Footer, SafetyAlertBanner
    │   ├── context/         # AuthContext (Supabase Auth + Role personas)
    │   ├── pages/           # 9 Full Pages:
    │   │   ├── WelcomeAuthPage.tsx       # 1. Welcome & Auth
    │   │   ├── DashboardPage.tsx         # 2. Operational Dashboard
    │   │   ├── PickupRequestPage.tsx     # 3. Request a Waste Pickup
    │   │   ├── HazardDetectionPage.tsx   # 4. AI Hazard Detection (YOLO)
    │   │   ├── MyReportsPage.tsx         # 5. My Reports & Request Details
    │   │   ├── SchedulePage.tsx          # 6. Collection Schedule & Missed Reports
    │   │   ├── InsightsPage.tsx          # 7. Waste Insights & Ecological Reports
    │   │   ├── SegregationGuidePage.tsx  # 8. Segregation Guide (4-Bin & Hospital)
    │   │   └── SettingsPage.tsx          # 9. Notifications & Supabase Config
    │   ├── services/
    │   │   ├── api.ts                    # Backend API client for YOLO detection
    │   │   └── supabaseClient.ts         # Supabase client adapter & offline fallback
    │   ├── types/
    │   │   └── waste.ts                  # TypeScript interfaces for requests & YOLO
    │   ├── App.tsx                       # Master router & state coordinator
    │   ├── index.css                     # Tailwind CSS & theme tokens
    │   └── main.tsx                      # Vite React entry point
    ├── index.html                        # Application HTML shell
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

---

## 🐍 Backend Setup & Run Guide (Windows PowerShell)

### 1. Prerequisites
- Python 3.10+ (Tested with Python 3.14 on Windows)
- PowerShell 5.1 or PowerShell 7+

### 2. Virtual Environment Setup
Open PowerShell and navigate to the `backend` folder:
```powershell
cd "C:\Users\Nandita S\.gemini\antigravity\scratch\wastesafe\backend"

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
.\.venv\Scripts\Activate.ps1

# Upgrade pip and install dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Model Weights (`yolo26n.pt`)
- The backend uses the official pretrained lightweight **`yolo26n.pt`** model (~5.3 MB).
- **Automatic Download:** If `yolo26n.pt` is not present locally, Ultralytics downloads it automatically on first initialization from GitHub release assets (`https://github.com/ultralytics/assets/releases/download/v8.4.0/yolo26n.pt`).
- **Compatibility Notes:** Fully compatible with `ultralytics>=8.1.0` and `torch>=2.0.0` on CPU and CUDA.

### 4. Environment Variables
- `CORS_ORIGIN`: Configures allowed origins for the local React frontend (default: `http://localhost:5173,http://127.0.0.1:5173`). Wildcard `*` is not used.
- `YOLO_MODEL_PATH`: Specifies the model weight file (default: `yolo26n.pt`).

To customize in PowerShell:
```powershell
$env:CORS_ORIGIN = "http://localhost:5173,http://127.0.0.1:5173"
```

### 5. Start the FastAPI YOLO Server
```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
The server will start at `http://127.0.0.1:8000`.

---

## 🧪 Testing the Backend Endpoints

An automated test suite is included in `backend/test_backend.py`. It tests:
1. `GET /health` and model loading status.
2. `POST /detect` with image uploads and structured JSON response.
3. Strict **5 MB upload limit enforcement** (returns HTTP 413 for oversized files).
4. **MIME type and file corruption validation** (returns HTTP 400 for non-image files).
5. Real object detection with bounding box coordinates and confidence percentages.

To run the automated tests:
```powershell
cd "C:\Users\Nandita S\.gemini\antigravity\scratch\wastesafe\backend"
python test_backend.py
```

### Manual PowerShell Testing
#### Check Health:
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/health" -Method Get | ConvertTo-Json
```
Response:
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

#### Upload Image for Hazard Detection:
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

Invoke-RestMethod -Uri "http://127.0.0.1:8000/detect" -Method Post -ContentType "multipart/form-data; boundary=$boundary" -Body $body | ConvertTo-Json -Depth 5
```

---

## 🛡️ AI Safety Principles & Biomedical Governance

1. **Preliminary Visual Detections:** All API responses include an explicit notice: detections are automated preliminary visual evaluations, not certified chemical or biological hazard classifications.
2. **Absence of Detection != Safety:** A pretrained generic computer vision model cannot detect microscopic pathogens, colorless toxic chemicals, radioactive isotopes, or unmarked pharmaceutical vials. If zero objects are detected, the system flags the item as `EVALUATION_REQUIRED` with `human_review_required: true`. It is **never** classified as safe.
3. **Hospital Biomedical Protocol:** Hospital clinical waste (dressings, syringes, blood vials, sharps, anatomical specimens) is strictly prohibited from ordinary municipal collections. The backend automatically injects explicit handling instructions directing users to route items into certified color-coded containers (Yellow/Red/White/Blue) for authorized Common Bio-medical Waste Treatment Facilities (CBWTF).
4. **File Validation & Protection:** Strict 5 MB payload limit (HTTP 413) and Pillow byte verification (HTTP 400) prevent server memory exhaustion and invalid file submissions.
5. **No Secret Exposure:** The backend does not store or expose any Supabase service-role keys or credentials.

---

## 🌐 Frontend Setup & AI Detection Integration (Windows PowerShell)

### 1. Environment Configuration (`.env`)
The React frontend configures the AI detection backend URL via `VITE_AI_API_URL`:
```ini
# frontend/.env
VITE_AI_API_URL=http://localhost:8000
VITE_API_BASE_URL=http://localhost:8000
```
- If undefined, it gracefully defaults to `http://localhost:8000`.
- The user can also override the API URL dynamically inside the in-app **Settings** page.

### 2. Starting the Frontend
```powershell
cd "C:\Users\Nandita S\.gemini\antigravity\scratch\wastesafe\frontend"
npm install
npm.cmd run dev -- --host 127.0.0.1 --port 5173
```
Visit [http://localhost:5173/](http://localhost:5173/) in your web browser.

### 3. Step-by-Step UI Image Upload, Hazard Reporting & Supabase Walkthrough
1. **Open the App:** Navigate to [http://localhost:5173/](http://localhost:5173/) and sign in with your Supabase account (or register a new user on the **Welcome / Auth** page).
2. **AI Hazard Scan:** Click on **AI Hazard Detection** in the navigation header.
3. **Backend Status Check:** Notice the top-right status pill displaying `Backend: Online (yolo26n.pt)`.
4. **Select / Drag Image:** Click on the upload zone or drag an image (`JPEG`, `PNG`, `WebP`, or `BMP`) under 5 MB.
   - The UI immediately renders a preview, filename, and file size.
   - If an oversized file (> 5 MB) or invalid format is dropped, client-side validation immediately blocks submission.
5. **Analyze Image:** Click the green **Analyze Waste Image** button.
   - Displays real-time loading phases: *"Uploading image to FastAPI..."* followed by *"Running Ultralytics YOLO (yolo26n) neural inference..."*.
6. **Inspect Live YOLO Results:**
   - **Annotated Image:** Displays bounding boxes drawn around detected objects directly from the backend.
   - **Object Breakdown:** Displays labels (`bottle`, `knife`, `person`, `tv`, etc.) and exact confidence percentages.
   - **Empty Detection Case:** If zero objects are detected, a dedicated purple alert explains that no standard objects were identified and that absence of detection does NOT mean the waste is safe.
   - **Human-Review Warning:** Red/amber warning card for sharps, e-waste, or unclassified items with clinical handling directives.
7. **Lodge Official Hazard Report to Supabase:**
   - Directly underneath the detections, fill out the **Lodge Official Hazard Report to Supabase** form.
   - Review the prefilled description (text-only, containing YOLO predictions, risk level, confidence, and instructions — **no base64**).
   - Enter your pickup / incident address.
   - Select your preferred assessment date.
   - Click **Submit Hazard Report to Supabase**.
   - The report is inserted into `public.waste_requests` with `request_type = 'hazard_report'` and `user_id = auth.uid()`.
   - The UI verifies the response and displays a confirmed green manifest card with the Supabase Record ID.
8. **View in My Reports:**
   - Click **View in My Reports** (or navigate to **My Reports** in the navbar).
   - The page displays all requests for the signed-in user, clearly distinguishing:
     - 🔴 **Hazard Reports** (`request_type = 'hazard_report'`) with high-priority alert icons.
     - 🟢 **Routine Pickups** (`request_type = 'routine_pickup'`).
     - 🟡 **Missed Collections** (`request_type = 'missed_pickup'`).
     - 🟣 **Service Complaints** (`request_type = 'service_complaint'`).
   - Filter by Request Type (All, Hazard Reports, Routine Pickups, etc.) and Status.
   - Click **Details** on any row to open the full request manifest.
9. **AI Failure Fallback:**
   - If the FastAPI server is stopped or an inference error occurs, the UI displays an option: **"Preserve Report for Human Review (Without AI)"**.
   - This allows users to report urgent hazards without fabricating AI detections, preserving the report with `status = 'pending'`.

---

## 🗄️ Supabase Database Schema

The frontend connects directly to your existing `public.waste_requests` table:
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
Configure your Supabase URL and Anon Key in `frontend/.env` or in the in-app **Settings** page.

---

## 👷 Field Worker & Hazardous Specialist App

ThumAi includes a responsive **Field Worker App** that operates seamlessly alongside the Disposer App while connecting to the same Supabase project and YOLO AI microservice.

### How to Access the Worker Portal
- **In-App Switcher:** Click the **Field Worker** button in the top navigation bar or user profile dropdown.
- **Direct URL:** Append `?portal=worker` to the URL: `http://localhost:5173/?portal=worker`.
- **Return to Disposer Portal:** Click the **Disposer Portal** button in the top worker bar.

### Worker Core Features
1. **Field Worker Sign-In & Profile:** Displays real badge number (`#WS-XXXX`), vehicle plate, assigned operational zone (`Zone A - Central`), and specialist certification badges.
2. **Operational KPI Dashboard:** Live counts of active assigned jobs, open dispatch pool items, completed tasks, and critical safety reviews.
3. **Dispatch Work Pool & Claiming:** Allows field operators to review pending collections in their zone and claim them atomically.
4. **Safety Review Tasks:** Dedicated stream for AI-flagged hazard reports and clinical biomedical waste.
5. **Specialist Certification Gate:** Ordinary collection crew members are blocked from claiming hazardous or biomedical waste without verified `is_hazardous_certified = true`.
6. **Job Manifest & Navigation:** Full customer address, direct link to open turn-by-turn routing in Google Maps, category details, and disposer instructions.
7. **Lifecycle Status Updates:** Field workers can transition assignments from `accepted` -> `in_progress` (En Route) -> `completed` (Collected) with automated timestamps.
8. **Failed Collection & Missed Pickup Reporting:** Log failure reasons (e.g. *Access Blocked*, *Prohibited Items Found*, *Container Damaged*, *Payload Exceeded*) and detailed notes while preserving the original request in `public.waste_status_history`.
9. **Job Decline with Dispatch Release:** Workers can decline a job with a mandatory operational reason, releasing the request back to `pending` for other crews.

---

## 🛡️ Database Concurrency & Security Architecture

The Field Worker integration is backed by `supabase_worker_migration.sql`:
1. **Preservation Guarantee:** Leaves `public.waste_requests` completely unmodified and intact.
2. **`public.worker_profiles` Table:** Enforces role-based permissions with Row Level Security. Clients cannot self-elevate `worker_role` or `is_hazardous_certified`.
3. **`public.waste_assignments` Table:** Tracks assignment states (`assigned`, `accepted`, `in_progress`, `completed`, `failed`).
4. **Duplicate Claim Prevention:** Enforces concurrency via a PostgreSQL partial unique index:
   ```sql
   CREATE UNIQUE INDEX idx_unique_active_assignment 
   ON public.waste_assignments (request_id) 
   WHERE assignment_status IN ('assigned', 'accepted', 'in_progress');
   ```
5. **Atomic Claiming RPC (`claim_waste_assignment`):** Employs `SELECT ... FOR UPDATE` row-level locking to guarantee two workers cannot claim the same request simultaneously, while blocking uncertified crew from claiming hazardous or biomedical waste.
6. **Audit Trail (`public.waste_status_history`):** Preserves original requests when collections are missed, failed, or rescheduled, logging timestamps and reasons.

### Running the Worker Schema Migration in Supabase
1. Open your **Supabase Dashboard** -> **SQL Editor**.
2. Open `supabase_worker_migration.sql` from the project root.
3. Paste the contents and click **Run**.
4. The tables, RLS policies, unique index, and `claim_waste_assignment` function will be created safely without affecting your existing `public.waste_requests` data.

---

## 📞 Interactive Voice Response (IVR) Telephony Feature

ThumAi features an independent **IVR Telephony Module** allowing citizens and facilities without web access to interact with the waste ecosystem over standard telephone calls.

### Stage A: Isolated Local Development Simulator
- **Accessing the Simulator:** Click **Voice IVR** in the main navigation bar or navigate to the IVR panel.
- **Features:**
  - Real-time DTMF keypad (1-9, *, #) with dual-tone audio synthesis.
  - Live bilingual voice transcript in **English** and **தமிழ் (Tamil)**.
  - Option 1: Routine Waste Pickup (Dry Recyclable, Wet Organic, General Waste, Zone Selection).
  - Option 2: Report Missed Collection (Timeline & Zone).
  - Option 3: Immediate Hazard / Clinical Alert with clearance safety instructions.
  - Option 4: Identity-verified Request Status Inquiry (PIN & Ticket ID verification).
  - Automatic ticket generation adhering strictly to `public.waste_requests` schema.

### Stage B: Real Telephony Provider Integration (Exotel / Twilio)
- **Architecture:** `Inbound Caller` $\rightarrow$ `Telephony Provider (Exotel ExoPhone)` $\rightarrow$ `Passthru Webhook` $\rightarrow$ `FastAPI /api/ivr/webhook/inbound` $\rightarrow$ `Voice XML / DTMF Gather`.
- **Environment Configuration:**
  ```env
  EXOTEL_API_KEY=your_exotel_api_key
  EXOTEL_API_TOKEN=your_exotel_api_token
  EXOTEL_SUBDOMAIN=your_exotel_subdomain
  EXOTEL_VIRTUAL_NUMBER=your_exophone_number
  ```
- **Webhook Security:** HMAC SHA-256 signature verification via `X-Exotel-Signature` header.
- **Idempotency:** Unique `CallSid` / transaction tokens prevent duplicate request generation on network retries.
- **Status:** Backend webhook adapter implemented; awaiting user-approved provider credential deployment.




