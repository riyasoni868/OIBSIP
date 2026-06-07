import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Navbar } from "@/components/navbar";
import * as store from "@/lib/store";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/",
}));

jest.mock("next/link", () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

jest.mock("lucide-react", () => ({
  Pizza: () => <svg data-testid="pizza-icon" />,
  Menu: () => <svg data-testid="menu-icon" />,
  X: () => <svg data-testid="x-icon" />,
  ShoppingCart: () => <svg data-testid="cart-icon" />,
  User: () => <svg data-testid="user-icon" />,
  LogOut: () => <svg data-testid="logout-icon" />,
}));

describe("Navbar", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    mockPush.mockClear();
  });

  test("renders logo", () => {
    jest.spyOn(store, "getCurrentUser").mockReturnValue(null);
    render(<Navbar />);
    expect(screen.getByText("PizzaHub")).toBeInTheDocument();
  });

  test("renders nav links", () => {
    jest.spyOn(store, "getCurrentUser").mockReturnValue(null);
    render(<Navbar />);
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Menu")).toBeInTheDocument();
    expect(screen.getByText("Build Pizza")).toBeInTheDocument();
  });

  test("shows Sign In and Get Started when logged out", () => {
    jest.spyOn(store, "getCurrentUser").mockReturnValue(null);
    render(<Navbar />);
    expect(screen.getByText("Sign In")).toBeInTheDocument();
    expect(screen.getByText("Get Started")).toBeInTheDocument();
  });

  test("shows user name and logout when regular user is logged in", () => {
    jest.spyOn(store, "getCurrentUser").mockReturnValue({
      id: "u1",
      name: "Alice",
      email: "alice@test.com",
      password: "pw",
      role: "user",
    });
    render(<Navbar />);
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("My Orders")).toBeInTheDocument();
  });

  test("shows Admin Dashboard for admin user", () => {
    jest.spyOn(store, "getCurrentUser").mockReturnValue({
      id: "a1",
      name: "Admin",
      email: "admin@pizza.com",
      password: "admin123",
      role: "admin",
    });
    render(<Navbar />);
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByText("Admin Dashboard")).toBeInTheDocument();
  });

  test("logout clears user and navigates to home", () => {
    const setCurrentUserSpy = jest.spyOn(store, "setCurrentUser");
    jest.spyOn(store, "getCurrentUser").mockReturnValue({
      id: "u1",
      name: "Alice",
      email: "alice@test.com",
      password: "pw",
      role: "user",
    });
    render(<Navbar />);

    // Find and click the logout button (contains the LogOut icon)
    const logoutBtn = screen.getByTestId("logout-icon").closest("button");
    expect(logoutBtn).toBeTruthy();
    fireEvent.click(logoutBtn!);

    expect(setCurrentUserSpy).toHaveBeenCalledWith(null);
    expect(mockPush).toHaveBeenCalledWith("/");
  });
});
