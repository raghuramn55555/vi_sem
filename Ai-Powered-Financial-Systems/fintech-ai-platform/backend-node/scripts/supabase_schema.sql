-- ── fintech-ai-platform/backend-node/scripts/supabase_schema.sql ──
-- Execute this script in your Supabase SQL Editor to create the memory layer

CREATE TABLE public.ai_transaction_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    external_id TEXT NOT NULL,
    status TEXT NOT NULL,
    confidence REAL NOT NULL,
    analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
    feedback JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Optional: Create indexes for fast querying on the "Command Center" dashboard
CREATE INDEX idx_ai_tx_external_id ON public.ai_transaction_logs(external_id);
CREATE INDEX idx_ai_tx_created_at ON public.ai_transaction_logs(created_at DESC);
CREATE INDEX idx_ai_tx_status ON public.ai_transaction_logs(status);

-- Optional: Add Row Level Security (RLS) if you plan on querying this directly from the frontend later
-- For now, our Node.js gateway acts as the secure intermediary, so RLS is not strictly necessary.
