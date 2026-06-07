"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  getCurrentUser,
  getOrders,
  saveOrders,
  getInventory,
  saveInventory,
  getPizzaImages,
  savePizzaImages,
  pizzaBases,
  sauces,
  cheeses,
  veggies,
  meats,
  STOCK_THRESHOLD,
  type PizzaOrder,
  type User,
  type Inventory,
  type PizzaImage,
} from "@/lib/store";
import {
  Package,
  ChefHat,
  Truck,
  Check,
  AlertTriangle,
  RefreshCw,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  ImagePlus,
  Trash2,
  Upload,
  Pizza,
} from "lucide-react";

const orderStatuses: PizzaOrder["status"][] = [
  "Order Received",
  "In the Kitchen",
  "Out for Delivery",
  "Delivered",
];

const statusConfig = {
  "Order Received": { icon: Package, color: "bg-blue-100 text-blue-700" },
  "In the Kitchen": { icon: ChefHat, color: "bg-orange-100 text-orange-700" },
  "Out for Delivery": { icon: Truck, color: "bg-purple-100 text-purple-700" },
  Delivered: { icon: Check, color: "bg-green-100 text-green-700" },
};

function StatsCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <div className="p-3 bg-primary/10 rounded-lg">
            <Icon className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function OrderManagement({
  orders,
  onStatusChange,
}: {
  orders: PizzaOrder[];
  onStatusChange: (orderId: string, status: PizzaOrder["status"]) => void;
}) {
  const activeOrders = orders.filter((o) => o.status !== "Delivered");
  const completedOrders = orders.filter((o) => o.status === "Delivered");

  return (
    <div className="space-y-6">
      {/* Active Orders */}
      <div>
        <h3 className="text-lg font-semibold mb-4">
          Active Orders ({activeOrders.length})
        </h3>
        {activeOrders.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              No active orders
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {activeOrders.map((order) => {
              const config = statusConfig[order.status];
              const StatusIcon = config.icon;

              return (
                <Card key={order.id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${config.color}`}>
                          <StatusIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium">
                            Order #{order.id.slice(-6)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-semibold text-primary">
                          ${order.price.toFixed(2)}
                        </span>
                        <Select
                          value={order.status}
                          onValueChange={(value) =>
                            onStatusChange(order.id, value as PizzaOrder["status"])
                          }
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {orderStatuses.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="mt-3 text-sm text-muted-foreground">
                      <span>
                        {pizzaBases.find((b) => b.id === order.base)?.name} •{" "}
                        {sauces.find((s) => s.id === order.sauce)?.name} •{" "}
                        {cheeses.find((c) => c.id === order.cheese)?.name}
                      </span>
                      {order.veggies.length > 0 && (
                        <span>
                          {" "}
                          •{" "}
                          {order.veggies
                            .map((v) => veggies.find((veg) => veg.id === v)?.name)
                            .join(", ")}
                        </span>
                      )}
                      {order.meats.length > 0 && (
                        <span>
                          {" "}
                          •{" "}
                          {order.meats
                            .map((m) => meats.find((mt) => mt.id === m)?.name)
                            .join(", ")}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Orders */}
      <div>
        <h3 className="text-lg font-semibold mb-4">
          Completed Orders ({completedOrders.length})
        </h3>
        {completedOrders.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              No completed orders
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {completedOrders.slice(0, 5).map((order) => (
              <Card key={order.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">Order #{order.id.slice(-6)}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">${order.price.toFixed(2)}</span>
                    <Badge className="bg-green-100 text-green-700">Delivered</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InventoryManagement({
  inventory,
  onUpdateStock,
  lowStockItems,
}: {
  inventory: Inventory;
  onUpdateStock: (category: keyof Inventory, itemId: string, quantity: number) => void;
  lowStockItems: { category: string; item: string; stock: number }[];
}) {
  const categories = [
    { key: "pizzaBases" as const, label: "Pizza Bases", items: pizzaBases },
    { key: "sauces" as const, label: "Sauces", items: sauces },
    { key: "cheeses" as const, label: "Cheeses", items: cheeses },
    { key: "veggies" as const, label: "Veggies", items: veggies },
    { key: "meats" as const, label: "Meats", items: meats },
  ];

  return (
    <div className="space-y-6">
      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription className="text-orange-700">
              The following items are below the threshold of {STOCK_THRESHOLD} units
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {lowStockItems.map((item, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="border-orange-300 text-orange-800"
                >
                  {item.item}: {item.stock} left
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory Tables */}
      {categories.map((category) => (
        <Card key={category.key}>
          <CardHeader>
            <CardTitle>{category.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {category.items.map((item) => {
                const stock = inventory[category.key][item.id] || 0;
                const isLowStock = stock < STOCK_THRESHOLD;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      isLowStock ? "bg-orange-50" : "bg-secondary"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{item.name}</span>
                      {isLowStock && (
                        <Badge variant="outline" className="border-orange-300 text-orange-700 text-xs">
                          Low Stock
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onUpdateStock(category.key, item.id, Math.max(0, stock - 10))
                        }
                      >
                        -10
                      </Button>
                      <Input
                        type="number"
                        value={stock}
                        onChange={(e) =>
                          onUpdateStock(
                            category.key,
                            item.id,
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-20 text-center"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onUpdateStock(category.key, item.id, stock + 10)}
                      >
                        +10
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function PizzaImageManagement({
  pizzaImages,
  onAddImage,
  onDeleteImage,
}: {
  pizzaImages: PizzaImage[];
  onAddImage: (name: string, imageUrl: string) => void;
  onDeleteImage: (id: string) => void;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPizzaName, setNewPizzaName] = useState("");
  const [newPizzaImageUrl, setNewPizzaImageUrl] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setNewPizzaImageUrl(base64);
        setPreviewImage(base64);
      };
      reader.onerror = () => {
        console.error("Failed to read image file");
        alert("Failed to read the selected file. Please try another image.");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (url: string) => {
    setNewPizzaImageUrl(url);
    setPreviewImage(url);
  };

  const handleSubmit = () => {
    if (newPizzaName && newPizzaImageUrl) {
      onAddImage(newPizzaName, newPizzaImageUrl);
      setNewPizzaName("");
      setNewPizzaImageUrl("");
      setPreviewImage(null);
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Pizza Images</h3>
          <p className="text-sm text-muted-foreground">
            Manage pizza images displayed on the menu and website
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <ImagePlus className="w-4 h-4" />
              Add Pizza Image
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Pizza Image</DialogTitle>
              <DialogDescription>
                Upload a new pizza image to display on the menu
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Pizza Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Quattro Formaggi"
                  value={newPizzaName}
                  onChange={(e) => setNewPizzaName(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Upload Image</Label>
                <div 
                  className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">Or Enter Image URL</Label>
                <Input
                  id="url"
                  placeholder="https://example.com/pizza.jpg"
                  value={newPizzaImageUrl.startsWith("data:") ? "" : newPizzaImageUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                />
              </div>

              {/* Preview */}
              {previewImage && (
                <div className="space-y-2">
                  <Label>Preview</Label>
                  <div className="relative aspect-square w-32 mx-auto rounded-lg overflow-hidden border">
                    <Image
                      src={previewImage}
                      alt="Preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={!newPizzaName || !newPizzaImageUrl}>
                Add Pizza
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {pizzaImages.map((pizza) => (
          <Card key={pizza.id} className="overflow-hidden group">
            <div className="relative aspect-square">
              <Image
                src={pizza.image}
                alt={pizza.name}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => onDeleteImage(pizza.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <CardContent className="p-3">
              <p className="font-medium text-sm truncate">{pizza.name}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {pizzaImages.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Pizza className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No pizza images yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Click &quot;Add Pizza Image&quot; to get started
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<PizzaOrder[]>([]);
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [pizzaImages, setPizzaImages] = useState<PizzaImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [adminError, setAdminError] = useState("");
  const [lowStockItems, setLowStockItems] = useState<
    { category: string; item: string; stock: number }[]
  >([]);

  useEffect(() => {
    try {
      const currentUser = getCurrentUser();
      if (!currentUser || currentUser.role !== "admin") {
        router.push("/login");
        return;
      }
      setUser(currentUser);

      // Load data
      const allOrders = getOrders().sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setOrders(allOrders);

      const currentInventory = getInventory();
      setInventory(currentInventory);

      const images = getPizzaImages();
      setPizzaImages(images);

      // Check low stock
      checkLowStock(currentInventory);
    } catch (err) {
      console.error("Failed to load admin data:", err);
      setAdminError("Failed to load dashboard data. Please try refreshing.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const checkLowStock = (inv: Inventory) => {
    const lowItems: { category: string; item: string; stock: number }[] = [];

    const categories = [
      { key: "pizzaBases" as const, items: pizzaBases },
      { key: "sauces" as const, items: sauces },
      { key: "cheeses" as const, items: cheeses },
      { key: "veggies" as const, items: veggies },
      { key: "meats" as const, items: meats },
    ];

    categories.forEach((category) => {
      category.items.forEach((item) => {
        const stock = inv[category.key][item.id] || 0;
        if (stock < STOCK_THRESHOLD) {
          lowItems.push({ category: category.key, item: item.name, stock });
        }
      });
    });

    setLowStockItems(lowItems);
  };

  const handleStatusChange = (orderId: string, status: PizzaOrder["status"]) => {
    try {
      const updatedOrders = orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      );
      setOrders(updatedOrders);
      saveOrders(updatedOrders);
    } catch (err) {
      console.error("Failed to update order status:", err);
      setAdminError("Failed to update order status. Please try again.");
    }
  };

  const handleUpdateStock = (
    category: keyof Inventory,
    itemId: string,
    quantity: number
  ) => {
    if (!inventory) return;

    try {
      const updatedInventory = {
        ...inventory,
        [category]: {
          ...inventory[category],
          [itemId]: quantity,
        },
      };

      setInventory(updatedInventory);
      saveInventory(updatedInventory);
      checkLowStock(updatedInventory);
    } catch (err) {
      console.error("Failed to update stock:", err);
      setAdminError("Failed to update inventory. Please try again.");
    }
  };

  const handleAddPizzaImage = (name: string, imageUrl: string) => {
    try {
      const newImage: PizzaImage = {
        id: `pizza-${Date.now()}`,
        name,
        image: imageUrl,
      };
      const updatedImages = [...pizzaImages, newImage];
      setPizzaImages(updatedImages);
      savePizzaImages(updatedImages);
    } catch (err) {
      console.error("Failed to add pizza image:", err);
      setAdminError("Failed to add pizza image. Please try again.");
    }
  };

  const handleDeletePizzaImage = (id: string) => {
    try {
      const updatedImages = pizzaImages.filter((p) => p.id !== id);
      setPizzaImages(updatedImages);
      savePizzaImages(updatedImages);
    } catch (err) {
      console.error("Failed to delete pizza image:", err);
      setAdminError("Failed to delete pizza image. Please try again.");
    }
  };

  const refreshData = () => {
    try {
      const allOrders = getOrders().sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setOrders(allOrders);

      const currentInventory = getInventory();
      setInventory(currentInventory);
      checkLowStock(currentInventory);

      const images = getPizzaImages();
      setPizzaImages(images);
      setAdminError("");
    } catch (err) {
      console.error("Failed to refresh admin data:", err);
      setAdminError("Failed to refresh data. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.price, 0);
  const activeOrders = orders.filter((o) => o.status !== "Delivered").length;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Manage orders, inventory, and pizza images
              </p>
            </div>
            <Button variant="outline" onClick={refreshData}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>

          {adminError && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
              <p className="text-sm text-destructive">{adminError}</p>
            </div>
          )}

          {/* Stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatsCard
              title="Total Revenue"
              value={`$${totalRevenue.toFixed(2)}`}
              icon={DollarSign}
            />
            <StatsCard
              title="Total Orders"
              value={orders.length}
              icon={ShoppingBag}
            />
            <StatsCard
              title="Active Orders"
              value={activeOrders}
              icon={Package}
              description="Orders in progress"
            />
            <StatsCard
              title="Pizza Images"
              value={pizzaImages.length}
              icon={Pizza}
              description="In gallery"
            />
          </div>

          {/* Tabs */}
          <Tabs defaultValue="orders" className="space-y-6">
            <TabsList className="grid w-full max-w-lg grid-cols-3">
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="inventory">Inventory</TabsTrigger>
              <TabsTrigger value="images">Pizza Images</TabsTrigger>
            </TabsList>

            <TabsContent value="orders">
              <OrderManagement
                orders={orders}
                onStatusChange={handleStatusChange}
              />
            </TabsContent>

            <TabsContent value="inventory">
              {inventory && (
                <InventoryManagement
                  inventory={inventory}
                  onUpdateStock={handleUpdateStock}
                  lowStockItems={lowStockItems}
                />
              )}
            </TabsContent>

            <TabsContent value="images">
              <PizzaImageManagement
                pizzaImages={pizzaImages}
                onAddImage={handleAddPizzaImage}
                onDeleteImage={handleDeletePizzaImage}
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}
