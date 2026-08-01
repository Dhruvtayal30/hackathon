import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ClipboardList, LogOut, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/services/api";
import { toast } from "sonner";

const statuses = ["pending", "assigned", "in_progress", "resolved", "closed"];
const label = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function CitizenDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [complaints, setComplaints] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>({});
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams();
        if (search) query.set("search", search);
        if (status) query.set("status", status);
        const [dashboardResponse, complaintsResponse] = await Promise.all([
          apiRequest("/complaints/dashboard"),
          apiRequest(`/complaints/my${query.size ? `?${query}` : ""}`),
        ]);
        setDashboard(dashboardResponse.data);
        setComplaints(complaintsResponse.data);
      } catch (error: any) { toast.error(error.message || "Failed to load dashboard."); }
      finally { setLoading(false); }
    }, search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [search, status]);

  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("user"); navigate("/login"); };
  const counts = [{ key: "total", name: "Total Complaints" }, ...statuses.map((key) => ({ key, name: label(key) }))];

  return <div className="min-h-screen bg-background">
    <header className="border-b bg-card"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6"><Link to="/citizen" className="flex items-center gap-3"><div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-primary-foreground">C</div><div className="font-bold text-lg">CivicBloom <span className="text-xs font-normal text-muted-foreground">Citizen Portal</span></div></Link><Button variant="outline" onClick={logout}><LogOut className="mr-2 h-4 w-4" />Logout</Button></div></header>
    <main className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-4xl font-bold">Welcome, {user.full_name || "Citizen"}</h1><p className="mt-2 text-muted-foreground">Report civic issues and track your complaints.</p></div><Button size="lg" onClick={() => navigate("/submit")}><Plus className="mr-2 h-5 w-5" />File New Complaint</Button></div>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row"><div className="relative max-w-md flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your complaints..." className="pl-10" /></div><select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border bg-background px-4 py-2"><option value="">All statuses</option>{statuses.map((item) => <option key={item} value={item}>{label(item)}</option>)}</select></div>
      <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-6">{counts.map((item) => <div key={item.key} className="rounded-2xl border bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">{item.name}</p><p className="mt-2 text-3xl font-bold">{loading ? "–" : Number(dashboard[item.key] || 0)}</p></div>)}</div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm"><div className="border-b px-6 py-5"><h2 className="text-xl font-semibold">My Complaints</h2></div><div className="overflow-x-auto"><table className="w-full min-w-[650px]"><thead className="bg-muted/40"><tr className="text-left"><th className="px-6 py-4">Complaint</th><th className="px-6 py-4">Department</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-center">Action</th></tr></thead><tbody>{complaints.map((complaint) => <tr key={complaint.id} className="border-t"><td className="max-w-md px-6 py-5 font-medium">{complaint.description}</td><td className="px-6 py-5">{complaint.department || "–"}</td><td className="px-6 py-5"><span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{label(complaint.status)}</span></td><td className="px-6 py-5 text-center"><Button variant="outline" onClick={() => navigate(`/complaint/${complaint.id}`)}>View</Button></td></tr>)}{!loading && !complaints.length && <tr><td colSpan={4} className="py-16 text-center text-muted-foreground"><ClipboardList className="mx-auto mb-3 h-10 w-10" />No matching complaints.</td></tr>}</tbody></table></div></section>
    </main>
  </div>;
}
