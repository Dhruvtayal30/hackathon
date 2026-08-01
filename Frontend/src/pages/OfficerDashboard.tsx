import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  LogOut,
  User,
  Search,
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const complaints = [
  {
    id: 1,
    title: "Large pothole near Bus Stand",
    citizen: "Rahul Sharma",
    location: "Sector 21",
    priority: "High",
    status: "Pending",
    date: "31 Jul 2026",
  },
  {
    id: 2,
    title: "Broken Road Divider",
    citizen: "Priya Gupta",
    location: "MG Road",
    priority: "Medium",
    status: "In Progress",
    date: "30 Jul 2026",
  },
  {
    id: 3,
    title: "Damaged Footpath",
    citizen: "Aman Singh",
    location: "Civil Lines",
    priority: "Low",
    status: "Resolved",
    date: "28 Jul 2026",
  },
  {
    id: 4,
    title: "Waterlogging after Rain",
    citizen: "Sneha Jain",
    location: "Sector 18",
    priority: "High",
    status: "Pending",
    date: "27 Jul 2026",
  },
];

export default function OfficerDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const stats = useMemo(
    () => ({
      total: complaints.length,
      pending: complaints.filter(
        (c) => c.status === "Pending" || c.status === "In Progress",
      ).length,
      resolvedToday: complaints.filter((c) => c.status === "Resolved").length,
      highPriority: complaints.filter((c) => c.priority === "High").length,
    }),
    [],
  );

  function logout() {
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}

      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/officer" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary font-bold text-primary-foreground">
              C
            </div>

            <div>
              <h1 className="font-bold text-lg">CivicBloom</h1>

              <p className="text-xs text-muted-foreground">Officer Portal</p>
            </div>
          </Link>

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
        <div className="mb-8">
          <h2 className="text-4xl font-bold">
            {user.department || "Roads & Infrastructure"} Department
          </h2>

          <p className="mt-2 text-muted-foreground">
            Manage and resolve complaints assigned to your department.
          </p>
        </div>

        <div className="relative mb-8 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

          <Input placeholder="Search complaints..." className="pl-10" />
        </div>

        {/* ================= Statistics ================= */}

        <div className="mb-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Assigned Complaints
                </p>

                <h3 className="mt-2 text-3xl font-bold">{stats.total}</h3>
              </div>

              <div className="rounded-xl bg-primary/10 p-3">
                <ClipboardList className="h-7 w-7 text-primary" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>

                <h3 className="mt-2 text-3xl font-bold text-yellow-600">
                  {stats.pending}
                </h3>
              </div>

              <div className="rounded-xl bg-yellow-100 p-3">
                <Clock3 className="h-7 w-7 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved Today</p>

                <h3 className="mt-2 text-3xl font-bold text-green-600">
                  {stats.resolvedToday}
                </h3>
              </div>

              <div className="rounded-xl bg-green-100 p-3">
                <CheckCircle2 className="h-7 w-7 text-green-600" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">High Priority</p>

                <h3 className="mt-2 text-3xl font-bold text-red-600">
                  {stats.highPriority}
                </h3>
              </div>

              <div className="rounded-xl bg-red-100 p-3">
                <AlertTriangle className="h-7 w-7 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* ================= Filters ================= */}

        <div className="mb-6 flex flex-col gap-4 md:flex-row">
          <select className="rounded-lg border bg-background px-4 py-2">
            <option>All Status</option>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>

          <select className="rounded-lg border bg-background px-4 py-2">
            <option>All Priority</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </div>

        {/* ================= Complaint Table ================= */}

        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b px-6 py-5">
            <h2 className="text-xl font-semibold">Assigned Complaints</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Complaints assigned to your department.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px]">
              <thead className="bg-muted/40">
                <tr className="text-left">
                  <th className="px-6 py-4 font-medium">Complaint</th>
                  <th className="px-6 py-4 font-medium">Citizen</th>
                  <th className="px-6 py-4 font-medium">Location</th>
                  <th className="px-6 py-4 font-medium">Priority</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 text-center font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map((complaint) => (
                  <tr
                    key={complaint.id}
                    className="border-t transition-colors hover:bg-muted/20"
                  >
                    <td className="px-6 py-5 font-medium">{complaint.title}</td>

                    <td className="px-6 py-5">{complaint.citizen}</td>

                    <td className="px-6 py-5">{complaint.location}</td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold
                        ${
                          complaint.priority === "High"
                            ? "bg-red-100 text-red-700"
                            : complaint.priority === "Medium"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-green-100 text-green-700"
                        }`}
                      >
                        {complaint.priority}
                      </span>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold
                        ${
                          complaint.status === "Resolved"
                            ? "bg-green-100 text-green-700"
                            : complaint.status === "Pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : complaint.status === "In Progress"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-red-100 text-red-700"
                        }`}
                      >
                        {complaint.status}
                      </span>
                    </td>

                    <td className="px-6 py-5">{complaint.date}</td>

                    <td className="px-6 py-5 text-center">
                      <Button
                        size="sm"
                        onClick={() => navigate(`/complaint/${complaint.id}`)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {complaints.length === 0 && (
            <div className="py-20 text-center">
              <ClipboardList className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />

              <h3 className="text-lg font-semibold">No complaints assigned</h3>

              <p className="mt-2 text-muted-foreground">
                New complaints assigned to your department will appear here.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
