// Simple hash function for password storage (client-side demo app).
// In production, use bcrypt/argon2 on the server.
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  const hashed = await hashPassword(password);
  return hashed === hash;
}

export { hashPassword };

function safeParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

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

// Pizza image helpers
export function getPizzaImages(): PizzaImage[] {
  if (typeof window === "undefined") return defaultPizzaImages;
  const images = localStorage.getItem("pizza_images");
  return safeParse<PizzaImage[]>(images, defaultPizzaImages);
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
  password: string; // SHA-256 hash, never plaintext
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
  const orders = localStorage.getItem("pizza_orders");
  return safeParse<PizzaOrder[]>(orders, []);
}

export function saveOrders(orders: PizzaOrder[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("pizza_orders", JSON.stringify(orders));
}

export function getInventory(): Inventory {
  if (typeof window === "undefined") return defaultInventory;
  const inventory = localStorage.getItem("pizza_inventory");
  return safeParse<Inventory>(inventory, defaultInventory);
}

export function saveInventory(inventory: Inventory) {
  if (typeof window === "undefined") return;
  localStorage.setItem("pizza_inventory", JSON.stringify(inventory));
}

// Pre-computed SHA-256 hash of "admin123"
const DEFAULT_ADMIN_PASSWORD_HASH =
  "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9";

export function getUsers(): User[] {
  if (typeof window === "undefined") return [];
  const users = localStorage.getItem("pizza_users");
  if (!users) {
    const defaultUsers: User[] = [
      {
        id: "admin-1",
        name: "Admin",
        email: "admin@pizza.com",
        password: DEFAULT_ADMIN_PASSWORD_HASH,
        role: "admin",
      },
    ];
    saveUsers(defaultUsers);
    return defaultUsers;
  }
  return safeParse<User[]>(users, []);
}

export function saveUsers(users: User[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("pizza_users", JSON.stringify(users));
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  const user = localStorage.getItem("pizza_current_user");
  return safeParse<User | null>(user, null);
}

export function setCurrentUser(user: User | null) {
  if (typeof window === "undefined") return;
  if (user) {
    // Never persist the password hash in the session storage
    const { password: _, ...safeUser } = user;
    localStorage.setItem(
      "pizza_current_user",
      JSON.stringify({ ...safeUser, password: "" })
    );
  } else {
    localStorage.removeItem("pizza_current_user");
  }
}

// Validate that a URL is safe to use as an image source
export function isValidImageUrl(url: string): boolean {
  if (url.startsWith("data:image/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

// Sanitize user-supplied text (strip HTML tags)
export function sanitizeText(input: string): string {
  return input.replace(/<[^>]*>/g, "").trim();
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
  if (inventory.pizzaBases[base] < 1) return { success: false, lowStockItems: [`Base: ${base}`] };
  if (inventory.sauces[sauce] < 1) return { success: false, lowStockItems: [`Sauce: ${sauce}`] };
  if (inventory.cheeses[cheese] < 1) return { success: false, lowStockItems: [`Cheese: ${cheese}`] };
  
  for (const v of selectedVeggies) {
    if (inventory.veggies[v] < 1) return { success: false, lowStockItems: [`Veggie: ${v}`] };
  }
  
  for (const m of selectedMeats) {
    if (inventory.meats[m] < 1) return { success: false, lowStockItems: [`Meat: ${m}`] };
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
