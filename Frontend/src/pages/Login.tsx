import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { apiRequest } from "@/services/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Enter your email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      toast.success("Login Successful");

      if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "officer") {
        navigate("/officer");
      } else {
        navigate("/citizen");
      }
    } catch (error: any) {
      toast.error(error.message || "Invalid email or password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      {/* Left Section */}
      <aside className="hidden lg:flex flex-col items-center justify-center border-r border-border bg-secondary px-12">
        <div className="max-w-md space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-primary text-2xl font-bold text-primary-foreground">
            C
          </div>

          <h1 className="text-4xl font-bold tracking-tight">
            CivicBloom
          </h1>

          <p className="text-lg text-muted-foreground">
            AI-powered civic complaint management platform for smarter,
            faster and transparent issue resolution.
          </p>
        </div>
      </aside>

      {/* Right Section */}
      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <Link
              to="/"
              className="text-sm text-muted-foreground hover:text-primary lg:hidden"
            >
              ← Back to Home
            </Link>

            <h1 className="text-3xl font-bold tracking-tight">
              Welcome Back
            </h1>

            <p className="text-muted-foreground">
              Sign in to your CivicBloom account.
            </p>
          </div>

          <form
            autoComplete="off"
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>

              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>

              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing In..." : "Login"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-medium text-primary hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}