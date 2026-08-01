import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const departments = [
  { id: "roads", name: "Roads & Infrastructure" },
  { id: "water", name: "Water & Sanitation" },
  { id: "electricity", name: "Electricity & Streetlights" },
  { id: "parks", name: "Parks & Recreation" },
  { id: "public-safety", name: "Public Safety" },
];

const submitSchema = z.object({
  title: z.string().min(5).max(200),
  description: z.string().min(20).max(2000),
  location: z.string().max(200).optional(),
  category: z.string(),
  priority: z.enum(["low", "medium", "high"]),
});

export default function SubmitPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const parsed = submitSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description"),
      location: formData.get("location"),
      category: formData.get("category"),
      priority: formData.get("priority"),
    });

    if (!parsed.success) {
      toast.error("Please fill in all required fields correctly.");
      return;
    }

    // Simulate submission delay for hackathon demo
    try {
      // TODO: Replace with your backend API
      /*
  await axios.post(
    "http://localhost:5000/api/complaints",
    parsed.data
  );
  */

      toast.success("Complaint submitted successfully.");
      navigate("/dashboard");
    } catch (error) {
      toast.error("Failed to submit complaint.");
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded bg-primary font-bold text-primary-foreground">
              C
            </div>
            <span className="text-lg font-semibold tracking-tight">
              CivicPulse
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="text-sm font-medium text-foreground hover:text-primary"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 py-12">
        <div className="mx-auto max-w-2xl space-y-8">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight">
              Submit a complaint
            </h1>
            <p className="text-muted-foreground">
              Tell us what's wrong and we'll route it to the right department.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g. Pothole on Main Street"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                rows={5}
                placeholder="Describe the issue in detail. Include any relevant information that will help us resolve it."
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                name="location"
                placeholder="Street address, landmark, or area"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">Department</Label>
                <Select name="category" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select name="priority" defaultValue="medium" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Submitting..." : "Submit Complaint"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
