-- Create a policy to allow workers to view addresses for bookings that are assigned to them or are pending
CREATE POLICY "Workers can view addresses for assigned or pending bookings" 
ON public.addresses 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.address_id = public.addresses.id AND (
      b.worker_id = auth.uid() OR
      (b.status = 'pending' AND b.worker_id IS NULL AND EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'worker'
      ))
    )
  )
);
