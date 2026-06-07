"use client";

import { Check } from "lucide-react";

interface IngredientOptionCardProps {
  name: string;
  description?: string;
  price: number;
  selected: boolean;
  onClick: () => void;
}

export function IngredientOptionCard({
  name,
  description,
  price,
  selected,
  onClick,
}: IngredientOptionCardProps) {
  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-xl border-2 text-left transition-all ${
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium">{name}</span>
        {selected && <Check className="w-5 h-5 text-primary" />}
      </div>
      {description && (
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      )}
      <p className="text-sm font-medium text-primary mt-2">
        {price === 0 ? "Included" : `+$${price.toFixed(2)}`}
      </p>
    </button>
  );
}

interface IngredientToggleCardProps {
  name: string;
  price: number;
  selected: boolean;
  onClick: () => void;
}

export function IngredientToggleCard({
  name,
  price,
  selected,
  onClick,
}: IngredientToggleCardProps) {
  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-xl border-2 text-left transition-all ${
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium text-sm">{name}</span>
        {selected && <Check className="w-4 h-4 text-primary" />}
      </div>
      <p className="text-xs font-medium text-primary mt-1">
        +${price.toFixed(2)}
      </p>
    </button>
  );
}
