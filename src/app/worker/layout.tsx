"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut, LayoutDashboard, Briefcase, IndianRupee, Sparkles } from "lucide-react";

export default function WorkerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const links = [
    { href: "/worker", label: "Dashboard", icon: LayoutDashboard },
    { href: "/worker/jobs", label: "Jobs", icon: Briefcase },
    { href: "/worker/earnings", label: "Earnings", icon: IndianRupee },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Top Accent Gradient Bar */}
      <div className="h-[4px] bg-gradient-to-r from-accent via-emerald-400 to-teal-600 w-full z-50" />
      
      <header className="sticky top-0 z-50 w-full border-b border-muted bg-surface/85 backdrop-blur-md shadow-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/worker" className="flex items-center gap-2 font-heading font-bold text-2xl group">
            <Sparkles className="h-6 w-6 text-accent group-hover:scale-110 transition-transform duration-300" />
            <span className="bg-gradient-to-r from-accent to-emerald-600 bg-clip-text text-transparent">
              EasyFix Pro
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-2">
            {links.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-full text-muted-foreground hover:text-accent"
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-worker-desktop"
                      className="absolute inset-0 bg-accent/10 rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className={`relative z-10 ${isActive ? 'text-accent font-semibold' : ''}`}>
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>
          
          <div className="hidden md:flex items-center gap-4">
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-accent to-emerald-500 text-white flex items-center justify-center font-bold shadow-sm select-none">
              P
            </div>
            <Link
              href="/login"
              className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-destructive transition-colors duration-200"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Link>
          </div>
        </div>
      </header>
      
      <main className="flex-1 pb-20 md:pb-0">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 z-50 w-full border-t border-muted bg-surface/90 backdrop-blur-md flex items-center justify-around h-16 px-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="relative flex flex-col items-center justify-center flex-1 h-full gap-1 text-muted-foreground hover:text-accent transition-colors duration-200"
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav-worker-mobile"
                  className="absolute top-0 h-[3px] w-8 bg-accent rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Icon className={`h-5 w-5 ${isActive ? 'text-accent scale-110' : ''} transition-all duration-200`} />
              <span className={`text-[10px] ${isActive ? 'text-accent font-semibold' : 'font-medium'}`}>
                {link.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
