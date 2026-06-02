import { Layers, Palette, Flame, Truck } from "lucide-react";

const features = [
  {
    icon: Layers,
    title: "Choose Your Base",
    description: "5 different crust options from thin to stuffed, including gluten-free.",
  },
  {
    icon: Palette,
    title: "Pick Your Sauce",
    description: "From classic tomato to creamy alfredo, find your perfect match.",
  },
  {
    icon: Flame,
    title: "Add Toppings",
    description: "Fresh veggies, premium meats, and artisan cheeses to customize.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Hot pizza at your door in 30 minutes or less, guaranteed.",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20 bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Building your perfect pizza is easy. Just follow these simple steps.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="text-center group">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                <feature.icon className="w-8 h-8 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
