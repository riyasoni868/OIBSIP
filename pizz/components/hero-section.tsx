"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, Truck, Star } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-background via-secondary/30 to-background">
      {/* Background Pizza Pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "url('/images/pizza-bg-pattern.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      
      {/* Background Blurs */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full">
              <Star className="w-4 h-4 text-primary fill-primary" />
              <span className="text-sm font-medium text-primary">
                #1 Rated Pizza in Town
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-balance">
              Handmade Pizza,
              <br />
              <span className="text-primary">Crafted with Love</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Build your perfect pizza from scratch. Choose your base, sauce,
              cheese, and toppings. Fresh ingredients, delivered hot to your
              door.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/builder">
                <Button size="lg" className="gap-2 w-full sm:w-auto">
                  Build Your Pizza
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/menu">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  View Menu
                </Button>
              </Link>
            </div>

            {/* Features */}
            <div className="flex flex-wrap gap-6 pt-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Fast Delivery</p>
                  <p className="text-xs text-muted-foreground">30 min or free</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Free Delivery</p>
                  <p className="text-xs text-muted-foreground">Orders over $25</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content - Pizza Image */}
          <div className="relative">
            <div className="relative w-full aspect-square max-w-lg mx-auto">
              {/* Decorative ring */}
              <div className="absolute inset-0 rounded-full border-4 border-dashed border-primary/20 animate-spin" style={{ animationDuration: "30s" }} />
              
              {/* Main Pizza Image */}
              <div className="absolute inset-4 rounded-full shadow-2xl overflow-hidden">
                <Image
                  src="/images/pizza-margherita.png"
                  alt="Delicious Margherita Pizza"
                  fill
                  className="object-cover"
                  priority
                />
              </div>

              {/* Floating badges */}
              <div className="absolute top-4 right-4 bg-card px-4 py-2 rounded-full shadow-lg">
                <span className="text-sm font-bold text-primary">$10</span>
                <span className="text-xs text-muted-foreground ml-1">starting</span>
              </div>
              <div className="absolute bottom-4 left-4 bg-card px-4 py-2 rounded-full shadow-lg flex items-center gap-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span className="text-sm font-bold">4.9</span>
                <span className="text-xs text-muted-foreground">(2k+ reviews)</span>
              </div>
              
              {/* Floating mini pizzas */}
              <div className="absolute -top-4 -left-4 w-20 h-20 rounded-full overflow-hidden shadow-lg border-4 border-background">
                <Image
                  src="/images/pizza-pepperoni.png"
                  alt="Pepperoni Pizza"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full overflow-hidden shadow-lg border-4 border-background">
                <Image
                  src="/images/pizza-veggie.png"
                  alt="Veggie Pizza"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
