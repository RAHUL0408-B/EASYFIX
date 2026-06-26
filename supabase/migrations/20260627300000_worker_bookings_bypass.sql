-- Create bypass RPC function to fetch a worker's bookings history without RLS restrictions
CREATE OR REPLACE FUNCTION public.get_worker_bookings_bypass(worker_id_param UUID)
RETURNS TABLE (
    id UUID,
    service_name TEXT,
    customer_name TEXT,
    scheduled_time TIMESTAMPTZ,
    status TEXT,
    total_price NUMERIC
) AS $$
BEGIN
    RETURN QUERY 
    SELECT 
        b.id, 
        s.name AS service_name, 
        p.name AS customer_name, 
        b.scheduled_time, 
        b.status::TEXT, 
        b.total_price
    FROM public.bookings b
    JOIN public.services s ON b.service_id = s.id
    JOIN public.profiles p ON b.customer_id = p.id
    WHERE b.worker_id = worker_id_param
    ORDER BY b.scheduled_time DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
