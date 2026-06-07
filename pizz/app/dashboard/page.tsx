"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getCurrentUser,
  getOrders,
  pizzaBases,
  sauces,
  cheeses,
  veggies,
  meats,
  type PizzaOrder,
  type User,
} from "@/lib/store";
import { Package, Clock, ChefHat, Truck, Check, Plus, RefreshCw, AlertCircle } from "lucide-react";

const statusConfig = {
  "Order Received": {
    icon: Package,
    color: "bg-blue-100 text-blue-700",
    step: 1,
  },
  "In the Kitchen": {
    icon: ChefHat,
    color: "bg-orange-100 text-orange-700",
    step: 2,
  },
  "Out for Delivery": {
    icon: Truck,
    color: "bg-purple-100 text-purple-700",
    step: 3,
  },
  Delivered: {
    icon: Check,
    color: "bg-green-100 text-green-700",
    step: 4,
  },
};

function OrderCard({ order }: { order: PizzaOrder }) {
  const config = statusConfig[order.status];
  const StatusIcon = config.icon;

  const baseName = pizzaBases.find((b) => b.id === order.base)?.name || order.base;
  const sauceName = sauces.find((s) => s.id === order.sauce)?.name || order.sauce;
  const cheeseName = cheeses.find((c) => c.id === order.cheese)?.name || order.cheese;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${config.color}`}>
              <StatusIcon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-base">Order #{order.id.slice(-6)}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
          <Badge className={config.color}>{order.status}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Progress Tracker */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            {Object.entries(statusConfig).map(([status, { step }], index) => (
              <div key={status} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                    step <= config.step
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {step <= config.step ? <Check className="w-4 h-4" /> : step}
                </div>
                {index < 3 && (
                  <div
                    className={`w-8 sm:w-16 h-0.5 ${
                      step < config.step ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Received</span>
            <span>Kitchen</span>
            <span>Delivery</span>
            <span>Done</span>
          </div>
        </div>

        {/* Order Details */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Base</span>
            <span>{baseName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Sauce</span>
            <span>{sauceName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cheese</span>
            <span>{cheeseName}</span>
          </div>
          {order.veggies.length > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Veggies</span>
              <span>
                {order.veggies
                  .map((v) => veggies.find((veg) => veg.id === v)?.name || v)
                  .join(", ")}
              </span>
            </div>
          )}
          {order.meats.length > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Meats</span>
              <span>
                {order.meats
                  .map((m) => meats.find((mt) => mt.id === m)?.name || m)
                  .join(", ")}
              </span>
            </div>
          )}
          <div className="border-t pt-2 mt-2 flex justify-between font-medium">
            <span>Total</span>
            <span className="text-primary">${order.price.toFixed(2)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<PizzaOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    try {
      const currentUser = getCurrentUser();
      if (!currentUser) {
        router.push("/login");
        return;
      }
      setUser(currentUser);

      // Load user's orders
      const allOrders = getOrders();
      const userOrders = allOrders
        .filter((o) => o.userId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(userOrders);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      setLoadError("Failed to load your orders. Please try refreshing.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const refreshOrders = () => {
    if (!user) return;
    try {
      const allOrders = getOrders();
      const userOrders = allOrders
        .filter((o) => o.userId === user.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(userOrders);
      setLoadError("");
    } catch (err) {
      console.error("Failed to refresh orders:", err);
      setLoadError("Failed to refresh orders. Please try again.");
    }
  };

  // Auto-refresh orders every 10 seconds
  useEffect(() => {
    const interval = setInterval(refreshOrders, 10000);
    return () => clearInterval(interval);
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  const activeOrders = orders.filter((o) => o.status !== "Delivered");
  const pastOrders = orders.filter((o) => o.status === "Delivered");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">My Orders</h1>
              <p className="text-muted-foreground">
                Welcome back, {user?.name}! Track your pizza orders here.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={refreshOrders}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Link href="/builder">
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  New Order
                </Button>
              </Link>
            </div>
          </div>

          {loadError && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <p className="text-sm text-destructive">{loadError}</p>
            </div>
          )}

          {orders.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <div className="w-20 h-20 mx-auto mb-4 bg-secondary rounded-full flex items-center justify-center">
                  <Package className="w-10 h-10 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
                <p className="text-muted-foreground mb-6">
                  Start building your perfect pizza and track it here
                </p>
                <Link href="/builder">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Build Your First Pizza
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {/* Active Orders */}
              {activeOrders.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Active Orders ({activeOrders.length})
                  </h2>
                  <div className="space-y-4">
                    {activeOrders.map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))}
                  </div>
                </section>
              )}

              {/* Past Orders */}
              {pastOrders.length > 0 && (
                <section>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-600" />
                    Past Orders ({pastOrders.length})
                  </h2>
                  <div className="space-y-4">
                    {pastOrders.map((order) => (
                      <OrderCard key={order.id} order={order} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
