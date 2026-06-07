import React from "react";
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

jest.mock("@/components/navbar", () => ({
  Navbar: () => <nav data-testid="navbar">Navbar</nav>,
}));

jest.mock("@/components/hero-section", () => ({
  HeroSection: () => <section data-testid="hero">Hero</section>,
}));

jest.mock("@/components/features-section", () => ({
  FeaturesSection: () => <section data-testid="features">Features</section>,
}));

jest.mock("@/components/footer", () => ({
  Footer: () => <footer data-testid="footer">Footer</footer>,
}));

describe("HomePage", () => {
  test("renders all major sections", () => {
    render(<HomePage />);
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
    expect(screen.getByTestId("hero")).toBeInTheDocument();
    expect(screen.getByTestId("features")).toBeInTheDocument();
    expect(screen.getByTestId("footer")).toBeInTheDocument();
  });
});
