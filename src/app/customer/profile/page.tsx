import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import ProfileForm from "./ProfileForm";

export default async function CustomerProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch customer profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    // If profiles table record is missing, redirect to login
    redirect("/login");
  }

  // Fetch customer addresses
  const { data: addresses } = await supabase
    .from("addresses")
    .select("*")
    .eq("profile_id", user.id);

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl">
      <ProfileForm initialProfile={profile} initialAddresses={addresses || []} />
    </div>
  );
}
