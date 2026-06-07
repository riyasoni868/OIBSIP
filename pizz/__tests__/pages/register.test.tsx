import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import RegisterPage from "@/app/register/page";
import * as store from "@/lib/store";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/register",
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

describe("RegisterPage", () => {
  beforeEach(() => {
    mockPush.mockClear();
    jest.restoreAllMocks();
  });

  test("renders registration form", () => {
    render(<RegisterPage />);
    const headings = screen.getAllByText("Create Account");
    expect(headings.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm Password")).toBeInTheDocument();
  });

  test("renders link to login page", () => {
    render(<RegisterPage />);
    const link = screen.getByText("Sign in here");
    expect(link.closest("a")).toHaveAttribute("href", "/login");
  });

  test("shows error when passwords don't match", async () => {
    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Alice" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alice@test.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "password456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    });
  });

  test("shows error when password is too short", async () => {
    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Alice" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alice@test.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "pw" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "pw" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(
        screen.getByText("Password must be at least 6 characters")
      ).toBeInTheDocument();
    });
  });

  test("shows error when email is already registered", async () => {
    jest.spyOn(store, "getUsers").mockReturnValue([
      { id: "u1", name: "Existing", email: "alice@test.com", password: "pw123456", role: "user" },
    ]);

    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Alice" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alice@test.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(screen.getByText("Email already registered")).toBeInTheDocument();
    });
  });

  test("registers new user and redirects to dashboard", async () => {
    jest.spyOn(store, "getUsers").mockReturnValue([]);
    const saveUsersSpy = jest.spyOn(store, "saveUsers").mockImplementation(() => {});
    const setCurrentUserSpy = jest.spyOn(store, "setCurrentUser").mockImplementation(() => {});

    render(<RegisterPage />);

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Bob" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "bob@test.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Account" }));

    await waitFor(() => {
      expect(saveUsersSpy).toHaveBeenCalled();
      expect(setCurrentUserSpy).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });
});
