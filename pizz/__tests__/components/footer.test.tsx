import React from "react";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/footer";

jest.mock("next/link", () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

jest.mock("lucide-react", () => ({
  Pizza: () => <svg data-testid="pizza-icon" />,
  Facebook: () => <svg data-testid="facebook-icon" />,
  Instagram: () => <svg data-testid="instagram-icon" />,
  Twitter: () => <svg data-testid="twitter-icon" />,
}));

describe("Footer", () => {
  beforeEach(() => {
    render(<Footer />);
  });

  test("renders brand name", () => {
    expect(screen.getByText("PizzaHub")).toBeInTheDocument();
  });

  test("renders tagline text", () => {
    expect(
      screen.getByText(/Handcrafted pizzas made with love/)
    ).toBeInTheDocument();
  });

  test("renders Quick Links section", () => {
    expect(screen.getByText("Quick Links")).toBeInTheDocument();
    expect(screen.getByText("Menu")).toBeInTheDocument();
    expect(screen.getByText("Build Pizza")).toBeInTheDocument();
    expect(screen.getByText("My Orders")).toBeInTheDocument();
  });

  test("renders Support section", () => {
    expect(screen.getByText("Support")).toBeInTheDocument();
    expect(screen.getByText("Contact Us")).toBeInTheDocument();
    expect(screen.getByText("FAQ")).toBeInTheDocument();
    expect(screen.getByText("Delivery Info")).toBeInTheDocument();
  });

  test("renders Contact info", () => {
    expect(screen.getByText("Contact")).toBeInTheDocument();
    expect(screen.getByText("123 Pizza Street")).toBeInTheDocument();
    expect(screen.getByText("+1 (555) 123-4567")).toBeInTheDocument();
    expect(screen.getByText("hello@pizzahub.com")).toBeInTheDocument();
  });

  test("renders copyright with current year", () => {
    const year = new Date().getFullYear();
    expect(
      screen.getByText(new RegExp(`${year} PizzaHub`))
    ).toBeInTheDocument();
  });

  test("quick links navigate to correct routes", () => {
    const menuLink = screen.getByText("Menu").closest("a");
    expect(menuLink).toHaveAttribute("href", "/menu");

    const builderLink = screen.getByText("Build Pizza").closest("a");
    expect(builderLink).toHaveAttribute("href", "/builder");

    const ordersLink = screen.getByText("My Orders").closest("a");
    expect(ordersLink).toHaveAttribute("href", "/dashboard");
  });

  test("renders social media icons", () => {
    expect(screen.getByTestId("facebook-icon")).toBeInTheDocument();
    expect(screen.getByTestId("instagram-icon")).toBeInTheDocument();
    expect(screen.getByTestId("twitter-icon")).toBeInTheDocument();
  });
});
