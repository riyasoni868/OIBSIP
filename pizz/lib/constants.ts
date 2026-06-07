import { Package, ChefHat, Truck, Check } from "lucide-react";
import type { PizzaOrder } from "./store";

export const ORDER_STATUSES: PizzaOrder["status"][] = [
  "Order Received",
  "In the Kitchen",
  "Out for Delivery",
  "Delivered",
];

export const ORDER_STATUS_CONFIG: Record<
  PizzaOrder["status"],
  {
    icon: typeof Package;
    color: string;
    step: number;
  }
> = {
  "Order Received": { icon: Package, color: "bg-blue-100 text-blue-700", step: 1 },
  "In the Kitchen": { icon: ChefHat, color: "bg-orange-100 text-orange-700", step: 2 },
  "Out for Delivery": { icon: Truck, color: "bg-purple-100 text-purple-700", step: 3 },
  Delivered: { icon: Check, color: "bg-green-100 text-green-700", step: 4 },
};
