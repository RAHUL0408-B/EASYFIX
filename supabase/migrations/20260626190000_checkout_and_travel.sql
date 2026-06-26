-- 1. Add new columns to schemas if they do not exist
ALTER TABLE public.services ADD COLUMN IF NOT EXISTS image_url TEXT;

ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT 'cash';
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending';
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS travel_started_at TIMESTAMPTZ;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS arrived_at TIMESTAMPTZ;

ALTER TABLE public.workers ADD COLUMN IF NOT EXISTS current_location TEXT DEFAULT 'San Francisco, CA';
ALTER TABLE public.workers ADD COLUMN IF NOT EXISTS travel_time_mins INTEGER DEFAULT 15;

-- 2. Update service images with high-quality Unsplash URLs
UPDATE public.services 
SET image_url = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Deep Home Cleaning';

UPDATE public.services 
SET image_url = 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Bathroom Cleaning';

UPDATE public.services 
SET image_url = 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Leak Repair';

UPDATE public.services 
SET image_url = 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Switch/Outlet Repair';

UPDATE public.services 
SET image_url = 'https://images.unsplash.com/photo-1621905252507-b354bc25edac?auto=format&fit=crop&w=800&q=80'
WHERE name = 'AC Regular Service';

UPDATE public.services 
SET image_url = 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Furniture Assembly';

-- Fallback for any services without explicit image
UPDATE public.services 
SET image_url = 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80'
WHERE image_url IS NULL;

-- 3. Seed 3 mock workers with completed Auth and Profile records
-- Create the auth users if they do not exist
ALTER TABLE auth.users DISABLE TRIGGER ALL;

INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud, confirmation_token)
VALUES
  ('33333333-3333-3333-3333-333333333331', '00000000-0000-0000-0000-000000000000', 'john@easyfix.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), 'authenticated', 'authenticated', ''),
  ('33333333-3333-3333-3333-333333333332', '00000000-0000-0000-0000-000000000000', 'alice@easyfix.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), 'authenticated', 'authenticated', ''),
  ('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'bob@easyfix.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), 'authenticated', 'authenticated', '')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE auth.users ENABLE TRIGGER ALL;

-- Create the corresponding profiles
INSERT INTO public.profiles (id, role, name, email, phone, created_at, updated_at)
VALUES
  ('33333333-3333-3333-3333-333333333331', 'worker', 'John Smith (Plumbing Pro)', 'john@easyfix.com', '+1 (555) 111-2222', now(), now()),
  ('33333333-3333-3333-3333-333333333332', 'worker', 'Alice Johnson (Cleaning Star)', 'alice@easyfix.com', '+1 (555) 333-4444', now(), now()),
  ('33333333-3333-3333-3333-333333333333', 'worker', 'Bob Miller (Electrical Expert)', 'bob@easyfix.com', '+1 (555) 555-6666', now(), now())
ON CONFLICT (id) DO NOTHING;

-- Create the corresponding workers with locations and travel ETAs
INSERT INTO public.workers (id, bio, experience_years, status, rating, is_online, current_location, travel_time_mins, created_at, updated_at)
VALUES
  ('33333333-3333-3333-3333-333333333331', 'Plumbing specialist with over 8 years of residential repairs and installations experience.', 8, 'approved', 4.8, true, 'Downtown San Francisco', 12, now(), now()),
  ('33333333-3333-3333-3333-333333333332', 'Eco-friendly deep home cleaning specialist. Punctual, meticulous, and reliable.', 5, 'approved', 4.9, true, 'Mission District, SF', 8, now(), now()),
  ('33333333-3333-3333-3333-333333333333', 'Certified master electrician covering rewiring, panel upgrades, and socket fixes.', 12, 'approved', 4.7, true, 'SOMA, San Francisco', 15, now(), now())
ON CONFLICT (id) DO NOTHING;
