// Decorative icon picked from a category name (nothing is stored in the database).
const ICON_RULES = [
  [/breakfast|morning|brunch/i, '🥞'],
  [/appetizer|starter|snack|side/i, '🧆'],
  [/salad|healthy|vegetarian|vegan/i, '🥗'],
  [/soup|stew/i, '🍲'],
  [/pizza/i, '🍕'],
  [/burger|sandwich/i, '🍔'],
  [/pasta|noodle/i, '🍝'],
  [/rice|biryani/i, '🍛'],
  [/fish|seafood/i, '🐟'],
  [/chicken|poultry/i, '🍗'],
  [/steak|beef|meat|grill|bbq|dinner|main/i, '🍖'],
  [/lunch/i, '🍱'],
  [/dessert|cake|sweet|ice cream|pastry/i, '🍰'],
  [/coffee|tea/i, '☕'],
  [/drink|beverage|juice|smoothie|soda/i, '🍹'],
  [/bread|bakery/i, '🥖'],
];

export const iconFor = (name) => {
  const match = ICON_RULES.find(([pattern]) => pattern.test(name || ''));
  return match ? match[1] : '🍽️';
};

export default iconFor;