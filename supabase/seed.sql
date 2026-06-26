-- Seed Service Categories
INSERT INTO public.service_categories (id, name, description) VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Cleaning', 'Professional home cleaning services'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Plumbing', 'Expert plumbing repairs and installations'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Electrical', 'Certified electrical services'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'AC Repair', 'Air conditioning servicing and repair'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'Carpentry', 'Custom woodwork and repairs'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', 'Painting', 'Interior and exterior painting'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', 'Pest Control', 'Effective pest management'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18', 'Appliance Repair', 'Fixing home appliances');

-- Seed Services
INSERT INTO public.services (id, category_id, name, description, price, estimated_duration) VALUES
(gen_random_uuid(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Deep Home Cleaning', 'Thorough cleaning of entire house', 149.99, 240),
(gen_random_uuid(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Bathroom Cleaning', 'Deep cleaning of up to 2 bathrooms', 49.99, 90),
(gen_random_uuid(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Leak Repair', 'Fixing pipe or faucet leaks', 79.99, 60),
(gen_random_uuid(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'Switch/Outlet Repair', 'Repair or replace electrical outlets', 59.99, 45),
(gen_random_uuid(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'AC Regular Service', 'Standard AC cleaning and maintenance', 89.99, 60),
(gen_random_uuid(), 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'Furniture Assembly', 'Assemble IKEA or similar furniture', 69.99, 120);

-- NOTE: To fully seed with users, you must first create users in auth.users using the API or dashboard.
-- Once users are created in auth.users, you can insert their profiles into public.profiles with role = 'admin', 'worker', or 'customer'.
-- For workers, remember to insert a row into public.workers.
