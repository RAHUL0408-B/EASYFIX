-- Create bypass RPC functions to manage workers and view stats without login
CREATE OR REPLACE FUNCTION public.get_dev_admin_stats()
RETURNS JSON AS $$
DECLARE
    customers_count INTEGER;
    workers_count INTEGER;
    pending_workers_count INTEGER;
    bookings_count INTEGER;
    platform_revenue NUMERIC;
BEGIN
    SELECT COUNT(*) INTO customers_count FROM public.profiles WHERE role = 'customer';
    SELECT COUNT(*) INTO workers_count FROM public.workers;
    SELECT COUNT(*) INTO pending_workers_count FROM public.workers WHERE status = 'pending';
    SELECT COUNT(*) INTO bookings_count FROM public.bookings;
    
    SELECT COALESCE(SUM(total_price), 0) * 0.2 INTO platform_revenue 
    FROM public.bookings 
    WHERE status = 'completed';

    RETURN json_build_object(
        'customers_count', customers_count,
        'workers_count', workers_count,
        'pending_workers_count', pending_workers_count,
        'bookings_count', bookings_count,
        'platform_revenue', platform_revenue
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


CREATE OR REPLACE FUNCTION public.get_all_workers_bypass()
RETURNS TABLE (
    id UUID,
    bio TEXT,
    experience_years INTEGER,
    status TEXT,
    rating NUMERIC,
    is_online BOOLEAN,
    current_location TEXT,
    travel_time_mins INTEGER,
    name TEXT,
    email TEXT,
    phone TEXT
) AS $$
BEGIN
    RETURN QUERY 
    SELECT 
        w.id, w.bio, w.experience_years, w.status::TEXT, w.rating, 
        w.is_online, w.current_location, w.travel_time_mins,
        p.name, p.email, p.phone
    FROM public.workers w
    JOIN public.profiles p ON w.id = p.id
    ORDER BY w.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


CREATE OR REPLACE FUNCTION public.approve_worker_bypass(worker_id_param UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.workers 
    SET status = 'approved' 
    WHERE id = worker_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


CREATE OR REPLACE FUNCTION public.reject_worker_bypass(worker_id_param UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.workers 
    SET status = 'rejected' 
    WHERE id = worker_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
