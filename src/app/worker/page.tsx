"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { CheckCircle, IndianRupee, Star, Power } from "lucide-react";
import toast from "react-hot-toast";

export default function WorkerDashboard() {
  const [worker, setWorker] = useState<any>(null);
  const [stats, setStats] = useState({ jobs: 0, earnings: 0 });
  const [isLoading, setIsLoading] = useState(true);
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: workerData } = await supabase
        .from("workers")
        .select("*, profiles(name)")
        .eq("id", user.id)
        .single();
      
      setWorker(workerData);

      // Fetch stats
      const { data: earningsData } = await supabase
        .from("earnings")
        .select("amount")
        .eq("worker_id", user.id);
      
      const totalEarnings = earningsData?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
      
      const { count } = await supabase
        .from("bookings")
        .select("*", { count: 'exact', head: true })
        .eq("worker_id", user.id)
        .eq("status", "completed");

      setStats({ jobs: count || 0, earnings: totalEarnings });
      setIsLoading(false);
    };

    fetchData();
  }, [supabase]);

  const toggleOnlineStatus = async () => {
    if (!worker) return;
    const newStatus = !worker.is_online;
    
    const { error } = await supabase
      .from("workers")
      .update({ is_online: newStatus })
      .eq("id", worker.id);

    if (error) {
      toast.error("Failed to update status");
    } else {
      setWorker({ ...worker, is_online: newStatus });
      toast.success(newStatus ? "You are now online" : "You are now offline");
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 md:p-8 space-y-6 max-w-5xl">
        <Skeleton className="h-12 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">Welcome back, {worker?.profiles?.name}</h1>
          <p className="text-muted-foreground mt-1">Here's what's happening today.</p>
        </div>
        
        <button 
          onClick={toggleOnlineStatus}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-colors ${
            worker?.is_online 
              ? 'bg-green-100 text-green-700 hover:bg-green-200' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Power className={`h-4 w-4 ${worker?.is_online ? 'text-green-600' : 'text-gray-500'}`} />
          {worker?.is_online ? 'Online (Accepting Jobs)' : 'Offline'}
        </button>
      </div>

      {worker?.status === 'pending' && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-lg">
          <strong>Your account is pending approval.</strong> You won't receive job requests until an admin approves your profile.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Jobs Completed</p>
              <p className="text-2xl font-bold font-heading">{stats.jobs}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <IndianRupee className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Earnings</p>
              <p className="text-2xl font-bold font-heading">₹{stats.earnings.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
              <Star className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Rating</p>
              <p className="text-2xl font-bold font-heading">{worker?.rating || "New"}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
