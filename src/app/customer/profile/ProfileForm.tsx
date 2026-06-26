"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import toast from "react-hot-toast";
import { User, Phone, Mail, MapPin, Trash2, Plus, Save } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  type: "home" | "work" | "other";
}

export default function ProfileForm({
  initialProfile,
  initialAddresses,
}: {
  initialProfile: Profile;
  initialAddresses: Address[];
}) {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  // Profile Form State
  const [name, setName] = useState(profile.name || "");
  const [phone, setPhone] = useState(profile.phone || "");

  // Address Form State
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [type, setType] = useState<"home" | "work" | "other">("home");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    setIsSavingProfile(true);
    const { error } = await supabase
      .from("profiles")
      .update({ name, phone })
      .eq("id", profile.id);

    if (error) {
      toast.error("Failed to update profile: " + error.message);
    } else {
      toast.success("Profile updated successfully!");
      setProfile((prev) => ({ ...prev, name, phone }));
    }
    setIsSavingProfile(false);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!street.trim() || !city.trim() || !state.trim() || !zip.trim()) {
      toast.error("All address fields are required");
      return;
    }

    setIsAddingAddress(true);
    const { data, error } = await supabase
      .from("addresses")
      .insert({
        profile_id: profile.id,
        street,
        city,
        state,
        zip,
        type,
      })
      .select()
      .single();

    if (error) {
      toast.error("Failed to add address: " + error.message);
    } else {
      toast.success("Address added successfully!");
      setAddresses((prev) => [...prev, data]);
      setStreet("");
      setCity("");
      setState("");
      setZip("");
      setType("home");
    }
    setIsAddingAddress(false);
  };

  const handleDeleteAddress = async (id: string) => {
    const { error } = await supabase.from("addresses").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete address: " + error.message);
    } else {
      toast.success("Address deleted successfully!");
      setAddresses((prev) => prev.filter((addr) => addr.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-heading font-bold">Profile Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left/Main Column - Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <User className="h-5 w-5 text-primary" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Full Name"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col space-y-1.5 w-full">
                    <label className="text-sm font-medium text-foreground">
                      Email Address (Read-only)
                    </label>
                    <div className="flex h-11 w-full rounded-[var(--radius-button)] border border-muted bg-muted/40 px-3 py-1 text-sm text-muted-foreground items-center justify-between">
                      <span>{profile.email}</span>
                      <Mail className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>

                  <Input
                    label="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone number"
                    type="tel"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" isLoading={isSavingProfile} className="w-full md:w-auto">
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Add Address Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Plus className="h-5 w-5 text-primary" />
                Add New Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddAddress} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <Input
                      label="Street Address"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="123 Main St"
                    />
                  </div>
                  <div className="flex flex-col space-y-1.5 w-full">
                    <label className="text-sm font-medium text-foreground">
                      Address Type
                    </label>
                    <select
                      className="flex h-11 w-full rounded-[var(--radius-button)] border border-muted bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={type}
                      onChange={(e) => setType(e.target.value as any)}
                    >
                      <option value="home">Home</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Input
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Francisco"
                  />
                  <Input
                    label="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="CA"
                  />
                  <div className="col-span-2 md:col-span-1">
                    <Input
                      label="Zip Code"
                      value={zip}
                      onChange={(e) => setZip(e.target.value)}
                      placeholder="94103"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" isLoading={isAddingAddress} className="w-full md:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Address
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Saved Addresses */}
        <div className="space-y-6">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <MapPin className="h-5 w-5 text-primary" />
                Saved Addresses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {addresses.length > 0 ? (
                    addresses.map((addr) => (
                      <motion.div
                        key={addr.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="p-4 border rounded-lg hover:border-primary/50 transition-all flex justify-between items-start gap-4"
                      >
                        <div className="space-y-1">
                          <span className="inline-block px-2 py-0.5 text-xs font-semibold rounded bg-primary/10 text-primary uppercase">
                            {addr.type}
                          </span>
                          <p className="text-sm font-medium text-foreground">
                            {addr.street}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {addr.city}, {addr.state} {addr.zip}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDeleteAddress(addr.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No saved addresses yet.
                    </p>
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
