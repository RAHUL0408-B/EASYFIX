"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { format, subDays, parseISO } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function WorkerEarningsPage() {
  const [earnings, setEarnings] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchEarnings = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("earnings")
        .select("*, bookings(services(name))")
        .eq("worker_id", user.id)
        .order("created_at", { ascending: false });

      if (data) {
        setEarnings(data);
        
        // Calculate total
        const sum = data.reduce((acc, curr) => acc + Number(curr.amount), 0);
        setTotal(sum);

        // Aggregate for chart (last 7 days)
        const last7Days = Array.from({ length: 7 }).map((_, i) => {
          const d = subDays(new Date(), 6 - i);
          return {
            date: format(d, "yyyy-MM-dd"),
            display: format(d, "MMM dd"),
            amount: 0
          };
        });

        data.forEach((e) => {
          const eDate = format(parseISO(e.created_at), "yyyy-MM-dd");
          const dayMatch = last7Days.find(d => d.date === eDate);
          if (dayMatch) {
            dayMatch.amount += Number(e.amount);
          }
        });

        setChartData(last7Days);
      }
      setIsLoading(false);
    };

    fetchEarnings();
  }, [supabase]);

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl space-y-8">
      <h1 className="text-3xl font-heading font-bold">Earnings</h1>

      {isLoading ? (
        <Skeleton className="h-[400px] w-full" />
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-primary text-white border-none">
              <CardContent className="p-6">
                <p className="text-primary-foreground/80 font-medium">Total Lifetime Earnings</p>
                <p className="text-4xl font-bold font-heading mt-2">₹{total.toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Last 7 Days</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px] w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="display" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6B7280', fontSize: 12 }} 
                    dy={10} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#6B7280', fontSize: 12 }} 
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip 
                    cursor={{ fill: '#F3F4F6' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="amount" fill="#0A7B7B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {earnings.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No earnings yet.</p>
              ) : (
                <div className="divide-y">
                  {earnings.map((e) => (
                    <div key={e.id} className="py-4 flex justify-between items-center">
                      <div>
                        <p className="font-medium">{e.bookings.services.name}</p>
                        <p className="text-sm text-muted-foreground">{format(new Date(e.created_at), "PPP")}</p>
                      </div>
                      <span className="font-bold text-green-600">+₹{Number(e.amount).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
