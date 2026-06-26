"use client";

import { use, useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [booking, setBooking] = useState<any>(null);
  const [reviewScore, setReviewScore] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [eta, setEta] = useState<number | null>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    if (!booking || booking.status !== "in_progress" || !booking.travel_started_at || booking.arrived_at) {
      setEta(null);
      return;
    }

    const calculateEta = () => {
      const travelMins = booking.workers?.travel_time_mins || 15;
      const startedAt = new Date(booking.travel_started_at);
      const expectedArrival = new Date(startedAt.getTime() + travelMins * 60 * 1000);
      const now = new Date();
      const diffMins = Math.ceil((expectedArrival.getTime() - now.getTime()) / (60 * 1000));
      setEta(Math.max(0, diffMins));
    };

    calculateEta();
    const interval = setInterval(calculateEta, 10000); // update every 10s
    return () => clearInterval(interval);
  }, [booking]);

  useEffect(() => {
    const fetchBooking = async () => {
      const { data } = await supabase
        .from("bookings")
        .select("*, services(name, price, estimated_duration), workers(id, current_location, travel_time_mins, profiles(name)), addresses(*)")
        .eq("id", id)
        .single();
      
      setBooking(data);

      if (data?.status === 'completed') {
        const { data: reviewData } = await supabase
          .from("reviews")
          .select("*")
          .eq("booking_id", id)
          .single();
        if (reviewData) setHasReviewed(true);
      }
    };

    fetchBooking();

    const channel = supabase
      .channel(`booking_${id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings", filter: `id=eq.${id}` },
        (payload) => {
          setBooking((current: any) => ({ ...current, ...payload.new }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, supabase]);

  const handleCancel = async () => {
    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", id);
    
    if (error) {
      toast.error("Failed to cancel booking.");
    } else {
      toast.success("Booking cancelled.");
    }
  };

  const handleSubmitReview = async () => {
    setIsSubmittingReview(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase
      .from("reviews")
      .insert({
        booking_id: booking.id,
        customer_id: user!.id,
        worker_id: booking.workers.id,
        rating: reviewScore,
        comment: reviewComment
      });

    if (error) {
      toast.error("Failed to submit review: " + error.message);
    } else {
      toast.success("Review submitted!");
      setHasReviewed(true);
    }
    setIsSubmittingReview(false);
  };

  if (!booking) {
    return <div className="container mx-auto p-4 max-w-2xl mt-8"><Skeleton className="h-96 w-full" /></div>;
  }

  const steps = ["pending", "accepted", "in_progress", "completed"];
  const currentStepIndex = steps.indexOf(booking.status);
  const isCancelled = booking.status === "cancelled";

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-3xl space-y-6">
      <h1 className="text-3xl font-heading font-bold">Booking Details</h1>
      
      {isCancelled ? (
        <div className="bg-red-50 text-red-800 p-4 rounded-lg font-medium border border-red-200">
          This booking has been cancelled.
        </div>
      ) : (
        <Card className="p-6 overflow-hidden">
          <div className="flex justify-between relative before:absolute before:top-1/2 before:w-full before:h-1 before:bg-muted before:-z-10">
            {steps.map((step, idx) => {
              const isActive = idx <= currentStepIndex;
              return (
                <div key={step} className="flex flex-col items-center bg-surface px-2">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-500 ${isActive ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                    {idx + 1}
                  </div>
                  <span className={`text-xs mt-2 uppercase font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {step.replace("_", " ")}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Live Tracking Widget */}
      {!isCancelled && booking.status !== "completed" && (
        <Card className="border-primary/20 bg-primary/5 overflow-hidden">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold font-heading text-primary mb-3 flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
              Live Job Status
            </h2>
            
            {booking.status === "pending" && (
              <div className="space-y-1">
                <p className="font-semibold text-base text-foreground">Searching for a Professional...</p>
                <p className="text-sm text-muted-foreground">Your request has been broadcasted to nearby workers. We'll update you as soon as someone accepts.</p>
              </div>
            )}

            {booking.status === "accepted" && (
              <div className="space-y-1">
                <p className="font-semibold text-base text-foreground">Job Accepted!</p>
                <p className="text-sm text-muted-foreground">
                  <strong>{booking.workers?.profiles?.name}</strong> has accepted your booking and is preparing to travel.
                </p>
              </div>
            )}

            {booking.status === "in_progress" && !booking.arrived_at && (
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <p className="font-semibold text-base text-foreground">Professional is on the way!</p>
                  {eta !== null && (
                    <span className="text-primary font-bold text-lg animate-pulse">
                      ETA: {eta > 0 ? `${eta} mins` : "Arriving now!"}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  <strong>{booking.workers?.profiles?.name}</strong> started traveling from <strong>{booking.workers?.current_location || "nearby"}</strong>.
                </p>
                <div className="w-full bg-muted rounded-full h-2 mt-4 overflow-hidden">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-1000" 
                    style={{ 
                      width: `${Math.min(100, Math.max(10, 100 - (eta || 0) * (100 / (booking.workers?.travel_time_mins || 15))))}%` 
                    }}
                  ></div>
                </div>
              </div>
            )}

            {booking.status === "in_progress" && booking.arrived_at && (
              <div className="space-y-1">
                <p className="font-semibold text-base text-foreground">Professional has Arrived!</p>
                <p className="text-sm text-muted-foreground">
                  <strong>{booking.workers?.profiles?.name}</strong> is at your house and currently performing the service.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Service Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Service</p>
              <p className="font-medium">{booking.services.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Scheduled Time</p>
              <p className="font-medium">{format(new Date(booking.scheduled_time), "PPP 'at' p")}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Price</p>
              <p className="font-bold text-primary">₹{booking.total_price}</p>
            </div>
            {booking.notes && (
              <div>
                <p className="text-sm text-muted-foreground">Notes</p>
                <p className="font-medium">{booking.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location & Worker</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Address</p>
              <p className="font-medium">{booking.addresses.street}, {booking.addresses.city}</p>
            </div>
            {booking.workers ? (
              <div>
                <p className="text-sm text-muted-foreground">Assigned Professional</p>
                <p className="font-medium">{booking.workers.profiles.name}</p>
              </div>
            ) : (
              <p className="text-muted-foreground italic">Waiting for a professional to accept...</p>
            )}
          </CardContent>
        </Card>
      </div>

      {booking.status === 'pending' && (
        <Button variant="outline" className="w-full text-red-500 hover:text-red-600 hover:bg-red-50" onClick={handleCancel}>
          Cancel Booking
        </Button>
      )}

      {booking.status === 'completed' && !hasReviewed && (
        <Card>
          <CardHeader>
            <CardTitle>Leave a Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Rating (1-5)</p>
              <div className="flex gap-2">
                {[1,2,3,4,5].map((s) => (
                  <button 
                    key={s} 
                    onClick={() => setReviewScore(s)}
                    className={`h-10 w-10 rounded-full font-bold transition-colors ${reviewScore >= s ? 'bg-accent text-white' : 'bg-muted text-muted-foreground'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Comment</p>
              <textarea
                className="w-full rounded-md border border-muted bg-transparent p-3 text-sm focus-visible:ring-2 focus-visible:ring-primary min-h-[80px]"
                placeholder="How was the service?"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
            </div>
            <Button onClick={handleSubmitReview} isLoading={isSubmittingReview}>Submit Review</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
