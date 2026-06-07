import React from "react";
import { render, screen } from "@testing-library/react";
import { HeroSection } from "@/components/hero-section";

jest.mock("next/link", () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

jest.mock("next/image", () => {
  return (props: Record<string, unknown>) => {
    const { fill, priority, ...rest } = props;
    return <img {...rest} />;
  };
});

jest.mock("lucide-react", () => ({
  ArrowRight: () => <svg data-testid="arrow-icon" />,
  Clock: () => <svg data-testid="clock-icon" />,
  Truck: () => <svg data-testid="truck-icon" />,
  Star: () => <svg data-testid="star-icon" />,
}));

describe("HeroSection", () => {
  beforeEach(() => {
    render(<HeroSection />);
  });

  test("renders main heading", () => {
    expect(screen.getByText(/Handmade Pizza/)).toBeInTheDocument();
    expect(screen.getByText(/Crafted with Love/)).toBeInTheDocument();
  });

  test("renders description text", () => {
    expect(
      screen.getByText(/Build your perfect pizza from scratch/)
    ).toBeInTheDocument();
  });

  test("renders Build Your Pizza CTA button", () => {
    expect(screen.getByText("Build Your Pizza")).toBeInTheDocument();
  });

  test("renders View Menu button", () => {
    expect(screen.getByText("View Menu")).toBeInTheDocument();
  });

  test("CTA links to correct routes", () => {
    const builderLink = screen.getByText("Build Your Pizza").closest("a");
    expect(builderLink).toHaveAttribute("href", "/builder");

    const menuLink = screen.getByText("View Menu").closest("a");
    expect(menuLink).toHaveAttribute("href", "/menu");
  });

  test("renders feature badges", () => {
    expect(screen.getByText("Fast Delivery")).toBeInTheDocument();
    expect(screen.getByText("30 min or free")).toBeInTheDocument();
    expect(screen.getByText("Free Delivery")).toBeInTheDocument();
    expect(screen.getByText("Orders over $25")).toBeInTheDocument();
  });

  test("renders rating badge", () => {
    expect(screen.getByText("#1 Rated Pizza in Town")).toBeInTheDocument();
  });

  test("renders pizza image", () => {
    const img = screen.getByAltText("Delicious Margherita Pizza");
    expect(img).toBeInTheDocument();
  });
});
