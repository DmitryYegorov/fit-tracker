CREATE TABLE public.outbox (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type varchar(255) NOT NULL,
    payload jsonb NOT NULL,
    processed bool DEFAULT false NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL,
    processed_at timestamptz NULL
);

CREATE INDEX idx_outbox_unprocessed ON public.outbox(id) WHERE processed = false;