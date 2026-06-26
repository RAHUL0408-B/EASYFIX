"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useBookingStore } from "@/store/useBookingStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type Step = 1 | 2 | 3 | 4;

export default function BookingWizard({ service, savedAddresses }: { service: any, savedAddresses: any[] }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    scheduledTime,
    addressId,
    notes,
    setScheduledTime,
    setAddressId,
    setNotes,
    clearBooking
  } = useBookingStore();

  const [newAddress, setNewAddress] = useState({ street: "", city: "", state: "", zip: "" });
  const [useNewAddress, setUseNewAddress] = useState(savedAddresses.length === 0);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "cash">("cash");
  const [cardDetails, setCardDetails] = useState({ name: "", number: "", expiry: "", cvv: "" });

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleNext = () => {
    if (step === 1 && !scheduledTime) {
      toast.error("Please select a date and time.");
      return;
    }
    if (step === 2 && !useNewAddress && !addressId) {
      toast.error("Please select an address.");
      return;
    }
    if (step === 2 && useNewAddress && (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.zip)) {
      toast.error("Please fill in all address fields.");
      return;
    }
    if (step === 3 && paymentMethod === "card") {
      if (!cardDetails.name.trim() || !cardDetails.number.trim() || !cardDetails.expiry.trim() || !cardDetails.cvv.trim()) {
        toast.error("Please fill in all card details.");
        return;
      }
      if (cardDetails.number.replace(/\s/g, '').length < 16) {
        toast.error("Invalid card number. Must be 16 digits.");
        return;
      }
    }
    setStep((s) => (s + 1) as Step);
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in to book.");
      setIsSubmitting(false);
      return;
    }

    let finalAddressId = addressId;

    if (useNewAddress) {
      const { data: addrData, error: addrErr } = await supabase
        .from("addresses")
        .insert({
          profile_id: user.id,
          ...newAddress,
          type: "home"
        })
        .select()
        .single();

      if (addrErr) {
        toast.error("Failed to save address.");
        setIsSubmitting(false);
        return;
      }
      finalAddressId = addrData.id;
    }

    const { data: bookingData, error: bookingError } = await supabase
      .from("bookings")
      .insert({
        customer_id: user.id,
        service_id: service.id,
        address_id: finalAddressId,
        scheduled_time: scheduledTime,
        notes: notes,
        total_price: service.price,
        status: "pending",
        payment_method: paymentMethod,
        payment_status: paymentMethod === "card" ? "paid" : "pending"
      })
      .select()
      .single();

    if (bookingError) {
      toast.error("Failed to create booking: " + bookingError.message);
      setIsSubmitting(false);
      return;
    }

    toast.success("Booking confirmed successfully!");
    clearBooking();
    router.push(`/customer/bookings/${bookingData.id}`);
  };

  const selectedAddress = useNewAddress 
    ? `${newAddress.street}, ${newAddress.city}, ${newAddress.state} ${newAddress.zip}`
    : savedAddresses.find(a => a.id === addressId)
      ? `${savedAddresses.find(a => a.id === addressId).street}, ${savedAddresses.find(a => a.id === addressId).city}, ${savedAddresses.find(a => a.id === addressId).state} ${savedAddresses.find(a => a.id === addressId).zip}`
      : "";

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl">Book {service.name}</CardTitle>
        <p className="text-muted-foreground text-sm">Step {step} of 4</p>
      </CardHeader>
      <CardContent className="overflow-hidden relative min-h-[400px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="space-y-6"
            >
              <div>
                <h3 className="font-semibold text-lg mb-4">When do you need it?</h3>
                <Input
                  type="datetime-local"
                  value={scheduledTime || ""}
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
              </div>
              <Button onClick={handleNext} className="w-full mt-8">Next: Address</Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="space-y-6"
            >
              <h3 className="font-semibold text-lg mb-4">Where should the pro go?</h3>
              
              {savedAddresses.length > 0 && (
                <div className="space-y-3 mb-6">
                  {savedAddresses.map((addr) => (
                    <label key={addr.id} className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted transition-colors">
                      <input 
                        type="radio" 
                        name="address" 
                        className="mt-1"
                        checked={!useNewAddress && addressId === addr.id}
                        onChange={() => { setUseNewAddress(false); setAddressId(addr.id); }}
                      />
                      <div>
                        <p className="font-medium">{addr.type} Address</p>
                        <p className="text-sm text-muted-foreground">{addr.street}, {addr.city}, {addr.state} {addr.zip}</p>
                      </div>
                    </label>
                  ))}
                  
                  <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted transition-colors">
                    <input 
                      type="radio" 
                      name="address" 
                      className="mt-1"
                      checked={useNewAddress}
                      onChange={() => setUseNewAddress(true)}
                    />
                    <p className="font-medium">Use a new address</p>
                  </label>
                </div>
              )}

              {useNewAddress && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                  <Input label="Street" value={newAddress.street} onChange={(e) => setNewAddress({...newAddress, street: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="City" value={newAddress.city} onChange={(e) => setNewAddress({...newAddress, city: e.target.value})} />
                    <Input label="State" value={newAddress.state} onChange={(e) => setNewAddress({...newAddress, state: e.target.value})} />
                  </div>
                  <Input label="Zip Code" value={newAddress.zip} onChange={(e) => setNewAddress({...newAddress, zip: e.target.value})} />
                </div>
              )}

              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setStep(1)} className="w-full">Back</Button>
                <Button onClick={handleNext} className="w-full">Next: Payment</Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="space-y-6"
            >
              <h3 className="font-semibold text-lg mb-4">Choose Payment Method</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <label className={`flex flex-col items-center justify-center p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-all ${paymentMethod === 'cash' ? 'border-primary bg-primary/5' : ''}`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={() => setPaymentMethod('cash')}
                    className="sr-only"
                  />
                  <span className="font-semibold text-base">Cash on Delivery</span>
                  <span className="text-xs text-muted-foreground mt-1">Pay after service completion</span>
                </label>

                <label className={`flex flex-col items-center justify-center p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-all ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : ''}`}>
                  <input 
                    type="radio" 
                    name="payment" 
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="sr-only"
                  />
                  <span className="font-semibold text-base">Pay Online (Card)</span>
                  <span className="text-xs text-muted-foreground mt-1">Instant simulated checkout</span>
                </label>
              </div>

              {paymentMethod === "card" && (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                  <Input 
                    label="Name on Card" 
                    value={cardDetails.name} 
                    onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})} 
                    placeholder="John Doe"
                  />
                  <Input 
                    label="Card Number" 
                    value={cardDetails.number} 
                    onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})} 
                    placeholder="4111 2222 3333 4444"
                    maxLength={19}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input 
                      label="Expiry Date" 
                      value={cardDetails.expiry} 
                      onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})} 
                      placeholder="MM/YY"
                      maxLength={5}
                    />
                    <Input 
                      label="CVV" 
                      type="password"
                      value={cardDetails.cvv} 
                      onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})} 
                      placeholder="123"
                      maxLength={3}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setStep(2)} className="w-full">Back</Button>
                <Button onClick={handleNext} className="w-full">Next: Review</Button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="space-y-6"
            >
              <h3 className="font-semibold text-lg mb-4">Review & Confirm</h3>
              <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-medium">{service.name}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span className="font-medium">{new Date(scheduledTime!).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium truncate max-w-[200px]">{selectedAddress}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span className="font-medium uppercase">{paymentMethod} ({paymentMethod === "card" ? "Paid" : "Pending"})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Price</span>
                  <span className="font-bold text-primary">₹{service.price}</span>
                </div>
              </div>

              <div className="space-y-1.5 w-full">
                <label className="text-sm font-medium">Additional Notes (Optional)</label>
                <textarea
                  className="w-full rounded-md border border-muted bg-transparent p-3 text-sm focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none min-h-[80px]"
                  placeholder="E.g., Please ring the doorbell, gate code is 1234."
                  value={notes || ""}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-4 mt-8">
                <Button variant="outline" onClick={() => setStep(3)} className="w-full">Back</Button>
                <Button onClick={handleConfirm} isLoading={isSubmitting} className="w-full">Confirm Booking</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
