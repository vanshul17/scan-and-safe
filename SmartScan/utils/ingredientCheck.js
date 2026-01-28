// SMART PROTEIN POWDER INGREDIENT ANALYZER

// Harmful or questionable ingredients in supplements/protein powders
const harmfulIngredients = [
  "acesulfame potassium",
  "sucralose",
  "aspartame",
  "corn syrup",
  "maltodextrin",
  "artificial colors",
  "red 40",
  "yellow 5",
  "yellow 6",
  "blue 1",
  "bht",
  "bha",
  "cellulose gum",
  "silicon dioxide"
];

// Medium-risk ingredients
const cautionIngredients = [
  "soy lecithin",
  "palm oil",
  "natural flavors",
  "xanthan gum",
  "carrageenan",
  "salt",
  "canola oil"
];

// Positive, healthy ingredients commonly seen in quality protein powders
const goodIngredients = [
  "whey protein isolate",
  "whey isolate",
  "casein",
  "micellar casein",
  "egg protein",
  "pea protein",
  "brown rice protein",
  "collagen",
  "stevia"
];

export function analyzeIngredients(ingredientsText) {
  const ingredients = ingredientsText.toLowerCase();

  const bad = harmfulIngredients.filter(item => ingredients.includes(item));
  const caution = cautionIngredients.filter(item => ingredients.includes(item));
  const good = goodIngredients.filter(item => ingredients.includes(item));

  // Neutral ingredients = everything else
  const other = ingredientsText
    .split(',')
    .map(i => i.trim())
    .filter(i =>
      !bad.some(b => i.toLowerCase().includes(b)) &&
      !caution.some(c => i.toLowerCase().includes(c)) &&
      !good.some(g => i.toLowerCase().includes(g))
    );

  return { bad, caution, good, other };
}

// Detect if product is protein powder
export function isProteinPowder(product) {
  const name = (product.product_name || "").toLowerCase();
  const categories = (product.categories || "").toLowerCase();

  return (
    name.includes("protein") ||
    name.includes("whey") ||
    categories.includes("protein") ||
    categories.includes("whey") ||
    categories.includes("supplement") ||
    categories.includes("bodybuilding")
  );
}
