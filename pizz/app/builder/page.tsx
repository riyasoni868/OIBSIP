"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  pizzaBases,
  sauces,
  cheeses,
  veggies,
  meats,
  calculatePizzaPrice,
  getCurrentUser,
  getOrders,
  saveOrders,
  updateInventoryAfterOrder,
  type PizzaOrder,
} from "@/lib/store";
import { Check, ChevronRight, ChevronLeft, ShoppingCart, AlertCircle } from "lucide-react";

type Step = "base" | "sauce" | "cheese" | "veggies" | "meats" | "review";

const steps: { id: Step; label: string }[] = [
  { id: "base", label: "Base" },
  { id: "sauce", label: "Sauce" },
  { id: "cheese", label: "Cheese" },
  { id: "veggies", label: "Veggies" },
  { id: "meats", label: "Meats" },
  { id: "review", label: "Review" },
];

export default function PizzaBuilderPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>("base");
  const [selectedBase, setSelectedBase] = useState("thin");
  const [selectedSauce, setSelectedSauce] = useState("tomato");
  const [selectedCheese, setSelectedCheese] = useState("mozzarella");
  const [selectedVeggies, setSelectedVeggies] = useState<string[]>([]);
  const [selectedMeats, setSelectedMeats] = useState<string[]>([]);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(false);

  const price = calculatePizzaPrice(
    selectedBase,
    selectedSauce,
    selectedCheese,
    selectedVeggies,
    selectedMeats
  );

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  const goToNextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < steps.length) {
      setCurrentStep(steps[nextIndex].id);
    }
  };

  const goToPrevStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(steps[prevIndex].id);
    }
  };

  const toggleVeggie = (id: string) => {
    setSelectedVeggies((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  const toggleMeat = (id: string) => {
    setSelectedMeats((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handlePlaceOrder = async () => {
    const user = getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }

    setIsOrdering(true);
    setOrderError("");

    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Update inventory
      const result = updateInventoryAfterOrder(
        selectedBase,
        selectedSauce,
        selectedCheese,
        selectedVeggies,
        selectedMeats
      );

      if (!result.success) {
        setOrderError(`Out of stock: ${result.lowStockItems.join(", ")}`);
        return;
      }

      // Create order
      const order: PizzaOrder = {
        id: `order-${Date.now()}`,
        userId: user.id,
        base: selectedBase,
        sauce: selectedSauce,
        cheese: selectedCheese,
        veggies: selectedVeggies,
        meats: selectedMeats,
        price,
        status: "Order Received",
        createdAt: new Date().toISOString(),
      };

      const orders = getOrders();
      orders.push(order);
      saveOrders(orders);

      setOrderSuccess(true);

      // Redirect to dashboard after success
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (err) {
      console.error("Order placement failed:", err);
      setOrderError("Failed to place order. Please try again.");
    } finally {
      setIsOrdering(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case "base":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Choose Your Pizza Base</h2>
            <p className="text-muted-foreground">Select the foundation for your perfect pizza</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {pizzaBases.map((base) => (
                <button
                  key={base.id}
                  onClick={() => setSelectedBase(base.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    selectedBase === base.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{base.name}</span>
                    {selectedBase === base.id && (
                      <Check className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {base.description}
                  </p>
                  <p className="text-sm font-medium text-primary mt-2">
                    {base.price === 0 ? "Included" : `+$${base.price.toFixed(2)}`}
                  </p>
                </button>
              ))}
            </div>
          </div>
        );

      case "sauce":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Choose Your Sauce</h2>
            <p className="text-muted-foreground">Pick the perfect sauce to complement your toppings</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {sauces.map((sauce) => (
                <button
                  key={sauce.id}
                  onClick={() => setSelectedSauce(sauce.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    selectedSauce === sauce.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{sauce.name}</span>
                    {selectedSauce === sauce.id && (
                      <Check className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {sauce.description}
                  </p>
                  <p className="text-sm font-medium text-primary mt-2">
                    {sauce.price === 0 ? "Included" : `+$${sauce.price.toFixed(2)}`}
                  </p>
                </button>
              ))}
            </div>
          </div>
        );

      case "cheese":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Choose Your Cheese</h2>
            <p className="text-muted-foreground">Select from our premium cheese options</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {cheeses.map((cheese) => (
                <button
                  key={cheese.id}
                  onClick={() => setSelectedCheese(cheese.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    selectedCheese === cheese.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{cheese.name}</span>
                    {selectedCheese === cheese.id && (
                      <Check className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {cheese.description}
                  </p>
                  <p className="text-sm font-medium text-primary mt-2">
                    {cheese.price === 0 ? "Included" : `+$${cheese.price.toFixed(2)}`}
                  </p>
                </button>
              ))}
            </div>
          </div>
        );

      case "veggies":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Add Veggies</h2>
            <p className="text-muted-foreground">Select multiple veggies to customize your pizza</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {veggies.map((veggie) => (
                <button
                  key={veggie.id}
                  onClick={() => toggleVeggie(veggie.id)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    selectedVeggies.includes(veggie.id)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{veggie.name}</span>
                    {selectedVeggies.includes(veggie.id) && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </div>
                  <p className="text-xs font-medium text-primary mt-1">
                    +${veggie.price.toFixed(2)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        );

      case "meats":
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Add Meats</h2>
            <p className="text-muted-foreground">Select premium meats for extra flavor</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {meats.map((meat) => (
                <button
                  key={meat.id}
                  onClick={() => toggleMeat(meat.id)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    selectedMeats.includes(meat.id)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{meat.name}</span>
                    {selectedMeats.includes(meat.id) && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </div>
                  <p className="text-xs font-medium text-primary mt-1">
                    +${meat.price.toFixed(2)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        );

      case "review":
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Review Your Order</h2>
            <p className="text-muted-foreground">Make sure everything looks perfect</p>

            {orderSuccess ? (
              <div className="p-6 bg-green-50 border border-green-200 rounded-xl text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-green-800">Order Placed Successfully!</h3>
                <p className="text-green-600 mt-2">Redirecting to your dashboard...</p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  <div className="p-4 bg-secondary rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Base</span>
                      <span className="font-medium">
                        {pizzaBases.find((b) => b.id === selectedBase)?.name}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 bg-secondary rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Sauce</span>
                      <span className="font-medium">
                        {sauces.find((s) => s.id === selectedSauce)?.name}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 bg-secondary rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Cheese</span>
                      <span className="font-medium">
                        {cheeses.find((c) => c.id === selectedCheese)?.name}
                      </span>
                    </div>
                  </div>
                  {selectedVeggies.length > 0 && (
                    <div className="p-4 bg-secondary rounded-lg">
                      <span className="text-muted-foreground block mb-2">Veggies</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedVeggies.map((v) => (
                          <Badge key={v} variant="secondary">
                            {veggies.find((veg) => veg.id === v)?.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedMeats.length > 0 && (
                    <div className="p-4 bg-secondary rounded-lg">
                      <span className="text-muted-foreground block mb-2">Meats</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedMeats.map((m) => (
                          <Badge key={m} variant="secondary">
                            {meats.find((mt) => mt.id === m)?.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {orderError && (
                  <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive" />
                    <p className="text-sm text-destructive">{orderError}</p>
                  </div>
                )}

                <Button
                  onClick={handlePlaceOrder}
                  disabled={isOrdering}
                  className="w-full"
                  size="lg"
                >
                  {isOrdering ? (
                    "Processing Payment..."
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Place Order - ${price.toFixed(2)}
                    </>
                  )}
                </Button>
              </>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => setCurrentStep(step.id)}
                    className={`flex items-center gap-2 ${
                      index <= currentStepIndex
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        index < currentStepIndex
                          ? "bg-primary text-primary-foreground"
                          : index === currentStepIndex
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {index < currentStepIndex ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span className="hidden sm:inline text-sm font-medium">
                      {step.label}
                    </span>
                  </button>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-8 sm:w-16 h-0.5 mx-2 ${
                        index < currentStepIndex ? "bg-primary" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <Card>
            <CardContent className="p-6">{renderStepContent()}</CardContent>
          </Card>

          {/* Navigation */}
          {currentStep !== "review" && (
            <div className="flex justify-between mt-6">
              <Button
                variant="outline"
                onClick={goToPrevStep}
                disabled={currentStepIndex === 0}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              <Button onClick={goToNextStep}>
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {currentStep === "review" && !orderSuccess && (
            <div className="mt-6">
              <Button variant="outline" onClick={goToPrevStep} className="w-full">
                <ChevronLeft className="w-4 h-4 mr-2" />
                Go Back to Edit
              </Button>
            </div>
          )}

          {/* Price Summary */}
          <Card className="mt-6">
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Current Total</span>
                <span className="text-2xl font-bold text-primary">
                  ${price.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
