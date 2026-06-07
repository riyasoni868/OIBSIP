import React from "react";
import { render, screen } from "@testing-library/react";
import { FeaturesSection } from "@/components/features-section";

jest.mock("lucide-react", () => ({
  Layers: () => <svg data-testid="layers-icon" />,
  Palette: () => <svg data-testid="palette-icon" />,
  Flame: () => <svg data-testid="flame-icon" />,
  Truck: () => <svg data-testid="truck-icon" />,
}));

describe("FeaturesSection", () => {
  beforeEach(() => {
    render(<FeaturesSection />);
  });

  test("renders section heading", () => {
    expect(screen.getByText("How It Works")).toBeInTheDocument();
  });

  test("renders section subheading", () => {
    expect(
      screen.getByText(/Building your perfect pizza is easy/)
    ).toBeInTheDocument();
  });

  test("renders all four feature cards", () => {
    expect(screen.getByText("Choose Your Base")).toBeInTheDocument();
    expect(screen.getByText("Pick Your Sauce")).toBeInTheDocument();
    expect(screen.getByText("Add Toppings")).toBeInTheDocument();
    expect(screen.getByText("Fast Delivery")).toBeInTheDocument();
  });

  test("renders feature descriptions", () => {
    expect(screen.getByText(/5 different crust options/)).toBeInTheDocument();
    expect(screen.getByText(/classic tomato to creamy alfredo/)).toBeInTheDocument();
    expect(screen.getByText(/Fresh veggies, premium meats/)).toBeInTheDocument();
    expect(screen.getByText(/Hot pizza at your door/)).toBeInTheDocument();
  });

  test("renders all feature icons", () => {
    expect(screen.getByTestId("layers-icon")).toBeInTheDocument();
    expect(screen.getByTestId("palette-icon")).toBeInTheDocument();
    expect(screen.getByTestId("flame-icon")).toBeInTheDocument();
    expect(screen.getByTestId("truck-icon")).toBeInTheDocument();
  });
});
