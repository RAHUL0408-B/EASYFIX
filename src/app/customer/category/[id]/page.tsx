import { createClient } from "@/utils/supabase/server";
import { Card, CardContent } from "@/components/ui/Card";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default async function CategoryServicesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch category details
  const { data: category } = await supabase
    .from("service_categories")
    .select("*")
    .eq("id", id)
    .single();

  if (!category) {
    return notFound();
  }

  // Fetch services in this category
  const { data: services } = await supabase
    .from("services")
    .select("*")
    .eq("category_id", id)
    .order("name");

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/customer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Services
        </Link>
      </div>

      {/* Header */}
      <section className="bg-primary/5 rounded-[var(--radius-card)] p-8 md:p-10 space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">Category</span>
        <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-muted-foreground text-base max-w-2xl">
            {category.description}
          </p>
        )}
      </section>

      {/* Services Grid */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold font-heading">Available Services</h2>
        {services && services.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((service) => (
              <Link key={service.id} href={`/customer/book/${service.id}`}>
                <Card hoverable className="h-full bg-surface">
                  <CardContent className="p-4 md:p-6 flex gap-4 items-center">
                    {service.image_url && (
                      <img
                        src={service.image_url}
                        alt={service.name}
                        className="w-20 h-20 md:w-24 md:h-24 object-cover rounded-lg flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <h3 className="font-semibold text-lg text-foreground truncate">
                        {service.name}
                      </h3>
                      {service.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {service.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-primary">
                          ₹{service.price}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {service.estimated_duration} mins
                        </span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="inline-flex items-center justify-center font-medium h-9 px-4 text-sm bg-primary text-white rounded-[var(--radius-button)] hover:bg-primary-hover transition-colors">
                        Book Now
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center text-muted-foreground">
              No services found in this category. Check back later!
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
