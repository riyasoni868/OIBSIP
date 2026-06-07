import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LoginPage from "@/app/login/page";
import * as store from "@/lib/store";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/login",
}));

jest.mock("next/link", () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

jest.mock("@/components/navbar", () => ({
  Navbar: () => <nav data-testid="navbar" />,
}));

jest.mock("@/components/footer", () => ({
  Footer: () => <footer data-testid="footer" />,
}));

jest.mock("lucide-react", () => ({
  Pizza: () => <svg data-testid="pizza-icon" />,
  Loader2: () => <svg data-testid="loader-icon" />,
}));

describe("LoginPage", () => {
  beforeEach(() => {
    mockPush.mockClear();
    jest.restoreAllMocks();
  });

  test("renders login form", () => {
    render(<LoginPage />);
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByText("Sign In")).toBeInTheDocument();
  });

  test("renders link to register page", () => {
    render(<LoginPage />);
    const link = screen.getByText("Register here");
    expect(link.closest("a")).toHaveAttribute("href", "/register");
  });

  test("renders demo credentials", () => {
    render(<LoginPage />);
    expect(screen.getByText(/admin@pizza.com/)).toBeInTheDocument();
    expect(screen.getByText(/admin123/)).toBeInTheDocument();
  });

  test("shows error for invalid credentials", async () => {
    jest.spyOn(store, "getUsers").mockReturnValue([
      { id: "a1", name: "Admin", email: "admin@pizza.com", password: "admin123", role: "admin" },
    ]);

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "wrong@test.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrongpw" },
    });
    fireEvent.click(screen.getByText("Sign In"));

    await waitFor(() => {
      expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
    });
  });

  test("redirects admin to /admin on successful login", async () => {
    jest.spyOn(store, "getUsers").mockReturnValue([
      { id: "a1", name: "Admin", email: "admin@pizza.com", password: "admin123", role: "admin" },
    ]);
    const setCurrentUserSpy = jest.spyOn(store, "setCurrentUser").mockImplementation(() => {});

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "admin@pizza.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "admin123" },
    });
    fireEvent.click(screen.getByText("Sign In"));

    await waitFor(() => {
      expect(setCurrentUserSpy).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/admin");
    });
  });

  test("redirects user to /dashboard on successful login", async () => {
    jest.spyOn(store, "getUsers").mockReturnValue([
      { id: "u1", name: "Alice", email: "alice@test.com", password: "pass123", role: "user" },
    ]);
    jest.spyOn(store, "setCurrentUser").mockImplementation(() => {});

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alice@test.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "pass123" },
    });
    fireEvent.click(screen.getByText("Sign In"));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });
});
