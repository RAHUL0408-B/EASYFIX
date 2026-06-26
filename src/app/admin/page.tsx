import { createClient } from "@/utils/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Users, CalendarClock, IndianRupee } from "lucide-react";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const { data: stats } = await supabase.rpc("get_dev_admin_stats");

  const customersCount = stats?.customers_count || 0;
  const workersCount = stats?.workers_count || 0;
  const pendingWorkersCount = stats?.pending_workers_count || 0;
  const bookingsCount = stats?.bookings_count || 0;
  const platformRevenue = Number(stats?.platform_revenue || 0);

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl space-y-6">
      <h1 className="text-3xl font-heading font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Customers</p>
              <p className="text-2xl font-bold font-heading">{customersCount || 0}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Workers</p>
              <p className="text-2xl font-bold font-heading">{workersCount || 0}</p>
              {pendingWorkersCount! > 0 && (
                <p className="text-xs text-red-500 font-medium">{pendingWorkersCount} pending</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
              <CalendarClock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Bookings</p>
              <p className="text-2xl font-bold font-heading">{bookingsCount || 0}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <IndianRupee className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Platform Revenue</p>
              <p className="text-2xl font-bold font-heading">₹{platformRevenue.toFixed(2)}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
