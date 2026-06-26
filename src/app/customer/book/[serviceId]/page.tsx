import { createClient } from "@/utils/supabase/server";
import BookingWizard from "./BookingWizard";
import { notFound } from "next/navigation";

export default async function BookServicePage({ params }: { params: Promise<{ serviceId: string }> }) {
  const { serviceId } = await params;
  const supabase = await createClient();

  const { data: service } = await supabase
    .from("services")
    .select("*, service_categories(name)")
    .eq("id", serviceId)
    .single();

  if (!service) {
    return notFound();
  }

  const { data: { user } } = await supabase.auth.getUser();
  let savedAddresses = [];
  
  if (user) {
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("profile_id", user.id);
    savedAddresses = data || [];
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <BookingWizard service={service} savedAddresses={savedAddresses} />
    </div>
  );
}
