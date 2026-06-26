"use client";

import { use, useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function WorkerJobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [job, setJob] = useState<any>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchJob = async () => {
      const { data } = await supabase
        .from("bookings")
        .select("*, services(name, price, estimated_duration), addresses(*), profiles!bookings_customer_id_fkey(name, phone)")
        .eq("id", id)
        .single();
      
      setJob(data);
    };

    fetchJob();

    const channel = supabase
      .channel(`worker_job_${id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings", filter: `id=eq.${id}` },
        (payload) => {
          setJob((current: any) => ({ ...current, ...payload.new }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, supabase]);

  const updateStatus = async (action: string) => {
    setIsUpdating(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return;

    let updateData: any = {};
    let displayStatusName = action;

    if (action === "accepted") {
      updateData = { 
        status: "accepted", 
        worker_id: user.id 
      };
      displayStatusName = "accepted";
    } else if (action === "start_travel") {
      updateData = { 
        status: "in_progress", 
        travel_started_at: new Date().toISOString() 
      };
      displayStatusName = "travel started";
    } else if (action === "arrive") {
      updateData = { 
        arrived_at: new Date().toISOString() 
      };
      displayStatusName = "arrived";
    } else if (action === "completed") {
      updateData = { 
        status: "completed" 
      };
      displayStatusName = "completed";
    }

    const { error: updateError } = await supabase
      .from("bookings")
      .update(updateData)
      .eq("id", job.id);

    if (updateError) {
      toast.error("Failed to update status: " + updateError.message);
      setIsUpdating(false);
      return;
    }

    if (action === "completed") {
      // Calculate earnings (e.g. 80% for worker, 20% platform fee)
      const earningsAmount = job.total_price * 0.8;
      const { error: earningsError } = await supabase
        .from("earnings")
        .insert({
          worker_id: user.id,
          booking_id: job.id,
          amount: earningsAmount
        });
      
      if (earningsError) {
        toast.error("Status updated, but failed to record earnings.");
      }
    }

    toast.success(`Job status updated: ${displayStatusName}`);
    setIsUpdating(false);
  };

  if (!job) {
    return <div className="container mx-auto p-4 max-w-2xl mt-8"><Skeleton className="h-96 w-full" /></div>;
  }

  const isAssignedToMe = !!job.worker_id;

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-3xl space-y-6">
      <div className="flex justify-between items-end">
        <h1 className="text-3xl font-heading font-bold">Job Details</h1>
        <span className={`px-4 py-1 rounded-full text-sm font-bold uppercase ${
          job.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
          job.status === 'completed' ? 'bg-green-100 text-green-800' :
          job.status === 'cancelled' ? 'bg-red-100 text-red-800' :
          'bg-blue-100 text-blue-800'
        }`}>
          {job.status.replace("_", " ")}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Service Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Service</p>
              <p className="font-medium text-lg">{job.services.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Scheduled Time</p>
              <p className="font-medium">{format(new Date(job.scheduled_time), "PPP 'at' p")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="font-bold text-primary">₹{job.total_price}</p>
              <p className="text-xs text-muted-foreground">Estimated payout: ₹{(job.total_price * 0.8).toFixed(2)}</p>
            </div>
            {job.notes && (
              <div>
                <p className="text-sm text-muted-foreground">Customer Notes</p>
                <div className="bg-muted/50 p-3 rounded-md mt-1">
                  <p className="text-sm">{job.notes}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer & Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Customer</p>
              <p className="font-medium">{job.profiles?.name}</p>
              {isAssignedToMe && job.status !== 'completed' && (
                <p className="text-sm text-accent mt-1">{job.profiles?.phone}</p>
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Address</p>
              <div className="font-medium">
                {isAssignedToMe ? (
                  <>
                    <p>{job.addresses?.street || "No street address"}</p>
                    <p>
                      {job.addresses?.city || "No city"}, {job.addresses?.state || ""} {job.addresses?.zip || ""}
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      {job.addresses?.city || "No city"}, {job.addresses?.state || ""} {job.addresses?.zip || ""}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">(Full street address revealed upon acceptance)</p>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          {!isAssignedToMe && job.status === 'pending' && (
            <Button className="w-full h-14 text-lg" onClick={() => updateStatus("accepted")} isLoading={isUpdating}>
              Accept Job
            </Button>
          )}

          {isAssignedToMe && job.status === 'accepted' && (
            <Button className="w-full h-14 text-lg" onClick={() => updateStatus("start_travel")} isLoading={isUpdating}>
              Start Travel to Customer
            </Button>
          )}

          {isAssignedToMe && job.status === 'in_progress' && !job.arrived_at && (
            <Button className="w-full h-14 text-lg bg-blue-600 hover:bg-blue-700 text-white" onClick={() => updateStatus("arrive")} isLoading={isUpdating}>
              Mark Arrived at Destination
            </Button>
          )}

          {isAssignedToMe && job.status === 'in_progress' && job.arrived_at && (
            <Button className="w-full h-14 text-lg bg-green-600 hover:bg-green-700 text-white" onClick={() => updateStatus("completed")} isLoading={isUpdating}>
              Complete Job
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
