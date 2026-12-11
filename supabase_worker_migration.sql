-- ==============================================================================
-- ThumAi: Field Worker Portal & Hazardous Specialist Schema Migration
-- ==============================================================================
-- REVIEWED & HARDENED FOR SECURITY, CONCURRENCY, AND SCHEMA PRESERVATION
-- ==============================================================================
-- GUARANTEES:
-- 1. PRESERVES public.waste_requests SCHEMA: Does NOT alter, drop, or mutate columns.
-- 2. STATUS CONSTRAINT COMPLIANCE: Validated against allowed values:
--    ('pending', 'scheduled', 'under_review', 'completed', 'missed', 'cancelled', 'rescheduled').
--    Never writes unsupported values ('accepted' or 'in_progress') to public.waste_requests.status.
-- 3. PRIVILEGE ESCALATION PREVENTION: Ordinary authenticated users CANNOT self-provision
--    or self-certify for hazardous/biomedical waste handling.
-- 4. CONCURRENCY: Row-level FOR UPDATE pessimistic locks combined with a partial
--    UNIQUE INDEX prevent race conditions and duplicate claims.
-- 5. IMMUTABLE AUDIT TRAIL: Missed, declined, and completed collections are recorded
--    in public.waste_status_history while keeping public.waste_requests intact.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Table: public.worker_profiles
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.worker_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    badge_number TEXT NOT NULL UNIQUE,
    worker_role TEXT NOT NULL DEFAULT 'collection_crew' 
        CHECK (worker_role IN ('collection_crew', 'hazardous_specialist', 'dispatcher', 'field_supervisor')),
    assigned_zone TEXT NOT NULL DEFAULT 'Zone A - Central',
    vehicle_plate TEXT DEFAULT 'WS-TRK-104',
    phone TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_hazardous_certified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.worker_profiles ENABLE ROW LEVEL SECURITY;

-- Idempotent policy creation
DROP POLICY IF EXISTS "Allow authenticated users to read worker profiles" ON public.worker_profiles;
CREATE POLICY "Allow authenticated users to read worker profiles"
    ON public.worker_profiles
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow workers to update own non-security profile info" ON public.worker_profiles;
CREATE POLICY "Allow workers to update own non-security profile info"
    ON public.worker_profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Column-level privilege restriction:
-- Revoke all direct updates, then grant ONLY non-security columns to authenticated users
REVOKE INSERT ON public.worker_profiles FROM authenticated;
REVOKE DELETE ON public.worker_profiles FROM authenticated;
REVOKE UPDATE ON public.worker_profiles FROM authenticated;
GRANT UPDATE (name, phone, vehicle_plate, assigned_zone, updated_at) ON public.worker_profiles TO authenticated;

-- BEFORE UPDATE Trigger: Hard barrier against privilege escalation (role / hazardous certification)
CREATE OR REPLACE FUNCTION public.protect_worker_profile_security_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    -- Prevent non-administrative clients from altering security-critical fields
    IF (NEW.is_hazardous_certified IS DISTINCT FROM OLD.is_hazardous_certified)
       OR (NEW.worker_role IS DISTINCT FROM OLD.worker_role)
       OR (NEW.is_active IS DISTINCT FROM OLD.is_active)
       OR (NEW.id IS DISTINCT FROM OLD.id) THEN
        IF current_user NOT IN ('postgres', 'service_role', 'supabase_admin') THEN
            RAISE EXCEPTION 'Unauthorized: Only system administrators may modify worker roles, status, or certifications.';
        END IF;
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_worker_profile ON public.worker_profiles;
CREATE TRIGGER trg_protect_worker_profile
    BEFORE UPDATE ON public.worker_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_worker_profile_security_fields();

-- ------------------------------------------------------------------------------
-- 2. Table: public.waste_assignments
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.waste_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.waste_requests(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    assignment_status TEXT NOT NULL DEFAULT 'assigned'
        CHECK (assignment_status IN ('assigned', 'accepted', 'declined', 'in_progress', 'completed', 'failed')),
    decline_reason TEXT,
    failure_reason TEXT,
    failure_notes TEXT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Partial Unique Index: Concurrency guarantee that only ONE active assignment exists per request
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_assignment 
    ON public.waste_assignments (request_id) 
    WHERE assignment_status IN ('assigned', 'accepted', 'in_progress');

-- Enable RLS
ALTER TABLE public.waste_assignments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to view assignments" ON public.waste_assignments;
CREATE POLICY "Allow authenticated users to view assignments"
    ON public.waste_assignments
    FOR SELECT
    TO authenticated
    USING (true);

-- Direct client-side INSERT/UPDATE/DELETE revoked: assignments MUST be managed via secure functions
REVOKE INSERT ON public.waste_assignments FROM authenticated;
REVOKE UPDATE ON public.waste_assignments FROM authenticated;
REVOKE DELETE ON public.waste_assignments FROM authenticated;

-- ------------------------------------------------------------------------------
-- 3. Table: public.waste_status_history (Audit Trail)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.waste_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.waste_requests(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    previous_status TEXT NOT NULL,
    new_status TEXT NOT NULL,
    reason TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.waste_status_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated users to view status history" ON public.waste_status_history;
CREATE POLICY "Allow authenticated users to view status history"
    ON public.waste_status_history
    FOR SELECT
    TO authenticated
    USING (true);

-- Append-only audit trail: clients cannot insert/modify/delete history rows directly
REVOKE INSERT ON public.waste_status_history FROM authenticated;
REVOKE UPDATE ON public.waste_status_history FROM authenticated;
REVOKE DELETE ON public.waste_status_history FROM authenticated;

-- ------------------------------------------------------------------------------
-- 4. Secure RPC Function: claim_waste_assignment
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.claim_waste_assignment(p_request_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_worker_id UUID;
    v_req RECORD;
    v_worker RECORD;
    v_is_hazardous BOOLEAN := false;
BEGIN
    -- 1. Verify caller authentication
    v_worker_id := auth.uid();
    IF v_worker_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Authentication required.');
    END IF;

    -- 2. Verify worker identity and role (strictly no auto-provisioning)
    SELECT * INTO v_worker 
    FROM public.worker_profiles 
    WHERE id = v_worker_id;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Access denied: User is not a registered field worker.');
    END IF;

    IF NOT COALESCE(v_worker.is_active, false) THEN
        RETURN jsonb_build_object('success', false, 'error', 'Access denied: Worker profile is deactivated.');
    END IF;

    IF v_worker.worker_role NOT IN ('collection_crew', 'hazardous_specialist', 'field_supervisor') THEN
        RETURN jsonb_build_object('success', false, 'error', 'Unauthorized: User role cannot claim field collections.');
    END IF;

    -- 3. Lock target waste request row with pessimistic lock
    SELECT * INTO v_req 
    FROM public.waste_requests 
    WHERE id = p_request_id 
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Waste request not found.');
    END IF;

    IF v_req.status != 'pending' THEN
        RETURN jsonb_build_object('success', false, 'error', 'This job has already been claimed or is no longer pending.');
    END IF;

    -- 4. Check for hazardous / biomedical material classification
    IF v_req.request_type = 'hazard_report' 
       OR v_req.waste_category ILIKE '%biomedical%' 
       OR v_req.waste_category ILIKE '%infectious%' 
       OR v_req.waste_category ILIKE '%hazardous%' 
       OR v_req.waste_category ILIKE '%chemical%' THEN
        v_is_hazardous := true;
    END IF;

    -- 5. Specialist Certification Gate
    IF v_is_hazardous THEN
        IF NOT COALESCE(v_worker.is_hazardous_certified, false) 
           OR v_worker.worker_role NOT IN ('hazardous_specialist', 'field_supervisor') THEN
            RETURN jsonb_build_object(
                'success', false, 
                'error', 'SAFETY RESTRICTION: This request involves hazardous or clinical biomedical waste. Only a Certified Hazardous Waste Specialist may claim it.'
            );
        END IF;
    END IF;

    -- 6. Update master request status to 'scheduled' (valid value in existing check constraint)
    UPDATE public.waste_requests 
    SET status = 'scheduled', 
        updated_at = NOW() 
    WHERE id = p_request_id;

    -- 7. Insert new active assignment
    INSERT INTO public.waste_assignments (
        request_id, 
        worker_id, 
        assignment_status, 
        accepted_at, 
        updated_at
    ) VALUES (
        p_request_id, 
        v_worker_id, 
        'accepted', 
        NOW(), 
        NOW()
    );

    -- 8. Record audit trail entry
    INSERT INTO public.waste_status_history (
        request_id, 
        worker_id, 
        previous_status, 
        new_status, 
        reason,
        notes
    ) VALUES (
        p_request_id, 
        v_worker_id, 
        'pending', 
        'scheduled', 
        'Claimed by worker ' || v_worker.badge_number,
        'Assignment accepted by ' || v_worker.name || ' (' || v_worker.badge_number || ')'
    );

    RETURN jsonb_build_object(
        'success', true, 
        'message', 'Job successfully claimed and scheduled.',
        'request_id', p_request_id,
        'badge_number', v_worker.badge_number
    );

EXCEPTION
    WHEN unique_violation THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Concurrency conflict: This assignment has already been claimed by another worker.'
        );
END;
$$;

-- Restrict execution: Revoke from PUBLIC, grant only to authenticated users
REVOKE ALL ON FUNCTION public.claim_waste_assignment(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_waste_assignment(UUID) TO authenticated;

-- ------------------------------------------------------------------------------
-- 5. Secure RPC Function: update_waste_assignment_status
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_waste_assignment_status(
    p_request_id UUID,
    p_new_status TEXT,
    p_notes TEXT DEFAULT NULL,
    p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_worker_id UUID;
    v_assignment RECORD;
    v_req RECORD;
    v_target_req_status TEXT;
BEGIN
    -- 1. Authentication Check
    v_worker_id := auth.uid();
    IF v_worker_id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Authentication required.');
    END IF;

    -- 2. Validate Allowed Status Transition
    IF p_new_status NOT IN ('in_progress', 'completed', 'failed', 'declined') THEN
        RETURN jsonb_build_object('success', false, 'error', 'Invalid status. Must be in_progress, completed, failed, or declined.');
    END IF;

    -- 3. Lock active assignment owned by the calling worker
    SELECT * INTO v_assignment 
    FROM public.waste_assignments 
    WHERE request_id = p_request_id 
      AND worker_id = v_worker_id 
      AND assignment_status IN ('assigned', 'accepted', 'in_progress')
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'No active assignment found for this worker and request.');
    END IF;

    -- 4. Lock corresponding master waste request
    SELECT * INTO v_req 
    FROM public.waste_requests 
    WHERE id = p_request_id 
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Waste request not found.');
    END IF;

    -- 5. Map assignment status to existing valid public.waste_requests.status values:
    -- Allowed waste_requests.status: pending, scheduled, under_review, completed, missed, cancelled, rescheduled
    IF p_new_status = 'in_progress' THEN
        -- En Route: waste_requests remains 'scheduled'
        v_target_req_status := 'scheduled';

        UPDATE public.waste_assignments 
        SET assignment_status = 'in_progress', 
            started_at = COALESCE(started_at, NOW()), 
            updated_at = NOW() 
        WHERE id = v_assignment.id;

    ELSIF p_new_status = 'completed' THEN
        -- Collection completed: waste_requests becomes 'completed'
        v_target_req_status := 'completed';

        UPDATE public.waste_assignments 
        SET assignment_status = 'completed', 
            completed_at = NOW(), 
            updated_at = NOW() 
        WHERE id = v_assignment.id;

    ELSIF p_new_status = 'failed' THEN
        -- Collection missed/failed: waste_requests becomes 'missed'
        v_target_req_status := 'missed';

        UPDATE public.waste_assignments 
        SET assignment_status = 'failed', 
            failure_reason = p_reason, 
            failure_notes = p_notes, 
            updated_at = NOW() 
        WHERE id = v_assignment.id;

    ELSIF p_new_status = 'declined' THEN
        -- Declined: waste_requests reset to 'pending' so dispatch pool can reassign
        v_target_req_status := 'pending';

        UPDATE public.waste_assignments 
        SET assignment_status = 'declined', 
            decline_reason = p_reason, 
            updated_at = NOW() 
        WHERE id = v_assignment.id;
    END IF;

    -- 6. Update master waste_requests row with valid status
    UPDATE public.waste_requests 
    SET status = v_target_req_status, 
        updated_at = NOW() 
    WHERE id = p_request_id;

    -- 7. Record immutable audit trail
    INSERT INTO public.waste_status_history (
        request_id,
        worker_id,
        previous_status,
        new_status,
        reason,
        notes
    ) VALUES (
        p_request_id,
        v_worker_id,
        v_assignment.assignment_status,
        p_new_status,
        p_reason,
        COALESCE(p_notes, 'Status transitioned to ' || p_new_status || ' by worker')
    );

    RETURN jsonb_build_object(
        'success', true, 
        'assignment_status', p_new_status,
        'request_status', v_target_req_status
    );
END;
$$;

-- Restrict execution: Revoke from PUBLIC, grant only to authenticated users
REVOKE ALL ON FUNCTION public.update_waste_assignment_status(UUID, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_waste_assignment_status(UUID, TEXT, TEXT, TEXT) TO authenticated;

-- ==============================================================================
-- 6. Rollback / Down Migration (For reference or reversal)
-- ==============================================================================
/*
-- To completely roll back this migration in reverse order:
DROP FUNCTION IF EXISTS public.update_waste_assignment_status(UUID, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.claim_waste_assignment(UUID);
DROP TRIGGER IF EXISTS trg_protect_worker_profile ON public.worker_profiles;
DROP FUNCTION IF EXISTS public.protect_worker_profile_security_fields();
DROP TABLE IF EXISTS public.waste_status_history CASCADE;
DROP TABLE IF EXISTS public.waste_assignments CASCADE;
DROP TABLE IF EXISTS public.worker_profiles CASCADE;
*/
