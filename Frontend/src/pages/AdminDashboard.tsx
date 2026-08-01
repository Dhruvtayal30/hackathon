import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  LogOut,
  User,
  Building2,
  ClipboardList,
  Users,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { apiRequest } from "@/services/api";
import { toast } from "sonner";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalComplaints: 0,
    pending: 0,
    resolved: 0,
    officers: 0,
  });
  const [departments, setDepartments] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filters, setFilters] = useState({ department_id: "", status: "", priority: "" });

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const query = new URLSearchParams(
          Object.entries(filters).filter(([, value]) => value),
        );
        const [response, complaintsResponse] = await Promise.all([
          apiRequest("/admin/dashboard"),
          apiRequest(`/admin/complaints${query.size ? `?${query}` : ""}`),
        ]);
        setStats(response.data.stats);
        setDepartments(response.data.departments);
        setRecentActivity(response.data.recentActivity);
        setComplaints(complaintsResponse.data);
      } catch (error: any) {
        toast.error(error.message || "Failed to load admin dashboard.");
      }
    }

    fetchDashboard();
  }, [filters]);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-background">

      {/* Navbar */}

      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">
              C
            </div>

            <div>
              <h1 className="text-lg font-bold">
                CivicBloom
              </h1>

              <p className="text-xs text-muted-foreground">
                Administrator Portal
              </p>
            </div>

          </div>

          <div className="flex items-center gap-3">

            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>

            <Button variant="outline" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>

          </div>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">

        <div className="mb-10">
          <h2 className="text-4xl font-bold">
            City Administration Dashboard
          </h2>

          <p className="mt-2 text-muted-foreground">
            Monitor complaints, departments and officer performance across the city.
          </p>
        </div>

                {/* ================= Overview Cards ================= */}

        <div className="mb-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-muted-foreground">
                  Total Complaints
                </p>

                <h3 className="mt-2 text-3xl font-bold">
                  {stats.totalComplaints}
                </h3>

                <p className="mt-2 text-xs text-green-600">
                  All registered complaints
                </p>
              </div>

              <div className="rounded-xl bg-primary/10 p-3">
                <ClipboardList className="h-7 w-7 text-primary" />
              </div>

            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-muted-foreground">
                  Pending Complaints
                </p>

                <h3 className="mt-2 text-3xl font-bold text-yellow-600">
                  {stats.pending}
                </h3>

                <p className="mt-2 text-xs text-yellow-600">
                  Needs immediate attention
                </p>
              </div>

              <div className="rounded-xl bg-yellow-100 p-3">
                <AlertTriangle className="h-7 w-7 text-yellow-600" />
              </div>

            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-muted-foreground">
                  Resolved Cases
                </p>

                <h3 className="mt-2 text-3xl font-bold text-green-600">
                  {stats.resolved}
                </h3>

                <p className="mt-2 text-xs text-green-600">
                  Resolved complaints
                </p>
              </div>

              <div className="rounded-xl bg-green-100 p-3">
                <CheckCircle2 className="h-7 w-7 text-green-600" />
              </div>

            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-muted-foreground">
                  Active Officers
                </p>

                <h3 className="mt-2 text-3xl font-bold text-blue-600">
                  {stats.officers}
                </h3>

                <p className="mt-2 text-xs text-blue-600">
                  Across all departments
                </p>
              </div>

              <div className="rounded-xl bg-blue-100 p-3">
                <Users className="h-7 w-7 text-blue-600" />
              </div>

            </div>
          </div>

        </div>

        {/* ================= Department Performance ================= */}

        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">

          <div className="border-b px-6 py-5">
            <h2 className="text-xl font-semibold">
              Department Performance
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Compare workload and resolution across all departments.
            </p>
          </div>

                    <div className="overflow-x-auto">
            <table className="w-full min-w-[850px]">

              <thead className="bg-muted/40">
                <tr className="text-left">
                  <th className="px-6 py-4 font-medium">Department</th>
                  <th className="px-6 py-4 font-medium">Complaints</th>
                  <th className="px-6 py-4 font-medium">Resolved</th>
                  <th className="px-6 py-4 font-medium">Officers</th>
                  <th className="px-6 py-4 font-medium">Resolution Rate</th>
                </tr>
              </thead>

              <tbody>

                {departments.map((dept) => {

                  const percentage = dept.complaints > 0
                    ? Math.round((dept.resolved / dept.complaints) * 100)
                    : 0;

                  return (

                    <tr
                      key={dept.name}
                      className="border-t transition hover:bg-muted/20"
                    >
                      <td className="px-6 py-5 font-medium flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-primary" />
                        {dept.name}
                      </td>

                      <td className="px-6 py-5">
                        {dept.complaints}
                      </td>

                      <td className="px-6 py-5 text-green-600 font-semibold">
                        {dept.resolved}
                      </td>

                      <td className="px-6 py-5">
                        {dept.officers}
                      </td>

                      <td className="px-6 py-5">

                        <div className="flex items-center gap-3">

                          <div className="h-2 w-40 rounded-full bg-muted">

                            <div
                              className="h-2 rounded-full bg-green-500"
                              style={{
                                width: `${percentage}%`,
                              }}
                            />

                          </div>

                          <span className="text-sm font-semibold">
                            {percentage}%
                          </span>

                        </div>

                      </td>
                    </tr>

                  );

                })}

              </tbody>

            </table>
          </div>

        </div>

        {/* ================= Recent Activity ================= */}

        <div className="mt-10 overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b px-6 py-5">
            <h2 className="text-xl font-semibold">Recent Complaints</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <select value={filters.department_id} onChange={(event) => setFilters({ ...filters, department_id: event.target.value })} className="rounded-lg border bg-background px-3 py-2">
                <option value="">All departments</option>
                {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
              </select>
              <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className="rounded-lg border bg-background px-3 py-2">
                <option value="">All statuses</option>
                {["pending", "assigned", "in_progress", "resolved", "closed"].map((status) => <option key={status} value={status}>{status.replace(/_/g, " ")}</option>)}
              </select>
              <select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })} className="rounded-lg border bg-background px-3 py-2">
                <option value="">All priorities</option>
                {["low", "medium", "high", "critical"].map((priority) => <option key={priority} value={priority}>{priority}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto"><table className="w-full min-w-[700px]"><thead className="bg-muted/40"><tr className="text-left"><th className="px-6 py-4">Complaint</th><th className="px-6 py-4">Department</th><th className="px-6 py-4">Citizen</th><th className="px-6 py-4">Priority</th><th className="px-6 py-4">Status</th></tr></thead><tbody>{complaints.map((complaint) => <tr key={complaint.id} className="border-t"><td className="max-w-sm px-6 py-4">{complaint.description}</td><td className="px-6 py-4">{complaint.department || "–"}</td><td className="px-6 py-4">{complaint.citizen_name || "–"}</td><td className="px-6 py-4">{complaint.priority}</td><td className="px-6 py-4">{complaint.status.replace(/_/g, " ")}</td></tr>)}</tbody></table></div>
        </div>

        <div className="mt-10 rounded-2xl border bg-card shadow-sm">

          <div className="border-b px-6 py-5">
            <h2 className="text-xl font-semibold">
              Recent Activity
            </h2>
          </div>

          <div className="space-y-5 p-6">

            {recentActivity.length > 0 ? recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4">
                <div className="rounded-full bg-green-100 p-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">{activity.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {activity.department || "Unassigned"} · {new Date(activity.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-muted-foreground">No complaint activity yet.</p>
            )}

          </div>

        </div>

      </main>

    </div>
  );
}
