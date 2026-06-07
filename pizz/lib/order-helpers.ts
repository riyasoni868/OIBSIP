import { pizzaBases, sauces, cheeses, veggies, meats, type PizzaOrder } from "./store";

export function resolveIngredientName(
  list: { id: string; name: string }[],
  id: string
): string {
  return list.find((item) => item.id === id)?.name || id;
}

export function resolveOrderIngredients(order: PizzaOrder) {
  return {
    baseName: resolveIngredientName(pizzaBases, order.base),
    sauceName: resolveIngredientName(sauces, order.sauce),
    cheeseName: resolveIngredientName(cheeses, order.cheese),
    veggieNames: order.veggies.map((v) => resolveIngredientName(veggies, v)),
    meatNames: order.meats.map((m) => resolveIngredientName(meats, m)),
  };
}
