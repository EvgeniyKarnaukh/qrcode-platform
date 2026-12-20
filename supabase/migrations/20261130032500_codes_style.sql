-- codes: the design of the QR picture (shapes, colours, logo, frame).
-- Only the picture changes; the printed link inside never does (ADR 0003, 0004).
-- Validated by parseQrStyle in modules/qr-render; an uploaded logo is a small PNG data URL.
alter table public.codes
  add column style jsonb
    check (style is null or (jsonb_typeof(style) = 'object' and pg_column_size(style) <= 262144));
