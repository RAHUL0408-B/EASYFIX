-- Update service categories image URLs
UPDATE public.service_categories 
SET image_url = '/images/cleaning.png' 
WHERE name = 'Cleaning';

UPDATE public.service_categories 
SET image_url = '/images/plumbing.png' 
WHERE name = 'Plumbing';

UPDATE public.service_categories 
SET image_url = '/images/electrical.png' 
WHERE name = 'Electrical';

UPDATE public.service_categories 
SET image_url = '/images/ac_repair.png' 
WHERE name = 'AC Repair';

UPDATE public.service_categories 
SET image_url = '/images/carpentry.png' 
WHERE name = 'Carpentry';

UPDATE public.service_categories 
SET image_url = '/images/painting.png' 
WHERE name = 'Painting';

UPDATE public.service_categories 
SET image_url = '/images/pest_control.png' 
WHERE name = 'Pest Control';

UPDATE public.service_categories 
SET image_url = '/images/appliance_repair.png' 
WHERE name = 'Appliance Repair';

-- Update services image URLs
UPDATE public.services 
SET image_url = '/images/cleaning.png' 
WHERE name = 'Deep Home Cleaning';

UPDATE public.services 
SET image_url = '/images/cleaning.png' 
WHERE name = 'Bathroom Cleaning';

UPDATE public.services 
SET image_url = '/images/plumbing.png' 
WHERE name = 'Leak Repair';

UPDATE public.services 
SET image_url = '/images/electrical.png' 
WHERE name = 'Switch/Outlet Repair';

UPDATE public.services 
SET image_url = '/images/ac_repair.png' 
WHERE name = 'AC Regular Service';

UPDATE public.services 
SET image_url = '/images/carpentry.png' 
WHERE name = 'Furniture Assembly';
