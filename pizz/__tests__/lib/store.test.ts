import {
  pizzaBases,
  sauces,
  cheeses,
  veggies,
  meats,
  defaultPizzaImages,
  defaultInventory,
  BASE_PIZZA_PRICE,
  STOCK_THRESHOLD,
  calculatePizzaPrice,
  getOrders,
  saveOrders,
  getInventory,
  saveInventory,
  getUsers,
  saveUsers,
  getCurrentUser,
  setCurrentUser,
  getPizzaImages,
  savePizzaImages,
  updateInventoryAfterOrder,
  type PizzaOrder,
  type User,
  type Inventory,
} from "@/lib/store";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] ?? null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((index: number) => Object.keys(store)[index] ?? null),
  };
})();

Object.defineProperty(window, "localStorage", { value: localStorageMock });

beforeEach(() => {
  localStorageMock.clear();
  jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// Data constants
// ---------------------------------------------------------------------------
describe("Pizza data constants", () => {
  test("pizzaBases contains expected entries", () => {
    expect(pizzaBases.length).toBe(5);
    const ids = pizzaBases.map((b) => b.id);
    expect(ids).toContain("thin");
    expect(ids).toContain("stuffed");
    expect(ids).toContain("cauliflower");
  });

  test("every base has id, name, price, and description", () => {
    pizzaBases.forEach((b) => {
      expect(b.id).toBeTruthy();
      expect(b.name).toBeTruthy();
      expect(typeof b.price).toBe("number");
      expect(b.description).toBeTruthy();
    });
  });

  test("sauces contains expected entries", () => {
    expect(sauces.length).toBe(5);
    expect(sauces.map((s) => s.id)).toContain("tomato");
  });

  test("cheeses contains expected entries", () => {
    expect(cheeses.length).toBe(4);
    expect(cheeses.map((c) => c.id)).toContain("mozzarella");
  });

  test("veggies contains expected entries", () => {
    expect(veggies.length).toBe(8);
    expect(veggies.map((v) => v.id)).toContain("mushrooms");
  });

  test("meats contains expected entries", () => {
    expect(meats.length).toBe(5);
    expect(meats.map((m) => m.id)).toContain("pepperoni");
  });

  test("BASE_PIZZA_PRICE is 10", () => {
    expect(BASE_PIZZA_PRICE).toBe(10);
  });

  test("STOCK_THRESHOLD is 20", () => {
    expect(STOCK_THRESHOLD).toBe(20);
  });

  test("defaultPizzaImages has 6 entries", () => {
    expect(defaultPizzaImages.length).toBe(6);
    defaultPizzaImages.forEach((img) => {
      expect(img.id).toBeTruthy();
      expect(img.name).toBeTruthy();
      expect(img.image).toBeTruthy();
    });
  });

  test("defaultInventory has stock for all ingredients", () => {
    expect(Object.keys(defaultInventory.pizzaBases).length).toBe(5);
    expect(Object.keys(defaultInventory.sauces).length).toBe(5);
    expect(Object.keys(defaultInventory.cheeses).length).toBe(4);
    expect(Object.keys(defaultInventory.veggies).length).toBe(8);
    expect(Object.keys(defaultInventory.meats).length).toBe(5);
  });
});

// ---------------------------------------------------------------------------
// calculatePizzaPrice
// ---------------------------------------------------------------------------
describe("calculatePizzaPrice", () => {
  test("base price with cheapest options and no toppings", () => {
    // thin=0, tomato=0, mozzarella=0
    const price = calculatePizzaPrice("thin", "tomato", "mozzarella", [], []);
    expect(price).toBe(BASE_PIZZA_PRICE);
  });

  test("adds base price correctly", () => {
    // stuffed = +4
    const price = calculatePizzaPrice("stuffed", "tomato", "mozzarella", [], []);
    expect(price).toBe(BASE_PIZZA_PRICE + 4);
  });

  test("adds sauce price correctly", () => {
    // alfredo = +2
    const price = calculatePizzaPrice("thin", "alfredo", "mozzarella", [], []);
    expect(price).toBe(BASE_PIZZA_PRICE + 2);
  });

  test("adds cheese price correctly", () => {
    // vegan = +3
    const price = calculatePizzaPrice("thin", "tomato", "vegan", [], []);
    expect(price).toBe(BASE_PIZZA_PRICE + 3);
  });

  test("adds veggie prices correctly", () => {
    // mushrooms=1, onions=0.5
    const price = calculatePizzaPrice("thin", "tomato", "mozzarella", ["mushrooms", "onions"], []);
    expect(price).toBe(BASE_PIZZA_PRICE + 1.5);
  });

  test("adds meat prices correctly", () => {
    // pepperoni=2, bacon=2.5
    const price = calculatePizzaPrice("thin", "tomato", "mozzarella", [], ["pepperoni", "bacon"]);
    expect(price).toBe(BASE_PIZZA_PRICE + 4.5);
  });

  test("combines all options correctly", () => {
    // thick=2 + bbq=1 + cheddar=1 + mushrooms=1 + peppers=1 + chicken=3
    const price = calculatePizzaPrice(
      "thick",
      "bbq",
      "cheddar",
      ["mushrooms", "peppers"],
      ["chicken"]
    );
    expect(price).toBe(BASE_PIZZA_PRICE + 2 + 1 + 1 + 1 + 1 + 3);
  });

  test("handles unknown base gracefully (no extra charge)", () => {
    const price = calculatePizzaPrice("unknown", "tomato", "mozzarella", [], []);
    expect(price).toBe(BASE_PIZZA_PRICE);
  });

  test("handles unknown veggie gracefully", () => {
    const price = calculatePizzaPrice("thin", "tomato", "mozzarella", ["unknown"], []);
    expect(price).toBe(BASE_PIZZA_PRICE);
  });

  test("handles unknown meat gracefully", () => {
    const price = calculatePizzaPrice("thin", "tomato", "mozzarella", [], ["unknown"]);
    expect(price).toBe(BASE_PIZZA_PRICE);
  });

  test("most expensive pizza calculates correctly", () => {
    // cauliflower=5 + alfredo=2 + vegan=3 + all veggies + all meats
    const allVeggieIds = veggies.map((v) => v.id);
    const allMeatIds = meats.map((m) => m.id);
    const totalVeggiePrice = veggies.reduce((sum, v) => sum + v.price, 0);
    const totalMeatPrice = meats.reduce((sum, m) => sum + m.price, 0);
    const price = calculatePizzaPrice("cauliflower", "alfredo", "vegan", allVeggieIds, allMeatIds);
    expect(price).toBe(BASE_PIZZA_PRICE + 5 + 2 + 3 + totalVeggiePrice + totalMeatPrice);
  });
});

// ---------------------------------------------------------------------------
// User CRUD helpers
// ---------------------------------------------------------------------------
describe("User storage helpers", () => {
  test("getUsers returns default admin when no users stored", () => {
    const users = getUsers();
    expect(users.length).toBe(1);
    expect(users[0].email).toBe("admin@pizza.com");
    expect(users[0].role).toBe("admin");
  });

  test("saveUsers and getUsers round-trip", () => {
    const testUsers: User[] = [
      { id: "u1", name: "Alice", email: "alice@test.com", password: "pw", role: "user" },
      { id: "u2", name: "Bob", email: "bob@test.com", password: "pw2", role: "admin" },
    ];
    saveUsers(testUsers);
    const fetched = getUsers();
    expect(fetched).toEqual(testUsers);
  });

  test("getCurrentUser returns null when nobody logged in", () => {
    expect(getCurrentUser()).toBeNull();
  });

  test("setCurrentUser and getCurrentUser round-trip", () => {
    const user: User = { id: "u1", name: "Alice", email: "alice@test.com", password: "pw", role: "user" };
    setCurrentUser(user);
    expect(getCurrentUser()).toEqual(user);
  });

  test("setCurrentUser(null) clears the user", () => {
    const user: User = { id: "u1", name: "Alice", email: "alice@test.com", password: "pw", role: "user" };
    setCurrentUser(user);
    setCurrentUser(null);
    expect(getCurrentUser()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Order CRUD helpers
// ---------------------------------------------------------------------------
describe("Order storage helpers", () => {
  const sampleOrder: PizzaOrder = {
    id: "order-1",
    userId: "u1",
    base: "thin",
    sauce: "tomato",
    cheese: "mozzarella",
    veggies: ["mushrooms"],
    meats: ["pepperoni"],
    price: 13,
    status: "Order Received",
    createdAt: "2025-01-01T00:00:00Z",
  };

  test("getOrders returns empty array when no orders", () => {
    expect(getOrders()).toEqual([]);
  });

  test("saveOrders and getOrders round-trip", () => {
    saveOrders([sampleOrder]);
    expect(getOrders()).toEqual([sampleOrder]);
  });

  test("multiple orders persist", () => {
    const order2 = { ...sampleOrder, id: "order-2", status: "Delivered" as const };
    saveOrders([sampleOrder, order2]);
    const orders = getOrders();
    expect(orders.length).toBe(2);
    expect(orders[1].status).toBe("Delivered");
  });
});

// ---------------------------------------------------------------------------
// Inventory helpers
// ---------------------------------------------------------------------------
describe("Inventory storage helpers", () => {
  test("getInventory returns defaultInventory when nothing stored", () => {
    expect(getInventory()).toEqual(defaultInventory);
  });

  test("saveInventory and getInventory round-trip", () => {
    const modified: Inventory = {
      ...defaultInventory,
      pizzaBases: { ...defaultInventory.pizzaBases, thin: 50 },
    };
    saveInventory(modified);
    expect(getInventory().pizzaBases.thin).toBe(50);
  });
});

// ---------------------------------------------------------------------------
// Pizza images helpers
// ---------------------------------------------------------------------------
describe("Pizza image helpers", () => {
  test("getPizzaImages returns defaults when nothing stored", () => {
    expect(getPizzaImages()).toEqual(defaultPizzaImages);
  });

  test("savePizzaImages and getPizzaImages round-trip", () => {
    const custom = [{ id: "custom", name: "Custom", image: "/custom.png" }];
    savePizzaImages(custom);
    expect(getPizzaImages()).toEqual(custom);
  });
});

// ---------------------------------------------------------------------------
// updateInventoryAfterOrder
// ---------------------------------------------------------------------------
describe("updateInventoryAfterOrder", () => {
  test("successfully deducts inventory for a simple order", () => {
    // Seed inventory
    saveInventory(JSON.parse(JSON.stringify(defaultInventory)));
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", [], []);
    expect(result.success).toBe(true);
    const inv = getInventory();
    expect(inv.pizzaBases.thin).toBe(defaultInventory.pizzaBases.thin - 1);
    expect(inv.sauces.tomato).toBe(defaultInventory.sauces.tomato - 1);
    expect(inv.cheeses.mozzarella).toBe(defaultInventory.cheeses.mozzarella - 1);
  });

  test("deducts veggies and meats", () => {
    saveInventory(JSON.parse(JSON.stringify(defaultInventory)));
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", ["mushrooms"], ["pepperoni"]);
    expect(result.success).toBe(true);
    const inv = getInventory();
    expect(inv.veggies.mushrooms).toBe(defaultInventory.veggies.mushrooms - 1);
    expect(inv.meats.pepperoni).toBe(defaultInventory.meats.pepperoni - 1);
  });

  test("fails when base out of stock", () => {
    const inv: Inventory = JSON.parse(JSON.stringify(defaultInventory));
    inv.pizzaBases.thin = 0;
    saveInventory(inv);
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", [], []);
    expect(result.success).toBe(false);
    expect(result.lowStockItems).toContain("Base: thin");
  });

  test("fails when sauce out of stock", () => {
    const inv: Inventory = JSON.parse(JSON.stringify(defaultInventory));
    inv.sauces.tomato = 0;
    saveInventory(inv);
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", [], []);
    expect(result.success).toBe(false);
    expect(result.lowStockItems).toContain("Sauce: tomato");
  });

  test("fails when cheese out of stock", () => {
    const inv: Inventory = JSON.parse(JSON.stringify(defaultInventory));
    inv.cheeses.mozzarella = 0;
    saveInventory(inv);
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", [], []);
    expect(result.success).toBe(false);
    expect(result.lowStockItems).toContain("Cheese: mozzarella");
  });

  test("fails when veggie out of stock", () => {
    const inv: Inventory = JSON.parse(JSON.stringify(defaultInventory));
    inv.veggies.mushrooms = 0;
    saveInventory(inv);
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", ["mushrooms"], []);
    expect(result.success).toBe(false);
    expect(result.lowStockItems).toContain("Veggie: mushrooms");
  });

  test("fails when meat out of stock", () => {
    const inv: Inventory = JSON.parse(JSON.stringify(defaultInventory));
    inv.meats.pepperoni = 0;
    saveInventory(inv);
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", [], ["pepperoni"]);
    expect(result.success).toBe(false);
    expect(result.lowStockItems).toContain("Meat: pepperoni");
  });

  test("reports low-stock items below threshold after successful order", () => {
    const inv: Inventory = JSON.parse(JSON.stringify(defaultInventory));
    inv.pizzaBases.thin = STOCK_THRESHOLD; // will be 19 after order
    saveInventory(inv);
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", [], []);
    expect(result.success).toBe(true);
    expect(result.lowStockItems).toContain("Base: thin");
  });

  test("does not report items above threshold", () => {
    saveInventory(JSON.parse(JSON.stringify(defaultInventory)));
    const result = updateInventoryAfterOrder("thin", "tomato", "mozzarella", [], []);
    expect(result.success).toBe(true);
    // All defaults are well above threshold
    expect(result.lowStockItems.length).toBe(0);
  });
});
