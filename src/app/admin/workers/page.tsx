"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { format } from "date-fns";
import { ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminWorkersPage() {
  const [workers, setWorkers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Collapsible Job History State
  const [expandedJobs, setExpandedJobs] = useState<Record<string, any[]>>({});
  const [expandedLoading, setExpandedLoading] = useState<Record<string, boolean>>({});
  const [expandedOpen, setExpandedOpen] = useState<Record<string, boolean>>({});

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const fetchWorkers = async () => {
    const { data, error } = await supabase.rpc("get_all_workers_bypass");
    if (error) {
      toast.error("Failed to load workers: " + error.message);
    } else if (data) {
      // Format the flat RPC view to match the UI's nested expectations
      const formatted = data.map((w: any) => ({
        ...w,
        profiles: {
          name: w.name,
          email: w.email,
          phone: w.phone
        }
      }));
      setWorkers(formatted);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchWorkers();
  }, [supabase]);

  const updateWorkerStatus = async (id: string, newStatus: string) => {
    const rpcName = newStatus === "approved" ? "approve_worker_bypass" : "reject_worker_bypass";
    const { error } = await supabase.rpc(rpcName, { worker_id_param: id });
    
    if (error) {
      toast.error(`Failed to ${newStatus} worker: ${error.message}`);
    } else {
      toast.success(`Worker ${newStatus} successfully.`);
      fetchWorkers();
    }
  };

  const toggleHistory = async (workerId: string) => {
    if (!expandedOpen[workerId]) {
      setExpandedOpen(prev => ({ ...prev, [workerId]: true }));
      if (!expandedJobs[workerId]) {
        setExpandedLoading(prev => ({ ...prev, [workerId]: true }));
        try {
          const { data, error } = await supabase.rpc("get_worker_bookings_bypass", { worker_id_param: workerId });
          if (error) throw error;
          setExpandedJobs(prev => ({ ...prev, [workerId]: data || [] }));
        } catch (err: any) {
          toast.error("Failed to load history: " + err.message);
        } finally {
          setExpandedLoading(prev => ({ ...prev, [workerId]: false }));
        }
      }
    } else {
      setExpandedOpen(prev => ({ ...prev, [workerId]: false }));
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl space-y-6">
      <h1 className="text-3xl font-heading font-bold">Manage Workers</h1>
      
      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-40 w-full" />)}
        </div>
      ) : workers.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No workers found.</p>
      ) : (
        <div className="space-y-4">
          {workers.map((worker) => (
            <Card key={worker.id}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-xl">{worker.profiles.name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                        worker.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        worker.status === 'approved' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {worker.status}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground flex gap-4">
                      <span>{worker.profiles.email}</span>
                      <span>{worker.profiles.phone}</span>
                    </div>
                    <div>
                      <span className="font-medium">Experience:</span> {worker.experience_years} years
                    </div>
                    <div>
                      <span className="font-medium">Bio:</span>
                      <p className="text-sm bg-muted/50 p-3 rounded mt-1">{worker.bio}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2 min-w-[140px] justify-start">
                    {worker.status === 'pending' && (
                      <>
                        <Button className="w-full bg-green-600 hover:bg-green-700 text-white" onClick={() => updateWorkerStatus(worker.id, "approved")}>
                          Approve
                        </Button>
                        <Button variant="outline" className="w-full text-red-600 hover:bg-red-50" onClick={() => updateWorkerStatus(worker.id, "rejected")}>
                          Reject
                        </Button>
                      </>
                    )}
                    {worker.status === 'approved' && (
                      <Button variant="outline" className="w-full text-red-600 hover:bg-red-50" onClick={() => updateWorkerStatus(worker.id, "rejected")}>
                        Revoke Approval
                      </Button>
                    )}
                    {worker.status === 'rejected' && (
                      <Button className="w-full" onClick={() => updateWorkerStatus(worker.id, "approved")}>
                        Re-Approve
                      </Button>
                    )}
                  </div>
                </div>

                {/* Collapsible Order History */}
                <div className="mt-6 border-t pt-4">
                  <button 
                    onClick={() => toggleHistory(worker.id)}
                    className="text-xs font-semibold text-primary hover:text-primary-hover flex items-center gap-1.5 focus:outline-none transition-colors"
                  >
                    {expandedOpen[worker.id] ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        Hide Job History
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        Show Job History ({worker.status === "approved" ? "View Orders" : "No recent orders"})
                      </>
                    )}
                  </button>

                  {expandedOpen[worker.id] && (
                    <div className="mt-4 space-y-3">
                      {expandedLoading[worker.id] ? (
                        <div className="space-y-2">
                          <Skeleton className="h-6 w-full" />
                          <Skeleton className="h-6 w-full" />
                        </div>
                      ) : !expandedJobs[worker.id] || expandedJobs[worker.id].length === 0 ? (
                        <p className="text-xs text-muted-foreground bg-muted/20 p-4 rounded-lg border border-dashed">
                          No recent order history found for this worker.
                        </p>
                      ) : (
                        <div className="overflow-x-auto border rounded-lg bg-surface shadow-sm">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-muted/50 border-b">
                                <th className="p-3 font-semibold text-muted-foreground">Service</th>
                                <th className="p-3 font-semibold text-muted-foreground">Customer Name</th>
                                <th className="p-3 font-semibold text-muted-foreground">Scheduled Date</th>
                                <th className="p-3 font-semibold text-muted-foreground">Status</th>
                                <th className="p-3 font-semibold text-muted-foreground text-right">Amount</th>
                              </tr>
                            </thead>
                            <tbody>
                              {expandedJobs[worker.id].map((job) => (
                                <tr key={job.id} className="border-b last:border-0 hover:bg-muted/10 transition-colors">
                                  <td className="p-3 font-medium text-foreground">{job.service_name}</td>
                                  <td className="p-3">{job.customer_name}</td>
                                  <td className="p-3 text-muted-foreground">
                                    {format(new Date(job.scheduled_time), "PPP")}
                                  </td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                                      job.status === 'completed' ? 'bg-green-100 text-green-800' :
                                      job.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-blue-100 text-blue-800'
                                    }`}>
                                      {job.status.replace("_", " ")}
                                    </span>
                                  </td>
                                  <td className="p-3 font-semibold text-right text-primary">₹{Number(job.total_price).toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
