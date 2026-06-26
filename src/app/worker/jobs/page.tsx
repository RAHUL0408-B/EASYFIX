"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { format } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function WorkerJobsPage() {
  const [activeTab, setActiveTab] = useState<"available" | "my-jobs">("available");
  const [availableJobs, setAvailableJobs] = useState<any[]>([]);
  const [myJobs, setMyJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchJobs = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Available jobs (pending and unassigned)
      const { data: availableData } = await supabase
        .from("bookings")
        .select("*, services(name, price), addresses(city, zip)")
        .eq("status", "pending")
        .is("worker_id", null)
        .order("created_at", { ascending: false });
      
      if (availableData) setAvailableJobs(availableData);

      // My jobs (assigned to me)
      const { data: myJobsData } = await supabase
        .from("bookings")
        .select("*, services(name, price), addresses(city, zip)")
        .eq("worker_id", user.id)
        .neq("status", "completed") // Don't show completed here
        .neq("status", "cancelled")
        .order("created_at", { ascending: false });
      
      if (myJobsData) setMyJobs(myJobsData);
      
      setIsLoading(false);
    };

    fetchJobs();

    // Setup realtime subscription
    const channel = supabase
      .channel("worker_jobs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        () => {
          fetchJobs(); // Refetch on any booking change to keep lists updated
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const displayedJobs = activeTab === "available" ? availableJobs : myJobs;

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl space-y-6">
      <h1 className="text-3xl font-heading font-bold">Jobs</h1>
      
      <div className="flex gap-4 border-b border-muted pb-4">
        <button 
          onClick={() => setActiveTab("available")}
          className={`px-4 py-2 font-medium rounded-full transition-colors ${activeTab === 'available' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
        >
          Available Requests ({availableJobs.length})
        </button>
        <button 
          onClick={() => setActiveTab("my-jobs")}
          className={`px-4 py-2 font-medium rounded-full transition-colors ${activeTab === 'my-jobs' ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
        >
          My Jobs ({myJobs.length})
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : displayedJobs.length === 0 ? (
        <div className="text-center p-12 bg-muted/30 rounded-[var(--radius-card)] border border-dashed border-muted-foreground/30">
          <p className="text-muted-foreground">No jobs found in this category.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedJobs.map(job => (
            <Card key={job.id} hoverable>
              <CardContent className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{job.services?.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Scheduled for {format(new Date(job.scheduled_time), "PPP 'at' p")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Location: {job.addresses?.city}, {job.addresses?.zip}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-3 w-full md:w-auto">
                  <span className="font-bold text-xl text-primary">₹{job.services?.price}</span>
                  <Link href={`/worker/jobs/${job.id}`} className="w-full">
                    <Button variant={activeTab === 'available' ? 'primary' : 'outline'} className="w-full">
                      {activeTab === 'available' ? 'View & Accept' : 'Manage Job'}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
