// Pizza customization options
export const pizzaBases = [
  { id: "thin", name: "Thin Crust", price: 0, description: "Light and crispy" },
  { id: "thick", name: "Thick Crust", price: 2, description: "Soft and chewy" },
  { id: "stuffed", name: "Stuffed Crust", price: 4, description: "Cheese-filled edges" },
  { id: "glutenfree", name: "Gluten Free", price: 3, description: "For dietary needs" },
  { id: "cauliflower", name: "Cauliflower", price: 5, description: "Low-carb option" },
];

// Default pizza images
export const defaultPizzaImages = [
  { id: "margherita", name: "Margherita", image: "/images/pizza-margherita.png" },
  { id: "pepperoni", name: "Pepperoni", image: "/images/pizza-pepperoni.png" },
  { id: "veggie", name: "Veggie Supreme", image: "/images/pizza-veggie.png" },
  { id: "bbq-chicken", name: "BBQ Chicken", image: "/images/pizza-bbq-chicken.png" },
  { id: "meat-lovers", name: "Meat Lovers", image: "/images/pizza-meat-lovers.png" },
  { id: "hawaiian", name: "Hawaiian", image: "/images/pizza-hawaiian.png" },
];

export interface PizzaImage {
  id: string;
  name: string;
  image: string;
}

function safeParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    console.error("Failed to parse stored data, resetting to default");
    return fallback;
  }
}

// Pizza image helpers
export function getPizzaImages(): PizzaImage[] {
  if (typeof window === "undefined") return defaultPizzaImages;
  return safeParse(localStorage.getItem("pizza_images"), defaultPizzaImages);
}

export function savePizzaImages(images: PizzaImage[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("pizza_images", JSON.stringify(images));
}

export const sauces = [
  { id: "tomato", name: "Classic Tomato", price: 0, description: "Traditional marinara" },
  { id: "bbq", name: "BBQ Sauce", price: 1, description: "Smoky and sweet" },
  { id: "alfredo", name: "Alfredo", price: 2, description: "Creamy white sauce" },
  { id: "pesto", name: "Basil Pesto", price: 2, description: "Fresh and herby" },
  { id: "buffalo", name: "Buffalo", price: 1, description: "Spicy kick" },
];

export const cheeses = [
  { id: "mozzarella", name: "Mozzarella", price: 0, description: "Classic stretch" },
  { id: "cheddar", name: "Cheddar", price: 1, description: "Sharp and bold" },
  { id: "parmesan", name: "Parmesan", price: 2, description: "Aged and nutty" },
  { id: "vegan", name: "Vegan Cheese", price: 3, description: "Plant-based" },
];

export const veggies = [
  { id: "mushrooms", name: "Mushrooms", price: 1 },
  { id: "onions", name: "Onions", price: 0.5 },
  { id: "peppers", name: "Bell Peppers", price: 1 },
  { id: "olives", name: "Black Olives", price: 1 },
  { id: "tomatoes", name: "Fresh Tomatoes", price: 1 },
  { id: "spinach", name: "Spinach", price: 1 },
  { id: "jalapenos", name: "Jalapenos", price: 1 },
  { id: "corn", name: "Sweet Corn", price: 0.5 },
];

export const meats = [
  { id: "pepperoni", name: "Pepperoni", price: 2 },
  { id: "sausage", name: "Italian Sausage", price: 2 },
  { id: "bacon", name: "Bacon", price: 2.5 },
  { id: "chicken", name: "Grilled Chicken", price: 3 },
  { id: "ham", name: "Ham", price: 2 },
];

export interface PizzaOrder {
  id: string;
  userId: string;
  base: string;
  sauce: string;
  cheese: string;
  veggies: string[];
  meats: string[];
  price: number;
  status: "Order Received" | "In the Kitchen" | "Out for Delivery" | "Delivered";
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
}

export interface Inventory {
  pizzaBases: Record<string, number>;
  sauces: Record<string, number>;
  cheeses: Record<string, number>;
  veggies: Record<string, number>;
  meats: Record<string, number>;
}

// Default inventory stock
export const defaultInventory: Inventory = {
  pizzaBases: { thin: 100, thick: 100, stuffed: 80, glutenfree: 50, cauliflower: 50 },
  sauces: { tomato: 150, bbq: 80, alfredo: 60, pesto: 60, buffalo: 70 },
  cheeses: { mozzarella: 200, cheddar: 100, parmesan: 80, vegan: 50 },
  veggies: { mushrooms: 100, onions: 150, peppers: 100, olives: 80, tomatoes: 120, spinach: 80, jalapenos: 60, corn: 100 },
  meats: { pepperoni: 100, sausage: 80, bacon: 70, chicken: 90, ham: 60 },
};

// Base pizza price
export const BASE_PIZZA_PRICE = 10;

// Stock threshold for alerts
export const STOCK_THRESHOLD = 20;

// Helper to calculate pizza price
export function calculatePizzaPrice(
  base: string,
  sauce: string,
  cheese: string,
  selectedVeggies: string[],
  selectedMeats: string[]
): number {
  let price = BASE_PIZZA_PRICE;
  
  const baseItem = pizzaBases.find(b => b.id === base);
  if (baseItem) price += baseItem.price;
  
  const sauceItem = sauces.find(s => s.id === sauce);
  if (sauceItem) price += sauceItem.price;
  
  const cheeseItem = cheeses.find(c => c.id === cheese);
  if (cheeseItem) price += cheeseItem.price;
  
  selectedVeggies.forEach(v => {
    const veggie = veggies.find(veg => veg.id === v);
    if (veggie) price += veggie.price;
  });
  
  selectedMeats.forEach(m => {
    const meat = meats.find(mt => mt.id === m);
    if (meat) price += meat.price;
  });
  
  return price;
}

// Local storage helpers
export function getOrders(): PizzaOrder[] {
  if (typeof window === "undefined") return [];
  return safeParse(localStorage.getItem("pizza_orders"), [] as PizzaOrder[]);
}

export function saveOrders(orders: PizzaOrder[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("pizza_orders", JSON.stringify(orders));
}

export function getInventory(): Inventory {
  if (typeof window === "undefined") return defaultInventory;
  return safeParse(localStorage.getItem("pizza_inventory"), defaultInventory);
}

export function saveInventory(inventory: Inventory) {
  if (typeof window === "undefined") return;
  localStorage.setItem("pizza_inventory", JSON.stringify(inventory));
}

export function getUsers(): User[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem("pizza_users");
  if (!raw) {
    const defaultUsers: User[] = [
      { id: "admin-1", name: "Admin", email: "admin@pizza.com", password: "admin123", role: "admin" }
    ];
    saveUsers(defaultUsers);
    return defaultUsers;
  }
  return safeParse(raw, [] as User[]);
}

export function saveUsers(users: User[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("pizza_users", JSON.stringify(users));
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  return safeParse(localStorage.getItem("pizza_current_user"), null as User | null);
}

export function setCurrentUser(user: User | null) {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem("pizza_current_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("pizza_current_user");
  }
}

// Update inventory after order
export function updateInventoryAfterOrder(
  base: string,
  sauce: string,
  cheese: string,
  selectedVeggies: string[],
  selectedMeats: string[]
): { success: boolean; lowStockItems: string[] } {
  const inventory = getInventory();
  const lowStockItems: string[] = [];
  
  // Check stock availability first
  const baseStock = inventory.pizzaBases[base] ?? 0;
  if (baseStock < 1) return { success: false, lowStockItems: [`Base: ${base}`] };
  const sauceStock = inventory.sauces[sauce] ?? 0;
  if (sauceStock < 1) return { success: false, lowStockItems: [`Sauce: ${sauce}`] };
  const cheeseStock = inventory.cheeses[cheese] ?? 0;
  if (cheeseStock < 1) return { success: false, lowStockItems: [`Cheese: ${cheese}`] };
  
  for (const v of selectedVeggies) {
    if ((inventory.veggies[v] ?? 0) < 1) return { success: false, lowStockItems: [`Veggie: ${v}`] };
  }
  
  for (const m of selectedMeats) {
    if ((inventory.meats[m] ?? 0) < 1) return { success: false, lowStockItems: [`Meat: ${m}`] };
  }
  
  // Deduct from inventory
  inventory.pizzaBases[base] -= 1;
  inventory.sauces[sauce] -= 1;
  inventory.cheeses[cheese] -= 1;
  
  selectedVeggies.forEach(v => {
    inventory.veggies[v] -= 1;
  });
  
  selectedMeats.forEach(m => {
    inventory.meats[m] -= 1;
  });
  
  // Check for low stock items
  if (inventory.pizzaBases[base] < STOCK_THRESHOLD) lowStockItems.push(`Base: ${base}`);
  if (inventory.sauces[sauce] < STOCK_THRESHOLD) lowStockItems.push(`Sauce: ${sauce}`);
  if (inventory.cheeses[cheese] < STOCK_THRESHOLD) lowStockItems.push(`Cheese: ${cheese}`);
  
  selectedVeggies.forEach(v => {
    if (inventory.veggies[v] < STOCK_THRESHOLD) lowStockItems.push(`Veggie: ${v}`);
  });
  
  selectedMeats.forEach(m => {
    if (inventory.meats[m] < STOCK_THRESHOLD) lowStockItems.push(`Meat: ${m}`);
  });
  
  saveInventory(inventory);
  
  return { success: true, lowStockItems };
}
