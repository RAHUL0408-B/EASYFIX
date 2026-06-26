-- Seed a default admin user in auth.users and public.profiles
ALTER TABLE auth.users DISABLE TRIGGER ALL;

INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud, confirmation_token)
VALUES (
  '99999999-9999-9999-9999-999999999999', 
  '00000000-0000-0000-0000-000000000000', 
  'admin@easyfix.com', 
  crypt('password123', gen_salt('bf')), 
  now(), 
  '{"provider":"email","providers":["email"]}', 
  '{}', 
  now(), 
  now(), 
  'authenticated', 
  'authenticated', 
  ''
)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE auth.users ENABLE TRIGGER ALL;

INSERT INTO public.profiles (id, role, name, email, phone, created_at, updated_at)
VALUES (
  '99999999-9999-9999-9999-999999999999', 
  'admin', 
  'EasyFix Admin', 
  'admin@easyfix.com', 
  '+1 (555) 999-9999', 
  now(), 
  now()
)
ON CONFLICT (id) DO NOTHING;
