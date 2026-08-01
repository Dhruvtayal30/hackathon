import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
type Role = "citizen" | "department" | "admin";

interface Session {
  name: string;
  email: string;
  role: Role;
  department?: string;
}

const roleLabels: Record<Role, string> = {
  citizen: "Citizen",
  department: "Department Employee",
  admin: "Administrator",
};

type Status = "new" | "in_progress" | "resolved" | "closed";
type Priority = "low" | "medium" | "high";

interface Complaint {
  id: string;
  title: string;
  description: string;
  location?: string;
  category: string;
  priority: Priority;
  status: Status;
  created_at: string;
}

const departmentNames: Record<string, string> = {
  roads: "Roads & Infrastructure",
  water: "Water & Sanitation",
  electricity: "Electricity & Streetlights",
  parks: "Parks & Recreation",
  "public-safety": "Public Safety",
};

const seedComplaints: Complaint[] = [
  {
    id: "CP-772",
    title: "Pothole repair request",
    description: "Large pothole forming near the intersection, causing vehicles to swerve.",
    location: "242 Oak St, North District",
    category: "roads",
    priority: "high",
    status: "in_progress",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: "CP-819",
    title: "Streetlight failure",
    description: "Three streetlights are out along Central Park Ave making the path unsafe at night.",
    location: "Central Park Ave",
    category: "electricity",
    priority: "medium",
    status: "new",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
  {
    id: "CP-604",
    title: "Broken sidewalk",
    description: "Concrete slab is lifted and cracked, creating a tripping hazard.",
    location: "Industrial Loop",
    category: "roads",
    priority: "low",
    status: "resolved",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
  },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [session, setSessionState] = useState<Session | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
  const storedUser = localStorage.getItem("user");

  if (!storedUser) {
    navigate("/login");
    return;
  }

  const current: Session = JSON.parse(storedUser);

  setSessionState(current);

  const storedComplaints = JSON.parse(
    localStorage.getItem("civicpulse_complaints") || "[]"
  );

  setComplaints([...storedComplaints, ...seedComplaints]);

  setIsLoading(false);
}, [navigate]);

  const role = session?.role ?? "citizen";
  const visibleComplaints =
    role === "department" && session?.department
      ? complaints.filter((c) => c.category === session.department)
      : complaints;

  function handleSignOut() {
  localStorage.removeItem("user");

  toast.success("Signed out.");

  navigate("/login");
}
  function handleStatusChange(id: string, status: Status) {
    setComplaints((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, status } : c));
      localStorage.setItem("civicpulse_complaints", JSON.stringify(next.filter((c) => !seedComplaints.find((s) => s.id === c.id))));
      return next;
    });
    toast.success("Complaint updated.");
  }

  function statusBadge(status: Status) {
    const variants: Record<Status, "default" | "secondary" | "destructive" | "outline"> = {
      new: "default",
      in_progress: "secondary",
      resolved: "outline",
      closed: "destructive",
    };
    return <Badge variant={variants[status]}>{status.replace("_", " ")}</Badge>;
  }

  function priorityBadge(priority: Priority) {
    const classes: Record<Priority, string> = {
      low: "bg-accent/10 text-accent",
      medium: "bg-primary/10 text-primary",
      high: "bg-destructive/10 text-destructive",
    };
    return <span className={`rounded px-2 py-0.5 text-xs font-medium ${classes[priority]}`}>{priority}</span>;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <DashboardHeader />
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <DashboardHeader />

      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">
                {role === "admin" ? "Admin Dashboard" : role === "department" ? "Department Dashboard" : "My Complaints"}
              </h1>
              <p className="text-muted-foreground">
                {role === "admin"
                  ? "Manage all complaints across departments."
                  : role === "department"
                    ? "Review and update complaints assigned to your department."
                    : "Track the complaints you've submitted."}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-2">
              <div className="text-right">
                <p className="text-sm font-medium capitalize">{session?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {roleLabels[role]}
                  {role === "department" && session?.department
                    ? ` · ${departmentNames[session.department] ?? session.department}`
                    : ""}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                Sign out
              </Button>
            </div>
          </div>

          {visibleComplaints.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card py-16 text-center">
              <p className="text-muted-foreground">No complaints found.</p>
              <Button asChild className="mt-4" variant="outline">
                <Link to="/submit">Submit a complaint</Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Submitted</TableHead>
                    {(role === "department" || role === "admin") && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleComplaints.map((complaint) => (
                    <TableRow key={complaint.id}>
                      <TableCell className="font-medium">
                        <ComplaintDetails complaint={complaint} />
                      </TableCell>
                      <TableCell>{departmentNames[complaint.category] ?? complaint.category}</TableCell>
                      <TableCell>{statusBadge(complaint.status)}</TableCell>
                      <TableCell>{priorityBadge(complaint.priority)}</TableCell>
                      <TableCell>{new Date(complaint.created_at).toLocaleDateString()}</TableCell>
                      {(role === "department" || role === "admin") && (
                        <TableCell>
                          <Select
                            defaultValue={complaint.status}
                            onValueChange={(value) => handleStatusChange(complaint.id, value as Status)}
                          >
                            <SelectTrigger className="w-36">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="new">New</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="resolved">Resolved</SelectItem>
                              <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function DashboardHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-primary-foreground">
            C
          </div>
          <span className="text-lg font-semibold tracking-tight">CivicPulse</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/submit" className="text-sm font-medium text-foreground hover:text-primary">
            Submit Complaint
          </Link>
        </div>
      </div>
    </header>
  );
}

function ComplaintDetails({ complaint }: { complaint: Complaint }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="text-left font-medium hover:text-primary hover:underline">
          {complaint.title}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{complaint.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <p className="text-foreground">{complaint.description}</p>
          {complaint.location && (
            <p className="text-muted-foreground">
              <span className="font-medium">Location:</span> {complaint.location}
            </p>
          )}
          <div className="grid grid-cols-2 gap-4 text-muted-foreground">
            <div>
              <span className="font-medium">Department:</span> {departmentNames[complaint.category] ?? complaint.category}
            </div>
            <div>
              <span className="font-medium">Submitted:</span>{" "}
              {new Date(complaint.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
