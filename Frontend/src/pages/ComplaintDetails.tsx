import { useNavigate, useParams } from "react-router-dom";
import LocationMap from "@/components/LocationMap";
import { ArrowLeft, Calendar, MapPin, Building2, Clock } from "lucide-react";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ComplaintDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const role = user.role || "citizen";
  // Dummy complaint
  const complaint = {
    id: id || "Unknown",
    description:
      "Large pothole causing traffic congestion and accidents near the City Mall entrance. Vehicles are forced to move into the opposite lane.",
    department: "Roads & Infrastructure",
    status: "Pending",
    createdAt: "31 Jul 2026 • 6:45 PM",
    latitude: 28.613939,
    longitude: 77.209021,
    image:
      "https://images.unsplash.com/photo-1597764699512-f6e7f8b5d4c7?w=1200",
  };
  const [status, setStatus] = useState(complaint.status);

  const [remark, setRemark] = useState("");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}

      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="rounded-lg border p-2 hover:bg-muted"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div>
              <h1 className="text-xl font-bold">Complaint Details</h1>

              <p className="text-sm text-muted-foreground">
                View complete complaint information
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Complaint ID</p>

            <h2 className="text-2xl font-bold">{complaint.id}</h2>
          </div>

          <span
            className={`rounded-full px-4 py-2 font-medium
    ${
      status === "Resolved"
        ? "bg-green-100 text-green-700"
        : status === "Rejected"
          ? "bg-red-100 text-red-700"
          : status === "In Progress"
            ? "bg-blue-100 text-blue-700"
            : "bg-yellow-100 text-yellow-700"
    }`}
          >
            {status}
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Section */}

          <div className="space-y-6 lg:col-span-2">
            {/* Image */}

            <div className="overflow-hidden rounded-2xl border bg-card">
              <img
                src={complaint.image}
                alt="Complaint"
                className="h-96 w-full object-cover"
              />
            </div>

            {/* Description */}

            <div className="rounded-2xl border bg-card p-6">
              <h3 className="mb-4 text-xl font-semibold">
                Complaint Description
              </h3>

              <p className="leading-7 text-muted-foreground">
                {complaint.description}
              </p>
            </div>
          </div>

          {/* Right Section */}

          <div className="space-y-6">
            <div className="space-y-4">
              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Department</p>

                    <p className="font-semibold">{complaint.department}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>

                    <p className="font-semibold">{status}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Submitted</p>

                    <p className="font-semibold">{complaint.createdAt}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Coordinates</p>

                    <p className="font-semibold">
                      {complaint.latitude.toFixed(6)},{" "}
                      {complaint.longitude.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            {role === "officer" && (
              <div className="rounded-2xl border bg-card p-6 shadow-sm">
                <h3 className="mb-5 text-lg font-semibold">Officer Actions</h3>

                {/* Status */}

                <div className="mb-5">
                  <label className="mb-2 block text-sm font-medium">
                    Update Status
                  </label>

                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="Pending">Pending</SelectItem>

                      <SelectItem value="In Progress">In Progress</SelectItem>

                      <SelectItem value="Resolved">Resolved</SelectItem>

                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Remark */}

                <div className="mb-5">
                  <label className="mb-2 block text-sm font-medium">
                    Resolution Remark
                  </label>

                  <Textarea
                    rows={4}
                    placeholder="Write an update or resolution..."
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                  />
                </div>

                <button
                  className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground transition hover:opacity-90"
                  onClick={() => {
                    toast.success("Complaint updated successfully.");
                  }}
                >
                  Save Changes
                </button>
              </div>
            )}
            {/* Location Map */}

            <div className="rounded-2xl border bg-card p-6">
              <h3 className="mb-4 text-lg font-semibold">Complaint Location</h3>

              <div className="overflow-hidden rounded-xl border">
                <LocationMap
                  latitude={complaint.latitude}
                  longitude={complaint.longitude}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
