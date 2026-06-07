"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageLayout } from "@/components/page-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { IngredientOptionCard, IngredientToggleCard } from "@/components/ingredient-option-card";
import { formatPrice } from "@/lib/format";
import { resolveIngredientName } from "@/lib/order-helpers";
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
      setIsOrdering(false);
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
    setIsOrdering(false);

    // Redirect to dashboard after success
    setTimeout(() => {
      router.push("/dashboard");
    }, 2000);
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
                <IngredientOptionCard
                  key={base.id}
                  name={base.name}
                  description={base.description}
                  price={base.price}
                  selected={selectedBase === base.id}
                  onClick={() => setSelectedBase(base.id)}
                />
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
                <IngredientOptionCard
                  key={sauce.id}
                  name={sauce.name}
                  description={sauce.description}
                  price={sauce.price}
                  selected={selectedSauce === sauce.id}
                  onClick={() => setSelectedSauce(sauce.id)}
                />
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
                <IngredientOptionCard
                  key={cheese.id}
                  name={cheese.name}
                  description={cheese.description}
                  price={cheese.price}
                  selected={selectedCheese === cheese.id}
                  onClick={() => setSelectedCheese(cheese.id)}
                />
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
                <IngredientToggleCard
                  key={veggie.id}
                  name={veggie.name}
                  price={veggie.price}
                  selected={selectedVeggies.includes(veggie.id)}
                  onClick={() => toggleVeggie(veggie.id)}
                />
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
                <IngredientToggleCard
                  key={meat.id}
                  name={meat.name}
                  price={meat.price}
                  selected={selectedMeats.includes(meat.id)}
                  onClick={() => toggleMeat(meat.id)}
                />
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
                        {resolveIngredientName(pizzaBases, selectedBase)}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 bg-secondary rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Sauce</span>
                      <span className="font-medium">
                        {resolveIngredientName(sauces, selectedSauce)}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 bg-secondary rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Cheese</span>
                      <span className="font-medium">
                        {resolveIngredientName(cheeses, selectedCheese)}
                      </span>
                    </div>
                  </div>
                  {selectedVeggies.length > 0 && (
                    <div className="p-4 bg-secondary rounded-lg">
                      <span className="text-muted-foreground block mb-2">Veggies</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedVeggies.map((v) => (
                          <Badge key={v} variant="secondary">
                            {resolveIngredientName(veggies, v)}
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
                            {resolveIngredientName(meats, m)}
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
                      Place Order - {formatPrice(price)}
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
    <PageLayout>
      <div className="py-8">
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
                  {formatPrice(price)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
