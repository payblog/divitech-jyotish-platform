-- =============================================================================
-- Divitech Jyotish Platform — PostgreSQL Schema (Future Node / Cloud Run Tier)
-- Divitech Technologies Private Limited (divitech.in | support@cashngifts.in)
--
-- Note: The static GitHub Pages build runs strictly client-side with a
-- localStorage vault. Apply this DDL when enabling optional Cloud Run sync.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. profiles: User-owned birth profiles with explicit privacy/consent defaults
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id       UUID,                                   -- Nullable for anonymous/session-scoped migration
    label               TEXT NOT NULL CHECK (char_length(label) BETWEEN 1 AND 80),
    full_name           TEXT NOT NULL DEFAULT '' CHECK (char_length(full_name) <= 160),
    date_of_birth       DATE NOT NULL CHECK (date_of_birth BETWEEN DATE '1800-01-01' AND DATE '2200-12-31'),
    birth_time          TIME,                                   -- Optional for future Vedic/Jyotish chart engines
    birth_place         TEXT,
    timezone_iana       TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    preferred_locale    TEXT NOT NULL DEFAULT 'en' CHECK (preferred_locale IN ('en', 'bn', 'hi')),
    is_private          BOOLEAN NOT NULL DEFAULT TRUE,          -- Private by default
    ai_consent_granted  BOOLEAN NOT NULL DEFAULT FALSE,         -- Explicit consent gate for AI proxy calls
    ai_consent_at       TIMESTAMPTZ,
    metadata            JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_profiles_owner_active
    ON profiles (owner_user_id, created_at DESC)
    WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_profiles_dob
    ON profiles (date_of_birth)
    WHERE deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- 2. results: Deterministic engine outputs + auditable calculation traces
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS results (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    partner_profile_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
    engine              TEXT NOT NULL CHECK (
                            engine IN ('indian', 'chaldean', 'pythagorean', 'personal_year_cycle', 'compatibility')
                        ),
    rule_pack_version   TEXT NOT NULL,                          -- e.g. '1.0.0'
    options             JSONB NOT NULL DEFAULT '{}'::jsonb,     -- e.g. {"preserveMaster": true, "startYear": 2027}
    summary             JSONB NOT NULL,                         -- Structured result payload (e.g. Mulank 2/29, Bhagyank 6/42)
    trace               JSONB NOT NULL DEFAULT '[]'::jsonb,     -- Step-by-step calculation trace array
    disclaimer_version  TEXT NOT NULL DEFAULT 'v1-non-advice',  -- Cultural/reflective-only framing marker
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_results_profile_engine
    ON results (profile_id, engine, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_results_rule_pack
    ON results (rule_pack_version);

-- -----------------------------------------------------------------------------
-- 3. audit_logs: Privacy, consent, export/import, and AI proxy audit trail
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id                  BIGSERIAL PRIMARY KEY,
    actor_user_id       UUID,
    profile_id          UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action              TEXT NOT NULL CHECK (
                            action IN (
                                'profile.created',
                                'profile.updated',
                                'profile.deleted',
                                'vault.exported',
                                'vault.imported',
                                'calculation.executed',
                                'ai.consent_granted',
                                'ai.consent_revoked',
                                'ai.request_sent',
                                'ai.request_blocked'
                            )
                        ),
    request_id          UUID,
    source              TEXT NOT NULL DEFAULT 'web' CHECK (source IN ('web', 'api', 'worker', 'system')),
    ip_hash             TEXT,                                   -- Salted hash only; avoid storing raw PII IPs
    user_agent          TEXT,
    details             JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_profile_time
    ON audit_logs (profile_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action_time
    ON audit_logs (action, created_at DESC);

-- -----------------------------------------------------------------------------
-- Helper trigger to maintain updated_at on profiles
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

COMMENT ON TABLE profiles IS 'User birth profiles (private by default, explicit AI consent gate).';
COMMENT ON TABLE results IS 'Deterministic numerology outputs and step-by-step traces pinned to rule_pack_version.';
COMMENT ON TABLE audit_logs IS 'Append-only audit trail for consent changes, vault actions, and proxied AI calls.';
