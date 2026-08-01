import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  LogOut,
  Search,
  Plus,
  User,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/services/api";
import { toast } from "sonner";

export default function CitizenDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [complaints, setComplaints] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>({
    total: 0,
    pending: 0,
    assigned: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      setLoading(true);

      const dashboardResponse = await apiRequest("/complaints/dashboard");

      const complaintsResponse = await apiRequest("/complaints/my");

      setDashboard(dashboardResponse.data);

      setComplaints(complaintsResponse.data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  }

  const stats = useMemo(() => {
    return {
      total: dashboard.total || 0,

      pending:
        (dashboard.pending || 0) +
        (dashboard.assigned || 0) +
        (dashboard.in_progress || 0),

      resolved: dashboard.resolved || 0,

      rejected: dashboard.closed || 0,
    };
  }, [dashboard]);

  function getStatusColor(status: string) {
    switch (status) {
      case "resolved":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "assigned":
      case "in_progress":
        return "bg-blue-100 text-blue-700";

      case "closed":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  function formatStatus(status: string) {
    return status.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ================= Navbar ================= */}

      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/citizen" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground">
              C
            </div>

            <div>
              <h1 className="text-lg font-bold">CivicBloom</h1>

              <p className="text-xs text-muted-foreground">Citizen Portal</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="/citizen" className="font-medium text-primary">
              Dashboard
            </Link>
          </nav>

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

      {/* ================= Main ================= */}

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Welcome */}

        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-4xl font-bold">
              Welcome, {user.full_name || "Citizen"} 👋
            </h2>

            <p className="mt-2 text-muted-foreground">
              Report civic issues and track your complaints.
            </p>
          </div>

          <Button size="lg" onClick={() => navigate("/submit")}>
            <Plus className="mr-2 h-5 w-5" />
            File New Complaint
          </Button>
        </div>

        {/* Search */}

        <div className="mb-8 relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

          <Input placeholder="Search your complaints..." className="pl-10" />
        </div>

        {/* Statistics */}

        <div className="mb-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Complaints
                </p>

                <h3 className="mt-2 text-3xl font-bold">
                  {loading ? "-" : stats.total}
                </h3>
              </div>

              <div className="rounded-xl bg-primary/10 p-3">
                <ClipboardList className="h-7 w-7 text-primary" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>

                <h3 className="mt-2 text-3xl font-bold text-amber-600">
                  {loading ? "-" : stats.pending}
                </h3>
              </div>

              <div className="rounded-xl bg-amber-100 p-3">
                <Clock3 className="h-7 w-7 text-amber-600" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>

                <h3 className="mt-2 text-3xl font-bold text-green-600">
                  {loading ? "-" : stats.resolved}
                </h3>
              </div>

              <div className="rounded-xl bg-green-100 p-3">
                <CheckCircle2 className="h-7 w-7 text-green-600" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Closed</p>

                <h3 className="mt-2 text-3xl font-bold text-red-600">
                  {loading ? "-" : stats.rejected}
                </h3>
              </div>

              <div className="rounded-xl bg-red-100 p-3">
                <XCircle className="h-7 w-7 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Complaint List */}

        <div className="rounded-2xl border bg-card shadow-sm">
          <div className="border-b px-6 py-5">
            <h2 className="text-xl font-semibold">My Complaints</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Track every complaint you've submitted.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px]">
              <thead className="bg-muted/40">
                <tr className="text-left">
                  <th className="px-6 py-4 font-medium">Complaint</th>

                  <th className="px-6 py-4 font-medium">Department</th>

                  <th className="px-6 py-4 font-medium">Status</th>

                  <th className="px-6 py-4 font-medium">Priority</th>

                  <th className="px-6 py-4 font-medium text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-12 text-center text-muted-foreground"
                    >
                      Loading complaints...
                    </td>
                  </tr>
                ) : complaints.length > 0 ? (
                  complaints.map((complaint) => (
                    <tr
                      key={complaint.id}
                      className="border-t hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-6 py-5">
                        <div className="font-medium">
                          {complaint.description}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        {complaint.department_name ||
                          complaint.department ||
                          "-"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                            complaint.status,
                          )}`}
                        >
                          {formatStatus(complaint.status)}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold
              ${
                complaint.priority === "critical"
                  ? "bg-red-100 text-red-700"
                  : complaint.priority === "high"
                    ? "bg-orange-100 text-orange-700"
                    : complaint.priority === "medium"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
              }`}
                        >
                          {complaint.priority}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-center">
                        <Button
                          variant="outline"
                          onClick={() => navigate(`/complaint/${complaint.id}`)}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <ClipboardList className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />

                      <h3 className="text-lg font-semibold">
                        No complaints yet
                      </h3>

                      <p className="mt-2 text-muted-foreground">
                        Click below to report your first civic issue.
                      </p>

                      <Button
                        className="mt-6"
                        onClick={() => navigate("/submit")}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        File Complaint
                      </Button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
