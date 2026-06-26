"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import Link from "next/link";
import { format } from "date-fns";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const fetchBookings = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("bookings")
        .select("*, services(name, price), workers(profiles(name))")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false });

      if (data) setBookings(data);
      setIsLoading(false);
    };

    fetchBookings();

    const channel = supabase
      .channel("customer_bookings")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings" },
        (payload) => {
          setBookings((current) =>
            current.map((b) => (b.id === payload.new.id ? { ...b, ...payload.new } : b))
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl space-y-6">
      <h1 className="text-3xl font-heading font-bold">My Bookings</h1>
      
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            You don't have any bookings yet.
            <div className="mt-4">
              <Link href="/customer" className="text-primary hover:underline">Browse Services</Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Link key={booking.id} href={`/customer/bookings/${booking.id}`}>
              <Card hoverable className="transition-all duration-300">
                <CardContent className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">{booking.services?.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Scheduled for {format(new Date(booking.scheduled_time), "PPP 'at' p")}
                    </p>
                    {booking.workers && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Professional: {booking.workers.profiles?.name}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="font-bold text-lg">₹{booking.total_price}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase transition-colors duration-500 ${getStatusColor(booking.status)}`}>
                      {booking.status.replace("_", " ")}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
