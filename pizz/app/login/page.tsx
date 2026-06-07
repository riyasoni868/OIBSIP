"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PageLayout } from "@/components/page-layout";
import { AuthFormLayout } from "@/components/auth-form-layout";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getUsers, setCurrentUser } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);

    if (user) {
      setCurrentUser(user);
      if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } else {
      setError("Invalid email or password");
    }

    setLoading(false);
  };

  return (
    <PageLayout>
      <div className="flex-1 flex items-center justify-center py-12 px-4">
        <AuthFormLayout
          title="Welcome Back"
          description="Sign in to your account to continue ordering"
        >
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <SubmitButton loading={loading} loadingText="Signing in...">
              Sign In
            </SubmitButton>
          </form>

          <div className="mt-6 text-center text-sm">
            <p className="text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-primary hover:underline">
                Register here
              </Link>
            </p>
          </div>

          <div className="mt-6 p-4 bg-secondary rounded-lg">
            <p className="text-xs text-muted-foreground text-center mb-2">
              Demo Credentials
            </p>
            <div className="text-xs text-center space-y-1">
              <p>
                <span className="font-medium">Admin:</span> admin@pizza.com / admin123
              </p>
              <p className="text-muted-foreground">
                Or register a new account
              </p>
            </div>
          </div>
        </AuthFormLayout>
      </div>
    </PageLayout>
  );
}
