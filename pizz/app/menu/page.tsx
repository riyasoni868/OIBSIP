"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { pizzaBases, sauces, cheeses, veggies, meats, BASE_PIZZA_PRICE, getPizzaImages, type PizzaImage } from "@/lib/store";
import { ArrowRight, Star } from "lucide-react";

const popularPizzas = [
  {
    name: "Margherita Classic",
    description: "Fresh mozzarella, tomato sauce, and basil on thin crust",
    price: 12,
    tags: ["Vegetarian", "Classic"],
    imageKey: "margherita",
  },
  {
    name: "Pepperoni Supreme",
    description: "Loaded with pepperoni, mozzarella, and tomato sauce",
    price: 15,
    tags: ["Popular", "Meat Lovers"],
    imageKey: "pepperoni",
  },
  {
    name: "BBQ Chicken",
    description: "Grilled chicken, BBQ sauce, onions, and cheddar",
    price: 17,
    tags: ["Bestseller"],
    imageKey: "bbq-chicken",
  },
  {
    name: "Veggie Delight",
    description: "Mushrooms, peppers, olives, tomatoes, and spinach",
    price: 14,
    tags: ["Vegetarian", "Healthy"],
    imageKey: "veggie",
  },
  {
    name: "Meat Feast",
    description: "Pepperoni, sausage, bacon, and ham on thick crust",
    price: 19,
    tags: ["Meat Lovers"],
    imageKey: "meat-lovers",
  },
  {
    name: "Hawaiian",
    description: "Ham, pineapple, and mozzarella cheese",
    price: 16,
    tags: ["Sweet & Savory"],
    imageKey: "hawaiian",
  },
];

export default function MenuPage() {
  const [pizzaImages, setPizzaImages] = useState<PizzaImage[]>([]);

  useEffect(() => {
    setPizzaImages(getPizzaImages());
  }, []);

  const getImageForPizza = (imageKey: string) => {
    const found = pizzaImages.find(p => p.id === imageKey);
    return found?.image || "/images/pizza-margherita.png";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Background Pattern */}
      <div 
        className="fixed inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "url('/images/pizza-bg-pattern.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      
      <Navbar />
      <main className="flex-1 py-12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">Our Menu</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore our delicious selection or build your own custom pizza
            </p>
          </div>

          {/* Popular Pizzas */}
          <section className="mb-16">
            <h2 className="text-2xl font-bold mb-6">Popular Pizzas</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularPizzas.map((pizza, index) => (
                <Card key={index} className="overflow-hidden group hover:shadow-xl transition-all duration-300 bg-card/80 backdrop-blur-sm">
                  <div className="aspect-video relative overflow-hidden">
                    <Image
                      src={getImageForPizza(pizza.imageKey)}
                      alt={pizza.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-card/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      <span className="text-xs font-medium">4.{8 + (index % 2)}</span>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex gap-2 mb-2">
                      {pizza.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <h3 className="font-semibold text-lg">{pizza.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {pizza.description}
                    </p>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-xl font-bold text-primary">
                        ${pizza.price.toFixed(2)}
                      </span>
                      <Link href="/builder">
                        <Button size="sm">Order Now</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Pizza Gallery */}
          <section className="mb-16">
            <h2 className="text-2xl font-bold mb-6">Pizza Gallery</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {pizzaImages.map((pizza) => (
                <div 
                  key={pizza.id} 
                  className="aspect-square relative rounded-xl overflow-hidden group cursor-pointer shadow-md hover:shadow-xl transition-all"
                >
                  <Image
                    src={pizza.image}
                    alt={pizza.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-2 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-sm font-medium">{pizza.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Build Your Own CTA */}
          <section className="mb-16">
            <Card className="bg-primary text-primary-foreground overflow-hidden relative">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20">
                <Image
                  src="/images/pizza-pepperoni.png"
                  alt=""
                  fill
                  className="object-cover"
                />
              </div>
              <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Build Your Own Pizza</h2>
                  <p className="text-primary-foreground/80">
                    Customize every ingredient. Starting at ${BASE_PIZZA_PRICE}.
                  </p>
                </div>
                <Link href="/builder">
                  <Button variant="secondary" size="lg" className="gap-2">
                    Start Building
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </section>

          {/* Ingredients Preview */}
          <section>
            <h2 className="text-2xl font-bold mb-6">Our Fresh Ingredients</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Pizza Bases</CardTitle>
                  <CardDescription>{pizzaBases.length} options</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {pizzaBases.map((base) => (
                      <li key={base.id} className="text-sm text-muted-foreground">
                        {base.name}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Sauces</CardTitle>
                  <CardDescription>{sauces.length} options</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {sauces.map((sauce) => (
                      <li key={sauce.id} className="text-sm text-muted-foreground">
                        {sauce.name}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Veggies</CardTitle>
                  <CardDescription>{veggies.length} options</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {veggies.slice(0, 5).map((veggie) => (
                      <li key={veggie.id} className="text-sm text-muted-foreground">
                        {veggie.name}
                      </li>
                    ))}
                    {veggies.length > 5 && (
                      <li className="text-sm text-primary">+{veggies.length - 5} more</li>
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Premium Meats</CardTitle>
                  <CardDescription>{meats.length} options</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {meats.map((meat) => (
                      <li key={meat.id} className="text-sm text-muted-foreground">
                        {meat.name}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
