// Smart Grocery - Data Module
const PRODUCTS = [
  { id: 1, name: "Fresh Apples", category: "fruits", price: 120, rating: 4.5, image: "images/apples.jpg", description: "Crisp and juicy red apples, perfect for snacking or baking." },
  { id: 2, name: "Organic Bananas", category: "fruits", price: 60, rating: 4.3, image: "images/bananas.jpg", description: "Sweet organic bananas, rich in potassium and energy." },
  { id: 3, name: "Fresh Milk", category: "dairy", price: 55, rating: 4.7, image: "images/milk.jpg", description: "Farm-fresh whole milk, pasteurized and homogenized." },
  { id: 4, name: "Brown Bread", category: "bakery", price: 45, rating: 4.2, image: "images/bread.jpg", description: "Whole wheat brown bread, baked fresh daily." },
  { id: 5, name: "Fresh Tomatoes", category: "vegetables", price: 40, rating: 4.4, image: "images/tomatoes.jpg", description: "Ripe red tomatoes, great for salads and cooking." },
  { id: 6, name: "Potatoes", category: "vegetables", price: 35, rating: 4.1, image: "images/potatoes.jpg", description: "Premium quality potatoes, versatile for any dish." },
  { id: 7, name: "Orange Juice", category: "beverages", price: 85, rating: 4.6, image: "images/orange-juice.jpg", description: "100% pure orange juice, no added sugar or preservatives." },
  { id: 8, name: "Cheddar Cheese", category: "dairy", price: 150, rating: 4.5, image: "images/cheese.jpg", description: "Aged cheddar cheese, sharp and flavorful." },
  { id: 9, name: "Butter", category: "dairy", price: 95, rating: 4.4, image: "images/butter.jpg", description: "Creamy salted butter, perfect for cooking and spreading." },
  { id: 10, name: "Eggs (12 pack)", category: "dairy", price: 110, rating: 4.3, image: "images/eggs.jpg", description: "Farm-fresh brown eggs, grade A quality." },
  { id: 11, name: "Strawberries", category: "fruits", price: 180, rating: 4.8, image: "images/strawberries.jpg", description: "Sweet and juicy strawberries, hand-picked for freshness." },
  { id: 12, name: "Onions", category: "vegetables", price: 30, rating: 4.0, image: "images/onions.jpg", description: "Fresh yellow onions, essential for every kitchen." },
  { id: 13, name: "Green Tea", category: "beverages", price: 120, rating: 4.5, image: "images/green-tea.jpg", description: "Premium green tea leaves, antioxidant-rich and refreshing." },
  { id: 14, name: "Croissants", category: "bakery", price: 70, rating: 4.4, image: "images/croissants.jpg", description: "Buttery French croissants, flaky and golden." },
  { id: 15, name: "Yogurt", category: "dairy", price: 65, rating: 4.3, image: "images/yogurt.jpg", description: "Creamy natural yogurt, probiotic and healthy." },
  { id: 16, name: "Carrots", category: "vegetables", price: 40, rating: 4.2, image: "images/carrots.jpg", description: "Fresh orange carrots, crunchy and nutritious." },
  { id: 17, name: "Mangoes", category: "fruits", price: 200, rating: 4.9, image: "images/mangoes.jpg", description: "Sweet Alphonso mangoes, the king of fruits." },
  { id: 18, name: "Coffee Beans", category: "beverages", price: 250, rating: 4.7, image: "images/coffee.jpg", description: "Premium Arabica coffee beans, freshly roasted." }
];

function getProductById(id) {
  return PRODUCTS.find(p => p.id === parseInt(id));
}

function getProductsByCategory(category) {
  if (!category || category === 'all') return PRODUCTS;
  return PRODUCTS.filter(p => p.category === category);
}

function getRecommended(productId, limit = 4) {
  const product = getProductById(productId);
  if (!product) return PRODUCTS.slice(0, limit);
  return PRODUCTS
    .filter(p => p.id !== productId && p.category === product.category)
    .slice(0, limit);
}

function filterProducts({ category = 'all', minPrice = 0, maxPrice = Infinity, search = '', sort = 'recommended' }) {
  let result = PRODUCTS.filter(p => {
    const catMatch = category === 'all' || p.category === category;
    const priceMatch = p.price >= minPrice && p.price <= maxPrice;
    const searchMatch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return catMatch && priceMatch && searchMatch;
  });

  switch(sort) {
    case 'price-low': result.sort((a, b) => a.price - b.price); break;
    case 'price-high': result.sort((a, b) => b.price - a.price); break;
    case 'rating': result.sort((a, b) => b.rating - a.rating); break;
    default: break;
  }
  return result;
}

function getMaxPrice() {
  return Math.max(...PRODUCTS.map(p => p.price));
}

if (typeof module !== 'undefined') module.exports = { PRODUCTS, getProductById, getProductsByCategory, getRecommended, filterProducts, getMaxPrice };
