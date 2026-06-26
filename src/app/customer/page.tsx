import { createClient } from "@/utils/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Search } from "lucide-react";
import Link from "next/link";

export default async function CustomerHomePage() {
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("service_categories")
    .select("*")
    .order("name");

  const { data: popularServices } = await supabase
    .from("services")
    .select("*, service_categories(name)")
    .limit(4);

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl space-y-8">
      {/* Search Header */}
      <section className="bg-primary/5 rounded-[var(--radius-card)] p-8 md:p-12 text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-heading font-bold text-foreground">
          What do you need help with?
        </h1>
        <div className="max-w-2xl mx-auto relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            placeholder="Search for AC repair, plumbing, cleaning..."
            className="w-full h-14 pl-12 pr-4 rounded-full border border-muted shadow-sm focus:outline-none focus:ring-2 focus:ring-primary text-lg"
          />
        </div>
      </section>

      {/* Categories Grid */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold font-heading">Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories?.map((cat) => (
            <Link key={cat.id} href={`/customer/category/${cat.id}`}>
              <Card hoverable className="h-full bg-surface">
                <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-3">
                  {cat.image_url ? (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="h-16 w-16 rounded-full object-cover shadow-sm border border-muted/50"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                      {cat.name.charAt(0)}
                    </div>
                  )}
                  <span className="font-medium text-foreground">{cat.name}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
          {categories?.length === 0 && (
            <p className="col-span-full text-muted-foreground">No categories available yet.</p>
          )}
        </div>
      </section>

      {/* Popular Services Grid */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold font-heading">Popular Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {popularServices?.map((service) => (
            <Link key={service.id} href={`/customer/book/${service.id}`}>
              <Card hoverable className="flex flex-row items-center gap-4 p-4 bg-surface h-full">
                {service.image_url && (
                  <img
                    src={service.image_url}
                    alt={service.name}
                    className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-lg flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg text-foreground truncate">{service.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{service.service_categories?.name}</p>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-primary">₹{service.price}</span>
                    <span className="text-xs text-muted-foreground">{service.estimated_duration} mins</span>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center justify-center font-medium h-9 px-4 text-sm bg-primary text-white rounded-[var(--radius-button)] hover:bg-primary-hover transition-colors">
                    Book Now
                  </span>
                </div>
              </Card>
            </Link>
          ))}
          {popularServices?.length === 0 && (
            <p className="col-span-full text-muted-foreground">No popular services available yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
