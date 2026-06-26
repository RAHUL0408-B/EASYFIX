"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const workerSignupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number is too short"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  bio: z.string().min(10, "Bio must be at least 10 characters"),
  experience_years: z.number().min(0, "Experience cannot be negative").max(50, "Be realistic"),
});

type WorkerSignupFormValues = z.infer<typeof workerSignupSchema>;

export default function WorkerSignupPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<WorkerSignupFormValues>({
    resolver: zodResolver(workerSignupSchema),
  });

  const nextStep = async () => {
    const isStepValid = await trigger(["name", "email", "phone", "password"]);
    if (isStepValid) {
      setStep(2);
    }
  };

  const onSubmit = async (data: WorkerSignupFormValues) => {
    setIsLoading(true);
    
    // 1. Sign up user
    const { error: authError, data: authData } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });

    if (authError) {
      toast.error(authError.message);
      setIsLoading(false);
      return;
    }

    if (authData.user) {
      // 2. Create Profile
      const { error: profileError } = await supabase.from("profiles").insert({
        id: authData.user.id,
        role: "worker",
        name: data.name,
        email: data.email,
        phone: data.phone,
      });

      if (profileError) {
        toast.error("Profile Error: " + profileError.message);
        setIsLoading(false);
        return;
      }

      // 3. Create Worker Record
      const { error: workerError } = await supabase.from("workers").insert({
        id: authData.user.id,
        bio: data.bio,
        experience_years: data.experience_years,
        status: "pending",
      });

      if (workerError) {
        toast.error("Worker Error: " + workerError.message);
      } else {
        toast.success("Application submitted! An admin will review it.");
        router.push("/worker"); // Or pending page
      }
    }
    
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-muted">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-3xl">Apply as a Professional</CardTitle>
            <p className="text-center text-muted-foreground mt-2">
              Join our marketplace and start earning
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-4"
                  >
                    <Input label="Full Name" placeholder="Jane Doe" error={errors.name?.message} {...register("name")} />
                    <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
                    <Input label="Phone Number" type="tel" placeholder="+1 234 567 8900" error={errors.phone?.message} {...register("phone")} />
                    <Input label="Password" type="password" placeholder="••••••••" error={errors.password?.message} {...register("password")} />
                    <Button type="button" onClick={nextStep} className="w-full mt-4">
                      Continue to Details
                    </Button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="space-y-4"
                  >
                    <Input 
                      label="Years of Experience" 
                      type="number" 
                      placeholder="5" 
                      error={errors.experience_years?.message} 
                      {...register("experience_years", { valueAsNumber: true })} 
                    />
                    <div className="flex flex-col space-y-1.5 w-full">
                      <label className="text-sm font-medium text-foreground">Professional Bio</label>
                      <textarea
                        className="flex min-h-[100px] w-full rounded-[var(--radius-button)] border border-muted bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Tell us about your skills and experience..."
                        {...register("bio")}
                      />
                      {errors.bio?.message && <span className="text-xs text-red-500">{errors.bio.message}</span>}
                    </div>
                    
                    <div className="flex gap-4 pt-4">
                      <Button type="button" variant="outline" onClick={() => setStep(1)} className="w-full">
                        Back
                      </Button>
                      <Button type="submit" className="w-full" isLoading={isLoading}>
                        Submit Application
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
            
            <div className="mt-6 text-center text-sm">
              <p className="text-muted-foreground">Already have an account?</p>
              <Link href="/login" className="text-primary hover:underline font-medium mt-1 inline-block">
                Sign in instead
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
