import { Injectable } from '@angular/core';
import { PAKISTANI_CATALOG_EXPANSION } from './pakistani-catalog-expansion';

export type ProductStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface ProductPackageVariant {
  weight: string;
  price: number;
  stock: number;
}

export interface StoreProduct {
  id: number;
  slug?: string;
  name: string;
  category: string;
  price: number; // In Pakistani Rupees (PKR)
  purchasePrice?: number; // Cost price preserved when updating selling prices
  originalPrice?: number;
  discountPercent?: number;
  onSale?: boolean;
  saleTag?: string;
  unit: string;
  stock: number;
  image: string;
  description: string;
  ingredients: string;
  featured?: boolean;
  preparation?: string;
  storage?: string;
  storageInstructions?: string;
  freshness?: string;
  needsPriceReview?: boolean;
  packageVariants?: ProductPackageVariant[];
  detailedDescription?: string;
  cheeseType?: string;
  texture?: string;
  uses?: string[];
  milkSource?: string;
  countryOfOrigin?: string;
  availableWeights?: string[];
  sku?: string;
  brand?: string;
  subcategory?: string;
  urduName?: string;
  verifiedPrice?: boolean;
  barcode?: string;
  manufacturingDate?: string;
  expiryDate?: string;
  supplierInfo?: string;
  allergenInfo?: string;
  status?: ProductStatus;
}

export interface StockAuditLog {
  id: string;
  productId: number;
  productName: string;
  type: 'Stock-In' | 'Stock-Out' | 'Adjustment';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  timestamp: string;
  user?: string;
}

export interface ProductFilters {
  category?: string;
  maxPrice?: number;
  search?: string;
  sort?: 'featured' | 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';
  inStockOnly?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly STORAGE_KEY = 'velji-natural-products-v11';
  private readonly AUDIT_LOG_KEY = 'velji-stock-audit-logs';

  readonly OFFICIAL_CATEGORIES: string[] = [
    'Fruits',
    'Vegetables',
    'Atta & Natural Flour',
    'Sugarcane & Natural Sweeteners',
    'Spices & Natural Masalay',
    'Herbs and Leafy Greens',
    'Pulses and Legumes',
    'Grains and Cereals',
    'Seeds',
    'Dry Fruits and Nuts',
    'Natural Food Essentials',
    'Gond Katira and Traditional Ingredients',
    'Neem and Botanical Products',
    // -- New Categories ---------------------------------------
    'Sunnah Foods & Prophetic Foods',
    'Dates & Natural Sweeteners',
    'Seeds & Superfoods',
    'Healthy Bakery & Atta Products',
    'Healthy Pakistani Desserts',
    'Traditional Grains & Barley',
    'Natural Breakfast & Herbal',
    'Herbal Teas & Infusions',
    'Homemade Natural Snacks',
    'International Natural Foods',
    'Healthy Baking Ingredients',
    'Meat and Poultry',
    'Fish and Seafood',
    'Eggs',
    'Gardening',
  ];

  private readonly defaultCatalog: StoreProduct[] = [
    {
      id: 1,
      name: "Red Apple",
      slug: "red-apple",
      category: "Fruits",
      price: 420,
      unit: "1 kg",
      stock: 42,
      image: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=900&q=80",
      description: "Crisp, naturally sweet red apples handpicked for fresh daily snacking and family nutrition.",
      ingredients: "Fresh Red Apples",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 2,
      name: "Banana",
      slug: "banana",
      category: "Fruits",
      price: 220,
      unit: "1 dozen",
      stock: 36,
      image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=80",
      description: "Naturally ripened farm bananas with soft texture and balanced wholesome sweetness.",
      ingredients: "Fresh Bananas",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 3,
      name: "Orange",
      slug: "orange",
      category: "Fruits",
      price: 310,
      unit: "1 kg",
      stock: 28,
      image: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=900&q=80",
      description: "Juicy, sunshine citrus oranges packed with natural flavor for fresh eating and juicing.",
      ingredients: "Fresh Oranges",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 4,
      name: "Guava",
      slug: "guava",
      category: "Fruits",
      price: 200,
      unit: "1 kg",
      stock: 24,
      image: "/IMAGE/imageguava.jpg",
      description: "Fragrant local guavas with crisp flesh, mild sweetness, and natural dietary fiber.",
      ingredients: "Fresh Guavas",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 5,
      name: "Pomegranate",
      slug: "pomegranate",
      category: "Fruits",
      price: 290,
      unit: "500 g",
      stock: 19,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Pomegranate_fruit_-_whole_and_piece_with_arils.jpg",
      description: "Fresh pomegranate pearls offering ruby-red color and balanced sweet-tart taste.",
      ingredients: "Fresh Pomegranate",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 6,
      name: "Seasonal Mango",
      slug: "seasonal-mango",
      category: "Fruits",
      price: 380,
      unit: "500 g",
      stock: 14,
      image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80",
      description: "Aromatic seasonal mangoes with rich golden pulp and authentic natural sweetness.",
      ingredients: "Fresh Mangoes",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 7,
      name: "Spinach",
      slug: "spinach",
      category: "Vegetables",
      price: 180,
      unit: "250 g",
      stock: 23,
      image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=80",
      description: "Tender farm-fresh spinach leaves harvested daily for healthy curries, saag, and salads.",
      ingredients: "Fresh Spinach",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 8,
      name: "Carrot",
      slug: "carrot",
      category: "Vegetables",
      price: 200,
      unit: "1 kg",
      stock: 39,
      image: "https://images.unsplash.com/photo-1447175008436-054170c2e979?auto=format&fit=crop&w=900&q=80",
      description: "Crunchy farm carrots with natural sweetness for salads, cooking, and fresh vegetable juices.",
      ingredients: "Fresh Carrots",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 9,
      name: "Cucumber",
      slug: "cucumber",
      category: "Vegetables",
      price: 150,
      unit: "1 kg",
      stock: 31,
      image: "/IMAGE/imagescucumber.jpg",
      description: "Crisp green cucumbers with hydrating freshness, perfect for daily salads and raitas.",
      ingredients: "Fresh Cucumbers",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {

      id: 10,
      name: "Tomato",
      slug: "tomato",
      category: "Vegetables",
      price: 260,
      unit: "1 kg",
      stock: 27,
      image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=900&q=80",
      description: "Plump red tomatoes selected for balanced acidity and everyday household curries.",
      ingredients: "Fresh Tomatoes",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 11,
      name: "Potato",
      slug: "potato",
      category: "Vegetables",
      price: 190,
      unit: "1 kg",
      stock: 41,
      image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=80",
      description: "Clean, firm local potatoes suitable for wholesome home cooking and comforting meals.",
      ingredients: "Fresh Potatoes",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 12,
      name: "Onion",
      slug: "onion",
      category: "Vegetables",
      price: 180,
      unit: "1 kg",
      stock: 44,
      image: "https://upload.wikimedia.org/wikipedia/commons/9/93/Onion.jpg",
      description: "Pungent, high-grade onions forming the essential aromatic foundation for Pakistani meals.",
      ingredients: "Fresh Onions",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 13,
      name: "Bottle Gourd (Lauki)",
      slug: "bottle-gourd-lauki-",
      category: "Vegetables",
      price: 170,
      unit: "1 kg",
      stock: 16,
      image: "/IMAGE/imagegourd.jpg",
      description: "Tender fresh bottle gourd (lauki) prized for mild taste, easy digestion, and light stews.",
      ingredients: "Fresh Bottle Gourd",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 14,
      name: "Fresh Coriander (Dhania)",
      slug: "fresh-coriander-dhania-",
      category: "Herbs and Leafy Greens",
      price: 95,
      unit: "1 bunch",
      stock: 56,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Coriandrum_sativum_003.JPG",
      description: "Fragrant fresh green coriander leaves for garnishing and traditional chutneys.",
      ingredients: "Fresh Coriander Leaves",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 15,
      name: "Fresh Mint (Podina)",
      slug: "fresh-mint-podina-",
      category: "Herbs and Leafy Greens",
      price: 90,
      unit: "1 bunch",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/ee/Mentha_suaveolens_leaves_-_CO2v01-22471521.jpg",
      description: "Aromatic mint sprigs delivering a cooling boost for fresh lemonades and raita recipes.",
      ingredients: "Fresh Mint Leaves",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 16,
      name: "Fenugreek Leaves (Methi)",
      slug: "fenugreek-leaves-methi-",
      category: "Herbs and Leafy Greens",
      price: 110,
      unit: "1 bunch",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/49/Methi_leaves.jpg",
      description: "Farm-fresh fenugreek greens featuring traditional herbal aroma for aloo methi and parathas.",
      ingredients: "Fresh Fenugreek Leaves",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 17,
      name: "Fresh Curry Leaves (Kadi Patta)",
      slug: "fresh-curry-leaves-kadi-patta-",
      category: "Herbs and Leafy Greens",
      price: 85,
      unit: "50 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/a/ad/Curry_Trees.jpg",
      description: "Aromatic curry leaves that release essential oils during tadka and lentil tempering.",
      ingredients: "Fresh Curry Leaves",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 18,
      name: "Fresh Lemongrass",
      slug: "fresh-lemongrass",
      category: "Herbs and Leafy Greens",
      price: 120,
      unit: "1 bunch",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/bd/YosriNov04Pokok_Serai.JPG",
      description: "Crisp citrusy stalks for soothing herbal kahwa teas and aromatic culinary broths.",
      ingredients: "Natural Lemongrass",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 19,
      name: "Chickpeas (Kabuli Chana)",
      slug: "chickpeas-kabuli-chana-",
      category: "Pulses and Legumes",
      price: 280,
      unit: "1 kg",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Chickpea.jpg",
      description: "Large, clean chickpeas for protein-rich chana masala, hummus, and comforting stews.",
      ingredients: "Whole Chickpeas",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 21,
      name: "Red Lentils (Masoor Dal)",
      slug: "red-lentils-masoor-dal-",
      category: "Pulses and Legumes",
      price: 330,
      unit: "1 kg",
      stock: 29,
      image: "https://upload.wikimedia.org/wikipedia/commons/9/95/Lens_culinaris_seeds.jpg",
      description: "Quick-cooking red lentils providing wholesome plant-based protein for everyday dal dishes.",
      ingredients: "Split Red Lentils",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 22,
      name: "Black Chickpeas (Kala Chana)",
      slug: "black-chickpeas-kala-chana-",
      category: "Pulses and Legumes",
      price: 340,
      unit: "1 kg",
      stock: 18,
      image: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Cicer_arietinum_noir_MHNT.BOT.2017.12.2.jpg",
      description: "Earthy black chickpeas packed with complex fiber and hearty nutty flavor for curries and chaat.",
      ingredients: "Whole Black Chickpeas",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 23,
      name: "Red Kidney Beans (Rajma)",
      slug: "red-kidney-beans-rajma-",
      category: "Pulses and Legumes",
      price: 360,
      unit: "1 kg",
      stock: 21,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Popping_beans_%28Phaseolus_vulgaris%29.jpg",
      description: "Top-grade red kidney beans yielding a velvety gravy when slow simmered with traditional spices.",
      ingredients: "Red Kidney Beans",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 24,
      name: "Whole Barley (Jau)",
      slug: "whole-barley-jau-",
      category: "Grains and Cereals",
      price: 320,
      unit: "1 kg",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/e0/Barley.jpg",
      description: "Hearty whole barley grain ideal for talbina, rustic soups, and ancient grain preparations.",
      ingredients: "Whole Barley Grains",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 25,
      name: "Whole Grain Brown Rice",
      slug: "whole-grain-brown-rice",
      category: "Grains and Cereals",
      price: 280,
      unit: "1 kg",
      stock: 16,
      image: "https://upload.wikimedia.org/wikipedia/commons/9/9b/Brown_rice_used_for_cooking.jpg",
      description: "Naturally aromatic brown rice retaining the outer bran layer for satisfying texture and fiber.",
      ingredients: "Brown Rice",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 26,
      name: "Stone-Ground Wheat Flour (Chakki Atta)",
      slug: "stone-ground-wheat-flour-chakki-atta-",
      category: "Grains and Cereals",
      price: 290,
      unit: "2 kg",
      stock: 15,
      image: "/IMAGE/chaki.jpg",
      description: "Pure stone-milled whole wheat flour that produces soft rotis without bleaching agents.",
      ingredients: "Whole Wheat Flour",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 27,
      name: "Whole Wheat Grain",
      slug: "whole-wheat-grain",
      category: "Grains and Cereals",
      price: 240,
      unit: "1 kg",
      stock: 26,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/e0/Wheat_kernels.jpg",
      description: "Selected golden wheat berries ready for custom milling, wholesome porridges, and sprouted grain recipes.",
      ingredients: "Whole Wheat Berries",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 28,
      name: "Rolled Oats",
      slug: "rolled-oats",
      category: "Grains and Cereals",
      price: 380,
      unit: "500 g",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/39/Oatmeal.jpg",
      description: "Wholesome steamed rolled oats providing sustained morning energy for breakfast bowls and smoothies.",
      ingredients: "100% Rolled Whole Oats",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 39,
      name: "Sesame Seeds (Til)",
      slug: "sesame-seeds-til-",
      category: "Seeds",
      price: 260,
      unit: "250 g",
      stock: 27,
      image: "https://upload.wikimedia.org/wikipedia/commons/6/69/Sa_white_sesame_seeds.jpg",
      description: "Natural white sesame seeds rich in nutty crunch for baking, confectionery, and traditional gazak.",
      ingredients: "Natural Sesame Seeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 40,
      name: "Roasted Pumpkin Seeds",
      slug: "roasted-pumpkin-seeds",
      category: "Seeds",
      price: 320,
      unit: "150 g",
      stock: 24,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/57/Pumpkin_seed._img_016.jpg",
      description: "Crunchy pepita pumpkin seeds providing plant zinc and magnesium for daily snacking.",
      ingredients: "Pumpkin Seeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 41,
      name: "Flaxseeds (Alsi)",
      slug: "flaxseeds-alsi-",
      category: "Seeds",
      price: 210,
      unit: "200 g",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/15/Flax_seeds.jpg",
      description: "Whole brown flaxseeds loaded with natural dietary omega fatty acids and plant lignans.",
      ingredients: "Raw Flaxseeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 42,
      name: "Chia Seeds",
      slug: "chia-seeds",
      category: "Seeds",
      price: 240,
      unit: "100 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Chia_seeds_in_a_cup.jpg",
      description: "Nutrient-dense black chia seeds that form a hydrating gel in water, milk, or breakfast puddings.",
      ingredients: "Whole Chia Seeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 43,
      name: "Raw Sunflower Seeds",
      slug: "raw-sunflower-seeds",
      category: "Seeds",
      price: 260,
      unit: "150 g",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/9/98/Sunflower_seeds.jpg",
      description: "Clean shelled sunflower kernels with mild, nutty flavor for salads, granolas, and trail mixes.",
      ingredients: "Shelled Sunflower Seeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 44,
      name: "Watermelon Seeds (Char Maghaz)",
      slug: "watermelon-seeds-char-maghaz-",
      category: "Seeds",
      price: 280,
      unit: "150 g",
      stock: 19,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/50/Watermelon_seeds.jpg",
      description: "Peeled watermelon kernels, traditionally blended into royal gravies, thandai, and sweets.",
      ingredients: "Peeled Watermelon Seeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 46,
      name: "Nigella Seeds (Kalonji)",
      slug: "nigella-seeds-kalonji-",
      category: "Seeds",
      price: 230,
      unit: "100 g",
      stock: 28,
      image: "/IMAGE/seeds.jpg",
      description: "Pure black nigella seeds (kalonji) renowned in Eastern culinary tradition for peppery aroma.",
      ingredients: "100% Nigella Sativa Seeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 48,
      name: "California Almonds (Badam)",
      slug: "california-almonds-badam-",
      category: "Dry Fruits and Nuts",
      price: 380,
      unit: "100 g",
      stock: 26,
      image: "https://upload.wikimedia.org/wikipedia/commons/c/c0/Almonds.jpg",
      description: "Premium whole almonds packed in an affordable 100g pouch for daily snacking and breakfast soaking.",
      ingredients: "Raw Almonds (Tree nut allergen)",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 49,
      name: "Walnut Kernels (Akhrot Giri)",
      slug: "walnut-kernels-akhrot-giri-",
      category: "Dry Fruits and Nuts",
      price: 420,
      unit: "100 g",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/0/0a/Walnut.jpg",
      description: "Crisp, brain-healthy walnut halves packed with natural plant omega-3 oils.",
      ingredients: "Raw Walnut Halves (Tree nut allergen)",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 50,
      name: "Whole Cashews (Kaju)",
      slug: "whole-cashews-kaju-",
      category: "Dry Fruits and Nuts",
      price: 460,
      unit: "100 g",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/38/Cashew-fruit-and-nut.jpg",
      description: "Buttery, whole white cashew nuts offering a silky mouthfeel for treats and royal sauces.",
      ingredients: "Raw Cashew Nuts (Tree nut allergen)",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 51,
      name: "Roasted Pistachios (Pista)",
      slug: "roasted-pistachios-pista-",
      category: "Dry Fruits and Nuts",
      price: 480,
      unit: "75 g",
      stock: 18,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/b8/Pistachio.jpg",
      description: "Lightly roasted, cracked-shell pistachios delivering vibrant green color and savory flavor.",
      ingredients: "Pistachios (Tree nut allergen)",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 52,
      name: "Golden Raisins (Kishmish)",
      slug: "golden-raisins-kishmish-",
      category: "Dry Fruits and Nuts",
      price: 280,
      unit: "200 g",
      stock: 33,
      image: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Golden_Jumbo_Raisins.jpg",
      description: "Naturally sun-dried golden raisins with concentrated sweet flavor for desserts and energy bites.",
      ingredients: "Dried Golden Grapes",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 53,
      name: "Aseel Dates (Khajoor)",
      slug: "aseel-dates-khajoor-",
      category: "Dry Fruits and Nuts",
      price: 310,
      unit: "250 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/78/Dates-_also_known_as_Debino.jpg",
      description: "Soft, honeyed Sindh Aseel dates loaded with natural sweetness, potassium, and energy.",
      ingredients: "Whole Aseel Dates",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 54,
      name: "Dried Figs (Anjeer)",
      slug: "dried-figs-anjeer-",
      category: "Dry Fruits and Nuts",
      price: 390,
      unit: "100 g",
      stock: 19,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/12/Dried_figs.jpg",
      description: "Naturally sweet dried figs strung on twine, prized for natural sweetness and crunch.",
      ingredients: "Sun-dried Figs",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 55,
      name: "Dried Apricots (Khubani)",
      slug: "dried-apricots-khubani-",
      category: "Dry Fruits and Nuts",
      price: 340,
      unit: "150 g",
      stock: 21,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Apricot_%28dried%29.jpg",
      description: "Sun-dried Northern apricots with tangy-sweet profile and rich amber color.",
      ingredients: "Pitted Dried Apricots",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 56,
      name: "Roasted Peanuts (Moong Phali)",
      slug: "roasted-peanuts-moong-phali-",
      category: "Dry Fruits and Nuts",
      price: 220,
      unit: "250 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/d/da/Roasted_Peanuts_%282019%29.jpg",
      description: "Freshly roasted peanuts with rich savory crunch, an affordable healthy winter snack.",
      ingredients: "Roasted Peanuts (Peanut allergen)",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 57,
      name: "Raw Forest Honey",
      slug: "raw-forest-honey",
      category: "Natural Food Essentials",
      price: 450,
      unit: "250 g",
      stock: 18,
      image: "https://images.unsplash.com/photo-1587049352851-8d4e89133924?auto=format&fit=crop&w=900&q=80",
      description: "Pure, unpasteurized natural honey harvested from local apiaries with delicate floral aroma.",
      ingredients: "100% Pure Honey",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 59,
      name: "Fresh Turmeric Root (Kachi Haldi)",
      slug: "fresh-turmeric-root-kachi-haldi-",
      category: "Natural Food Essentials",
      price: 220,
      unit: "250 g",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/5b/Curcuma_longa_roots.jpg",
      description: "Vibrant golden turmeric roots packed with natural curcumin for haldi doodh and curries.",
      ingredients: "Fresh Whole Turmeric",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 61,
      name: "Fresh Farm Eggs",
      slug: "fresh-farm-eggs",
      category: "Natural Food Essentials",
      price: 390,
      unit: "1 dozen",
      stock: 25,
      image: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=900&q=80",
      description: "Farm-collected fresh eggs with firm yolks, ideal for daily breakfast and clean protein.",
      ingredients: "Fresh Eggs (Contains Egg allergen)",
      storageInstructions: "Store in cool dry place.",
      freshness: "Farm-fresh batch with guaranteed egg quality.",
      featured: true
    },
    {
      id: 62,
      name: "Gond Katira (Tragacanth Gum)",
      slug: "gond-katira-tragacanth-gum-",
      category: "Gond Katira and Traditional Ingredients",
      price: 290,
      unit: "100 g",
      stock: 26,
      image: "https://upload.wikimedia.org/wikipedia/commons/9/94/Tragacanth_%28By_R.Boroujerdi%29.JPG",
      description: "Pure crystal Gond Katira (Tragacanth Gum). It has natural cooling properties in summer. IMPORTANT: This is NOT cooking/frying gond. Soak in cold water until it swells into a jelly.",
      ingredients: "100% Pure Tragacanth Gum Crystals",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 63,
      name: "Edible Gond (Dink / Acacia Gum)",
      slug: "edible-gond-dink-acacia-gum-",
      category: "Gond Katira and Traditional Ingredients",
      price: 260,
      unit: "100 g",
      stock: 24,
      image: "https://upload.wikimedia.org/wikipedia/commons/9/96/Gum_Arabic.jpg",
      description: "Traditional edible gum (Dink/Babul Gond). Distinguish clearly from Gond Katira: this gum is warming and used in winter panjiri, pinnis, and gond ke laddu.",
      ingredients: "100% Pure Acacia Arabica Gum (Edible Dink)",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 64,
      name: "Basil Seeds (Tukhm-e-Balanga)",
      slug: "basil-seeds-tukhm-e-balanga-",
      category: "Gond Katira and Traditional Ingredients",
      price: 190,
      unit: "100 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/2/2d/Basil_seeds.jpg",
      description: "Traditional sweet basil seeds (Tukhm-e-Balanga), valued in Pakistani households for natural cooling hydration.",
      ingredients: "Whole Sweet Basil Seeds",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 65,
      name: "Natural Isabgol Husk (Psyllium)",
      slug: "natural-isabgol-husk-psyllium-",
      category: "Gond Katira and Traditional Ingredients",
      price: 320,
      unit: "100 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/32/Psyllium_Husk.jpg",
      description: "Pure, white natural psyllium husk (Isabgol) providing gentle soluble fiber for daily digestive wellness.",
      ingredients: "100% Pure Psyllium Seed Husk",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: true
    },
    {
      id: 66,
      name: "Pure Neem Leaf Powder",
      slug: "pure-neem-leaf-powder",
      category: "Neem and Botanical Products",
      price: 260,
      unit: "100 g",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/c/cf/Neem_leaves.JPG",
      description: "Finely milled shade-dried neem leaves for botanical cleansing routines and natural skincare pastes.",
      ingredients: "100% Dried Neem Leaves (Azadirachta indica)",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 67,
      name: "Organic Moringa Leaf Powder",
      slug: "organic-moringa-leaf-powder",
      category: "Neem and Botanical Products",
      price: 340,
      unit: "100 g",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Moringa_oleifera_powder.jpg",
      description: "Pure dried miracle tree (sohanjna) moringa leaves with deep green color and earthy aroma.",
      ingredients: "100% Moringa Oleifera Leaf Powder",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 68,
      name: "Dried Rose Petals (Desi Gulab)",
      slug: "dried-rose-petals-desi-gulab-",
      category: "Neem and Botanical Products",
      price: 240,
      unit: "50 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/2/2c/Dried_rose.jpg",
      description: "Sun-dried aromatic pink rose petals for herbal green teas, gourmet desserts, and refreshing sherbets.",
      ingredients: "100% Dried Desi Rose Petals",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 69,
      name: "Dried Hibiscus Flowers (Karkadeh)",
      slug: "dried-hibiscus-flowers-karkadeh-",
      category: "Neem and Botanical Products",
      price: 280,
      unit: "50 g",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/58/Hibiscus_sabdariffa_2.jpg",
      description: "Whole dried red hibiscus calyces brewing a vibrant ruby-red tart tea rich in natural vitamin C.",
      ingredients: "100% Dried Hibiscus Sabdariffa Flowers",
      storageInstructions: "Store in cool dry place.",
      freshness: "100% natural, farm verified.",
      featured: false
    },
    {
      id: 70,
      name: "Fresh Papaya (Papeeta)",
      slug: "fresh-papaya-papeeta",
      category: "Fruits",
      price: 280,
      unit: "1 pc (~800g)",
      stock: 24,
      image: "https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=900&q=80",
      description: "Sweet, tropical tree-ripened papaya rich in papain enzymes, dietary fiber, and natural vitamin A.",
      ingredients: "100% Fresh Farm Papaya",
      storageInstructions: "Store at room temperature until fully ripe, then refrigerate.",
      freshness: "Directly sourced from Sindh coastal orchards.",
      featured: false
    },
    {
      id: 71,
      name: "Fresh Desi Lemon (Nimbu)",
      slug: "fresh-desi-lemon-nimbu",
      category: "Fruits",
      price: 180,
      unit: "500 g",
      stock: 35,
      image: "/IMAGE/images7.webp",
      description: "Juicy, fragrant thin-skinned desi lemons packed with natural vitamin C and alkalizing citric goodness.",
      ingredients: "100% Fresh Desi Lemons",
      storageInstructions: "Store in cool crisper drawer up to 2 weeks.",
      freshness: "Daily morning farm harvest.",
      featured: false
    },
    {
      id: 72,
      name: "Sundarkhani Grapes (Angoor)",
      slug: "sundarkhani-grapes-angoor",
      category: "Fruits",
      price: 400,
      unit: "500 g",
      stock: 20,
      image: "/IMAGE/imagesgrape.jpg",
                                           
      description: "Crisp, sweet seedless Balochistan Sundarkhani green grapes, washed and naturally packed.",
      ingredients: "Fresh Sundarkhani Grapes",
      storageInstructions: "Keep refrigerated in ventilated punnet.",
      freshness: "Chilled cold-chain transit.",
      featured: false
    },
    {
      id: 73,
      name: "Sweet Watermelon (Tarbooz)",
      slug: "sweet-watermelon-tarbooz",
      category: "Fruits",
      price: 220,
      unit: "Half Cut (~1.5 kg)",
      stock: 26,
      image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80",
      description: "Deep red, crisp and naturally sweet watermelon portion, rich in hydrating electrolytes and lycopene.",
      ingredients: "Fresh Field Watermelon",
      storageInstructions: "Keep cling-wrapped and chilled in refrigerator.",
      freshness: "Cut and portioned fresh daily.",
      featured: false
    },
    {
      id: 74,
      name: "Sweet Melon (Kharbooza / Garma)",
      slug: "sweet-melon-kharbooza-garma",
      category: "Fruits",
      price: 240,
      unit: "1 pc (~1 kg)",
      stock: 22,
      image: "https://images.unsplash.com/photo-1598025362874-49480e049c76?auto=format&fit=crop&w=900&q=80",
      description: "Honey-sweet aromatic cantaloupe melon with soft, refreshing flesh ideal for summer iftar and breakfast.",
      ingredients: "Fresh Whole Sweet Melon",
      storageInstructions: "Store in cool dry place until cut, then refrigerate.",
      freshness: "Sun-ripened harvest.",
      featured: false
    },
    {
      id: 75,
      name: "Fresh Pear (Nashpati)",
      slug: "fresh-pear-nashpati",
      category: "Fruits",
      price: 280,
      unit: "500 g",
      stock: 25,
      image: "https://images.unsplash.com/photo-1514756331096-242fdeb70d4a?auto=format&fit=crop&w=900&q=80",
      description: "Crunchy sweet northern valley pears loaded with pectin fiber and natural hydration.",
      ingredients: "Fresh Green Pears",
      storageInstructions: "Store in cool ventilated bowl or refrigerator.",
      freshness: "Fresh mountain orchard pick.",
      featured: false
    },
    {
      id: 76,
      name: "Swat Valley Peaches (Aroo)",
      slug: "swat-valley-peaches-aroo",
      category: "Fruits",
      price: 320,
      unit: "500 g",
      stock: 18,
      image: "https://images.unsplash.com/photo-1595124245030-41448b199d6d?auto=format&fit=crop&w=900&q=80",
      description: "Fragrant, velvety soft Swat peaches with juicy sweet flesh and high antioxidant polyphenol content.",
      ingredients: "Fresh Swat Peaches",
      storageInstructions: "Refrigerate once ripe to preserve delicate texture.",
      freshness: "Air-freighted northern harvest.",
      featured: false
    },
    {
      id: 77,
      name: "Fresh Plums (Aloo Bukhara)",
      slug: "fresh-plums-aloo-bukhara",
      category: "Fruits",
      price: 310,
      unit: "500 g",
      stock: 20,
      image: "/IMAGE/imageplum.jpg",
      description: "Tart and sweet deep purple fresh plums, ideal for digestion, liver wellness, and refreshing snacking.",
      ingredients: "Fresh Red/Purple Plums",
      storageInstructions: "Store refrigerated for best crunch.",
      freshness: "Directly sourced from Balochistan highland farms.",
      featured: false
    },
    {
      id: 78,
      name: "Fresh Farm Strawberries",
      slug: "fresh-farm-strawberries",
      category: "Fruits",
      price: 290,
      unit: "250 g Box",
      stock: 22,
      image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=900&q=80",
      description: "Ruby red, sweet and tangy hydroponic/organic strawberries picked at peak morning ripeness.",
      ingredients: "100% Fresh Strawberries",
      storageInstructions: "Keep chilled in breathable punnet, wash just before eating.",
      freshness: "Packed within 12 hours of harvest.",
      featured: false
    },
    {
      id: 79,
      name: "Fresh Whole Coconut (Nariyal)",
      slug: "fresh-whole-coconut-nariyal",
      category: "Fruits",
      price: 250,
      unit: "1 pc",
      stock: 30,
      image: "/IMAGE/images8.webp",
      description: "Fresh coastal brown coconut containing wholesome electrolyte-rich water and crisp white raw kernel.",
      ingredients: "100% Raw Whole Coconut",
      storageInstructions: "Store in cool dry room temperature.",
      freshness: "Fresh Karachi coastal consignment.",
      featured: false
    },
    {
      id: 80,
      name: "Fresh Pineapple (Ananas)",
      slug: "fresh-pineapple-ananas",
      category: "Fruits",
      price: 380,
      unit: "Half Sliced (~500g)",
      stock: 19,
      image: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=900&q=80",
      description: "Golden sweet pineapple chunks bursting with bromelain digestive enzyme and immune-boosting vitamin C.",
      ingredients: "Fresh Peeled & Cut Pineapple",
      storageInstructions: "Keep chilled in airtight container.",
      freshness: "Cut fresh daily.",
      featured: false
    },
    {
      id: 81,
      name: "Fresh Chikoo (Sapodilla)",
      slug: "fresh-chikoo-sapodilla",
      category: "Fruits",
      price: 220,
      unit: "500 g",
      stock: 28,
      image: "/IMAGE/images9.jpg",
      description: "Malty, brown sugar sweet Sindh chikoos with soft granular texture and high natural dietary fiber.",
      ingredients: "100% Fresh Sindh Chikoos",
      storageInstructions: "Keep at room temperature until soft.",
      freshness: "Directly sourced from Thatta orchards.",
      featured: false
    },
    {
      id: 82,
      name: "Fresh Jamun (Black Plum)",
      slug: "fresh-jamun-black-plum",
      category: "Fruits",
      price: 260,
      unit: "250 g",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Java_plum_%28Syzygium_cumini%29.jpg",
      description: "Deep purple astringent Jamun fruit, prized in traditional wellness for blood sugar balance and vitality.",
      ingredients: "Fresh Wild Jamun",
      storageInstructions: "Store chilled in refrigerator.",
      freshness: "Hand-harvested seasonal fruit.",
      featured: false
    },
    {
      id: 83,
      name: "Fresh Cauliflower (Phool Gobhi)",
      slug: "fresh-cauliflower-phool-gobhi",
      category: "Vegetables",
      price: 160,
      unit: "1 Head (~800g)",
      stock: 28,
      image: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=900&q=80",
      description: "Dense, snow-white fresh farm cauliflower curd with crisp green protective leaves intact.",
      ingredients: "Fresh Cauliflower",
      storageInstructions: "Refrigerate unwashed in vegetable crisper.",
      freshness: "Harvested fresh from Malir farm belt.",
      featured: false
    },
    {
      id: 84,
      name: "Organic green Chili ( hari Mirch)",
      slug: "organic-green-chili-hari-mirch",
      category: "Vegetables",
      price: 90,
      unit: "250 g",
      stock: 35,
      image: "/IMAGE/imageshari.jpg",
      description: "Spicy, crunchy desi green chilies full of capsaicin and pungent fresh natural flavor.",
      ingredients: "100% Fresh Green Chilies",
      storageInstructions: "Remove stems and store in paper-lined container in fridge.",
      freshness: "Daily farm fresh delivery.",
      featured: false
    },
    {
      id: 85,
      name: "Fresh Green Cabbage (Band Gobhi)",
      slug: "fresh-green-cabbage-band-gobhi",
      category: "Vegetables",
      price: 140,
      unit: "1 Head (~1 kg)",
      stock: 30,
      image: "/IMAGE/imageband.jpg",
      description: "Tight, firm green cabbage head with crunchy leaves, ideal for fresh salads and traditional stir fries.",
      ingredients: "Fresh Farm Cabbage",
      storageInstructions: "Keep whole head refrigerated up to 3 weeks.",
      freshness: "Farm harvest.",
      featured: false
    },
    {
      id: 86,
      name: "Fresh Green Broccoli",
      slug: "fresh-green-broccoli",
      category: "Vegetables",
      price: 290,
      unit: "1 Head (~350g)",
      stock: 24,
      image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=900&q=80",
      description: "Nutrient-rich, deep emerald broccoli florets packed with sulforaphane, folate, and vitamin K.",
      ingredients: "100% Fresh Broccoli",
      storageInstructions: "Keep chilled in perforated bag.",
      freshness: "Freshly harvested northern crop.",
      featured: false
    },
    {
      id: 87,
      name: "Green Capsicum (Shimla Mirch)",
      slug: "green-capsicum-shimla-mirch",
      category: "Vegetables",
      price: 190,
      unit: "500 g",
      stock: 32,
      image: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=900&q=80",
      description: "Glossy, thick-walled green bell peppers with crisp mild sweetness and excellent vitamin C.",
      ingredients: "Fresh Green Bell Peppers",
      storageInstructions: "Store dry in refrigerator crisper.",
      freshness: "Picked within 24 hours.",
      featured: false
    },
    {
      id: 88,
      name: "Fresh Eggplant (Baingan / Brinjal)",
      slug: "fresh-eggplant-baingan-brinjal",
      category: "Vegetables",
      price: 140,
      unit: "500 g",
      stock: 25,
      image: "/IMAGE/imagesb.jpg",
      description: "Deep glossy purple round eggplants with tender seedless flesh, perfect for bharta and curries.",
      ingredients: "Fresh Desi Baingan",
      storageInstructions: "Store in cool pantry or upper fridge compartment.",
      freshness: "Farm fresh morning stock.",
      featured: false
    },
    {
      id: 89,
      name: "Tender Okra (Ladyfinger / Bhindi)",
      slug: "tender-okra-ladyfinger-bhindi",
      category: "Vegetables",
      price: 180,
      unit: "500 g",
      stock: 26,
      image: "https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?auto=format&fit=crop&w=900&q=80",
      description: "Small, crisp and non-fibrous tender desi okra pods, sorted individually for quick family meals.",
      ingredients: "100% Fresh Green Okra",
      storageInstructions: "Store dry in paper bag in refrigerator.",
      freshness: "Selected small pods.",
      featured: false
    },
    {
      id: 90,
      name: "Bitter Gourd (Desi Karela)",
      slug: "bitter-gourd-desi-karela",
      category: "Vegetables",
      price: 160,
      unit: "500 g",
      stock: 24,
      image: "/IMAGE/imageskerela.jpg",
      description: "Dark green, spiky fresh bitter gourds prized for traditional glucose support and blood cleansing.",
      ingredients: "100% Fresh Bitter Gourd",
      storageInstructions: "Refrigerate in breathable produce bag.",
      freshness: "Crisp morning pick.",
      featured: false
    },
    {
      id: 91,
      name: "Sweet Red Pumpkin (Halwa Kaddu)",
      slug: "sweet-red-pumpkin-halwa-kaddu",
      category: "Vegetables",
      price: 150,
      unit: "1 kg Cut",
      stock: 25,
      image: "https://images.unsplash.com/photo-1570586437263-ab629fccc818?auto=format&fit=crop&w=900&q=80",
      description: "Vibrant orange-fleshed sweet pumpkin portion, packed with beta-carotene and gentle dietary fiber.",
      ingredients: "Fresh Red Pumpkin Slice",
      storageInstructions: "Cover exposed cut with cling film and refrigerate.",
      freshness: "Cut fresh daily.",
      featured: false
    },
    {
      id: 92,
      name: "White Radish (Desi Mooli)",
      slug: "white-radish-desi-mooli",
      category: "Vegetables",
      price: 120,
      unit: "1 kg",
      stock: 35,
      image: "/IMAGE/imagesradish.webp",
      description: "Peppery, crunchy white desi radishes with fresh edible green tops, supporting liver detoxification.",
      ingredients: "Fresh White Radish with Greens",
      storageInstructions: "Trim greens and store root in fridge crisper.",
      freshness: "Pulled fresh from organic farm soil.",
      featured: false
    },
    {
      id: 93,
      name: "Fresh White Turnip (Shalgam)",
      slug: "fresh-white-turnip-shalgam",
      category: "Vegetables",
      price: 130,
      unit: "1 kg",
      stock: 28,
      image: "/IMAGE/imageshalgam.jpg",
      description: "Mild, sweet purple-top white turnips, delicious in hearty winter stews and digestive soups.",
      ingredients: "Fresh Turnip Bulbs",
      storageInstructions: "Store in cool ventilated root vegetable bin.",
      freshness: "Clean farm washed.",
      featured: false
    },
    {
      id: 94,
      name: "Fresh Green Peas (Matar Dana)",
      slug: "fresh-green-peas-matar-dana",
      category: "Vegetables",
      price: 240,
      unit: "500 g",
      stock: 22,
      image: "/IMAGE/imagepeas.jpg",
      description: "Sweet, tender green pea pods full of plump seeds, rich in plant protein and dietary zinc.",
      ingredients: "100% Fresh Green Peas in Pods",
      storageInstructions: "Store pods in refrigerator, shell before cooking.",
      freshness: "Farm harvested pods.",
      featured: false
    },
    {
      id: 95,
      name: "Fresh Green French Beans (Phaliyaan)",
      slug: "fresh-green-french-beans-phaliyaan",
      category: "Vegetables",
      price: 190,
      unit: "500 g",
      stock: 25,
      image: "/IMAGE/imagebeans.jpg",
      description: "Snap-tender slender green beans without tough strings, perfect for steaming or light sautÃ©ing.",
      ingredients: "Fresh Green Beans",
      storageInstructions: "Keep dry in refrigerator crisper.",
      freshness: "Picked at tender youth stage.",
      featured: false
    },
    {
      id: 96,
      name: "Fresh Ginger Root (Desi Adrak)",
      slug: "fresh-ginger-root-desi-adrak",
      category: "Vegetables",
      price: 260,
      unit: "250 g",
      stock: 30,
      image: "/IMAGE/imagedesi.jpg",
      description: "Spicy, fibrous desi ginger roots rich in gingerol compounds for digestion and immunity warmth.",
      ingredients: "100% Raw Desi Ginger Rhizome",
      storageInstructions: "Store in cool dry basket or freeze peeled portions.",
      freshness: "Clean, unbleached natural roots.",
      featured: false
    },
    {
      id: 97,
      name: "Sweet Potato (Shakarkandi)",
      slug: "sweet-potato-shakarkandi",
      category: "Vegetables",
      price: 180,
      unit: "1 kg",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/45/Sweet_potatoes.JPG",
      description: "Naturally sweet, nutrient-dense purple skin sweet potatoes loaded with complex carbs and vitamin A.",
      ingredients: "Fresh Sweet Potatoes",
      storageInstructions: "Store in cool, dark, well-ventilated dry place.",
      freshness: "Fresh root vegetable harvest.",
      featured: false
    },
    {
      id: 98,
      name: "Fresh Organic Beetroot (Chukandar)",
      slug: "fresh-organic-beetroot-chukandar",
      category: "Vegetables",
      price: 170,
      unit: "500 g",
      stock: 26,
      image: "/IMAGE/imagechukandar.jpg",
      description: "Deep ruby red earthy beetroots packed with natural nitrates and iron to enhance circulation.",
      ingredients: "Fresh Whole Beetroot",
      storageInstructions: "Store in vegetable crisper drawer.",
      freshness: "Freshly dug organic beets.",
      featured: false
    },
    {
      id: 99,
      name: "Crisp Garden Lettuce (Salad Patta)",
      slug: "crisp-garden-lettuce-salad-patta",
      category: "Vegetables",
      price: 120,
      unit: "1 Head",
      stock: 28,
      image: "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=900&q=80",
      description: "Crisp, ruffled green salad lettuce leaves harvested fresh for cool hydrating sandwiches and bowls.",
      ingredients: "100% Fresh Garden Lettuce",
      storageInstructions: "Wrap in damp cloth and refrigerate in crisper.",
      freshness: "Harvested on order day.",
      featured: false
    },
    {
      id: 100,
      name: "Fresh Dill Leaves (Soya Patta)",
      slug: "fresh-dill-leaves-soya-patta",
      category: "Herbs and Leafy Greens",
      price: 80,
      unit: "1 Bunch",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/2/2d/Anethum_graveolens_002.JPG",
      description: "Feathery, deeply aromatic fresh dill leaves prized for digestive comfort and fragrant seasoning.",
      ingredients: "100% Fresh Dill Herb",
      storageInstructions: "Place stems in a glass of water or refrigerate in bag.",
      freshness: "Cut fresh in early morning.",
      featured: false
    },
    {
      id: 102,
      name: "Fresh Green Moringa Leaves",
      slug: "fresh-green-moringa-leaves",
      category: "Herbs and Leafy Greens",
      price: 110,
      unit: "150 g",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/f7/OleiferaChennai.jpg",
      description: "Whole fresh moringa (sohanjna) leaflets packed with 7x vitamin C of oranges and 4x calcium of milk.",
      ingredients: "100% Fresh Moringa Oleifera Leaves",
      storageInstructions: "Refrigerate in breathable pouch; cook within 3 days.",
      freshness: "Directly clipped from local organic moringa trees.",
      featured: false
    },
    {
      id: 103,
      name: "Fresh Wild Neem Leaves",
      slug: "fresh-wild-neem-leaves",
      category: "Herbs and Leafy Greens",
      price: 70,
      unit: "100 g",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/8e/Neem_tree_leaves.JPG",
      description: "Fresh bitter neem twigs and leaves for traditional bath infusions, natural pest relief, and herbal tea.",
      ingredients: "100% Wild Fresh Neem Leaves",
      storageInstructions: "Store in cool ventilated space or shade dry.",
      freshness: "Freshly pruned from coastal neem trees.",
      featured: false
    },
    {
      id: 104,
      name: "Fresh Sweet Basil Leaves",
      slug: "fresh-sweet-basil-leaves",
      category: "Herbs and Leafy Greens",
      price: 95,
      unit: "1 Bunch",
      stock: 26,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/3b/Ocimum_basilicum_003.JPG",
      description: "Aromatic sweet green basil with essential eugenol oils, bringing garden freshness to drinks and pastas.",
      ingredients: "Fresh Sweet Basil Herb",
      storageInstructions: "Store at cool room temp in water cup; avoid cold fridge burns.",
      freshness: "Fresh hand-clipped stems.",
      featured: false
    },
    {
      id: 105,
      name: "Organic Ajwain Leaves (Carom Plant)",
      slug: "organic-ajwain-leaves-carom-plant",
      category: "Herbs and Leafy Greens",
      price: 85,
      unit: "100 g",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Leaf_-pani_koorkka.JPG",
      description: "Succulent, thymol-rich fresh ajwain leaves, famous for soothing gas, indigestion, and light pakoras.",
      ingredients: "Fresh Ajwain / Indian Borage Leaves",
      storageInstructions: "Refrigerate loosely in container.",
      freshness: "Farm picked.",
      featured: false
    },
    {
      id: 106,
      name: "Super Kernel White Basmati Rice",
      slug: "super-kernel-white-basmati-rice",
      category: "Grains and Cereals",
      price: 390,
      unit: "1 kg",
      stock: 35,
      image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80",
      description: "Long-grain aged Pakistani Super Kernel Basmati rice with fragrant aroma and non-sticky separate grains.",
      ingredients: "100% Aged White Basmati Rice",
      storageInstructions: "Keep in dry airtight container away from moisture.",
      freshness: "Naturally aged minimum 12 months.",
      featured: false
    },
    {
      id: 107,
      name: "Whole Green Mung Beans (Sabut Moong)",
      slug: "whole-green-mung-beans-sabut-moong",
      category: "Pulses and Legumes",
      price: 220,
      unit: "500 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/0/01/Vigna_radiata_%285000650153%29.jpg",
      description: "Unpolished whole green mung beans with high germination rate, perfect for sprouting and wholesome dal.",
      ingredients: "100% Whole Green Mung Pulses",
      storageInstructions: "Store in cool dry pantry jar.",
      freshness: "Stone-free, farm cleaned.",
      featured: false
    },
    {
      id: 108,
      name: "Split Pigeon Peas (Arhar / Toor Dal)",
      slug: "split-pigeon-peas-arhar-toor-dal",
      category: "Pulses and Legumes",
      price: 260,
      unit: "500 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/75/Pigeon_peas_dried_%28cropped%29.jpg",
      description: "Bright yellow split toor / arhar dal, naturally unpolished without oil glazing, providing rich plant protein.",
      ingredients: "100% Natural Split Pigeon Peas",
      storageInstructions: "Store in airtight pantry container.",
      freshness: "Current harvest season.",
      featured: false
    },
    {
      id: 109,
      name: "Black-Eyed Peas (Lobia / Chawli)",
      slug: "black-eyed-peas-lobia-chawli",
      category: "Pulses and Legumes",
      price: 240,
      unit: "500 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/c/c8/Cowpeas_%28Vigna_unguiculata%29_dry_marketed_%281%29.jpg",
      description: "Creamy-textured white cowpeas with distinct black eye, high in zinc, iron, and slow-burning energy.",
      ingredients: "100% Raw Black-Eyed Peas",
      storageInstructions: "Keep in dry moisture-free pantry.",
      freshness: "Clean machine-sorted grains.",
      featured: false
    },
    {
      id: 110,
      name: "White Kidney Beans (Safaid Lobia / Rajma)",
      slug: "white-kidney-beans-safaid-lobia-rajma",
      category: "Pulses and Legumes",
      price: 250,
      unit: "500 g",
      stock: 27,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/bf/Jud%C3%ADas_blancas_tiernas_%28Phaseolus_vulgaris%29.jpg",
      description: "Large plump white beans with velvety texture when cooked, ideal for Mediterranean stews and desi salan.",
      ingredients: "100% White Cannellini / Kidney Beans",
      storageInstructions: "Store in airtight container.",
      freshness: "Hand-sorted quality.",
      featured: false
    },
    {
      id: 115,
      name: "Roasted Hazelnuts (Bunduk)",
      slug: "roasted-hazelnuts-bunduk",
      category: "Dry Fruits and Nuts",
      price: 480,
      unit: "100 g",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/3f/Hazelnuts.jpg",
      description: "Crisp roasted whole hazelnuts with warm buttery aroma, packed with monounsaturated fats and vitamin E.",
      ingredients: "100% Roasted Hazelnuts",
      storageInstructions: "Keep in refrigerator jar to maintain crunch and oil freshness.",
      freshness: "Freshly batch-roasted.",
      featured: false
    },
    {
      id: 116,
      name: "Chilgoza Pine Nuts (Roasted in Shell)",
      slug: "chilgoza-pine-nuts-roasted-in-shell",
      category: "Dry Fruits and Nuts",
      price: 490,
      unit: "50 g Pack",
      stock: 18,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/81/Pine_Nuts.jpg",
      description: "Authentic wild-harvested northern Chilgoza pine nuts in shell, creamy, sweet, and exceptionally nutrient-dense.",
      ingredients: "Wild Pine Nuts (Chilgoza)",
      storageInstructions: "Store in airtight glass container in freezer or fridge.",
      freshness: "Fresh mountain forest harvest.",
      featured: false
    },
    {
      id: 118,
      name: "Puffed Fox Nuts (Phool Makhana)",
      slug: "puffed-fox-nuts-phool-makhana",
      category: "Dry Fruits and Nuts",
      price: 340,
      unit: "100 g Pack",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/14/Lotus_seed.jpg",
      description: "Crisp, airy puffed lotus seeds (makhana), low in calories, high in magnesium and natural anti-aging antioxidants.",
      ingredients: "100% Pure Puffed Water Lily / Fox Nut Seeds",
      storageInstructions: "Store in airtight jar; lightly toast in desi ghee if desired.",
      freshness: "Crunchy, freshly graded.",
      featured: false
    },
    {
      id: 121,
      name: "Cold Pressed Extra Virgin Olive Oil",
      slug: "cold-pressed-extra-virgin-olive-oil",
      category: "Natural Food Essentials",
      price: 480,
      unit: "125 ml Bottle",
      stock: 22,
      image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80",
      description: "First cold-pressed unrefined extra virgin olive oil with peppery finish, high polyphenols, and oleic acid.",
      ingredients: "100% Cold-Pressed Extra Virgin Olive Oil",
      storageInstructions: "Store in dark pantry away from heat and light.",
      freshness: "Cold-pressed below 27Â°C.",
      featured: false
    },
    {
      id: 122,
      name: "Cold Pressed Pure Mustard Oil (Kachi Ghani Sarson)",
      slug: "cold-pressed-pure-mustard-oil-kachi-ghani-sarson",
      category: "Natural Food Essentials",
      price: 290,
      unit: "250 ml Bottle",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Mustard_Oil_%26_Seeds_-_Kolkata_2003-10-31_00537.JPG",
      description: "Raw, pungent cold-pressed yellow sarson oil with traditional strong aroma for healthy cooking and hair massage.",
      ingredients: "100% Cold-Pressed Mustard Seed Oil",
      storageInstructions: "Keep in cool dry dark cupboard.",
      freshness: "Single cold-press extraction.",
      featured: false
    },
    {
      id: 123,
      name: "Pure Cold Pressed Virgin Coconut Oil",
      slug: "pure-cold-pressed-virgin-coconut-oil",
      category: "Natural Food Essentials",
      price: 350,
      unit: "150 ml Jar",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/6/6f/Coconut_oil.jpg",
      description: "Raw edible virgin coconut oil extracted from fresh white coconut milk, rich in lauric acid and medium-chain fats.",
      ingredients: "100% Pure Virgin Coconut Oil",
      storageInstructions: "Store at room temperature; solidifies naturally below 24Â°C.",
      freshness: "Centrifuge cold-extracted.",
      featured: false
    },
    {
      id: 124,
      name: "Raw Unfiltered Apple Cider Vinegar (with the Mother)",
      slug: "raw-unfiltered-apple-cider-vinegar-with-the-mother",
      category: "Natural Food Essentials",
      price: 390,
      unit: "250 ml Bottle",
      stock: 24,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/b5/Apple_Cider_Vinegar_%284108653248%29.jpg",
      description: "Raw, naturally fermented apple cider vinegar containing live beneficial mother bacteria and enzymes.",
      ingredients: "Organic Apple Juice naturally fermented, Acidity 5%",
      storageInstructions: "Store in cool dark pantry; shake well before use.",
      freshness: "Raw, unpasteurized, unheated.",
      featured: false
    },
    {
      id: 125,
      name: "Pure Pink Himalayan Salt (Fine Ground)",
      slug: "pure-pink-himalayan-salt-fine-ground",
      category: "Natural Food Essentials",
      price: 140,
      unit: "500 g Pouch",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/46/Himalayan_salt_%28coarse%29.jpg",
      description: "Unprocessed mineral-rich pink salt mined directly from the ancient Khewra salt range, containing 84 trace minerals.",
      ingredients: "100% Pure Pink Himalayan Rock Salt",
      storageInstructions: "Store in dry airtight container.",
      freshness: "Natural untreated mineral salt.",
      featured: false
    },
    {
      id: 126,
      name: "Natural Lahori White Rock Salt (Daryaee Namak)",
      slug: "natural-lahori-white-rock-salt-daryaee-namak",
      category: "Natural Food Essentials",
      price: 120,
      unit: "500 g Pouch",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/10/Halite_crystal.jpg",
      description: "Unrefined, chemical-free white rock salt crystals, ground naturally for daily seasoning without anti-caking agents.",
      ingredients: "100% Natural White Rock Salt",
      storageInstructions: "Keep in dry spice jar.",
      freshness: "Directly sourced from Khewra foothills.",
      featured: false
    },
    {
      id: 127,
      name: "Pure Ceylon Cinnamon Sticks (Dalchini)",
      slug: "pure-ceylon-cinnamon-sticks-dalchini",
      category: "Natural Food Essentials",
      price: 240,
      unit: "100 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/d/de/Cinnamomum_verum_spices.jpg",
      description: "Fragrant thin-quill true cinnamon sticks with low coumarin content, ideal for wellness tea and curries.",
      ingredients: "100% Pure Ceylon Cinnamon Bark",
      storageInstructions: "Store in airtight glass jar away from humidity.",
      freshness: "Aromatic whole quills.",
      featured: false
    },
    {
      id: 129,
      name: "Whole Aromatic Cloves (Sabut Laung)",
      slug: "whole-aromatic-cloves-sabut-laung",
      category: "Natural Food Essentials",
      price: 260,
      unit: "50 g Pack",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/f0/Cloves-spice.jpg",
      description: "Head-intact whole cloves brimming with natural eugenol oil for soothing dental care, biryanis, and herbal teas.",
      ingredients: "100% Pure Whole Cloves",
      storageInstructions: "Store in airtight spice jar.",
      freshness: "Hand-picked quality.",
      featured: false
    },
    {
      id: 131,
      name: "Fresh Desi Garlic (Lehsan)",
      slug: "fresh-desi-garlic-lehsan",
      category: "Vegetables",
      price: 240,
      unit: "250 g",
      stock: 35,
      image: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=900&q=80",
      description: "Aromatic, pink-skinned desi garlic bulbs packed with allicin, sulfur antioxidants, and immune protection.",
      ingredients: "100% Raw Desi Garlic Bulbs",
      storageInstructions: "Store in open mesh basket in cool, dry, airy place.",
      freshness: "Fresh unbleached farm harvest.",
      featured: false
    },
    {
      id: 132,
      name: "Whole Wheat Atta (Chakki Gandum)",
      slug: "whole-wheat-atta-gandum",
      category: "Atta & Natural Flour",
      price: 180,
      originalPrice: 200,
      discountPercent: 10,
      onSale: true,
      saleTag: "Chakki Special",
      unit: "1 kg",
      stock: 65,
      image: "https://upload.wikimedia.org/wikipedia/commons/d/df/Wheat_flour.jpg",
      description: "Stone-ground whole wheat chakki atta retaining 100% natural bran and germ for soft, fiber-rich rotis.",
      ingredients: "100% Whole Grain Wheat (Gandum)",
      packageVariants: [
        { weight: "500 g", price: 95, stock: 40 },
        { weight: "1 kg", price: 180, stock: 65 },
        { weight: "2 kg", price: 350, stock: 30 },
        { weight: "5 kg", price: 850, stock: 20 }
      ],
      storageInstructions: "Store in an airtight container in a dry, cool pantry away from direct heat and moisture.",
      freshness: "Freshly milled from wholesome harvest.",
      featured: true    
    },
    {
      id: 133,
      name: "Pure Wheat Suji (Semolina)",
      slug: "suji-semolina",
      category: "Atta & Natural Flour",
      price: 190,
      originalPrice: 220,
      discountPercent: 14,
      onSale: true,
      saleTag: "Halwa Special",
      unit: "1 kg",
      stock: 48,
      image: "/IMAGE/rava.jpg",
      description: "Finely granulated golden durum wheat semolina, perfect for traditional halwa, upma, and wholesome baked puddings.",
      ingredients: "100% Granulated Durum Wheat",
      packageVariants: [
        { weight: "500 g", price: 105, stock: 35 },
        { weight: "1 kg", price: 190, stock: 48 },
        { weight: "2 kg", price: 370, stock: 25 },
        { weight: "5 kg", price: 890, stock: 15 }
      ],
      storageInstructions: "Store in airtight jar; lightly dry-roast before long-term storage to keep fresh.",
      freshness: "Clean, sifted, unbleached semolina.",
      featured: true
    },
    {
      id: 134,
      name: "Barley Flour (Jau Ka Atta)",
      slug: "barley-flour-jau-atta",
      category: "Atta & Natural Flour",
      price: 240,
      unit: "1 kg",
      stock: 32,
      image: "/IMAGE/jau.jpg",
      description: "Nutritious slow-digesting barley flour, famous in traditional Talbina and wholesome multi-grain flatbreads.",
      ingredients: "100% Whole Grain Barley (Jau)",
      packageVariants: [
        { weight: "500 g", price: 125, stock: 25 },
        { weight: "1 kg", price: 240, stock: 32 },
        { weight: "2 kg", price: 460, stock: 18 },
        { weight: "5 kg", price: 1100, stock: 10 }
      ],
      storageInstructions: "Store in a cool dry airtight tin.",
      freshness: "Stone-ground pure barley.",
      featured: false
    },
    {
      id: 135,
      name: "Pearl Millet Flour (Bajra Ka Atta)",
      slug: "pearl-millet-flour-bajra",
      category: "Atta & Natural Flour",
      price: 230,
      unit: "1 kg",
      stock: 36,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/51/Pearl_millet_-_Pennisetum_glaucum.jpg",
      description: "Hearty, mineral-rich bajra flour for traditional rustic winter rotis, bhakris, and porridge.",
      ingredients: "100% Pearl Millet (Bajra)",
      packageVariants: [
        { weight: "500 g", price: 120, stock: 25 },
        { weight: "1 kg", price: 230, stock: 36 },
        { weight: "2 kg", price: 440, stock: 15 },
        { weight: "5 kg", price: 1050, stock: 10 }
      ],
      storageInstructions: "Keep in a cool dry cabinet away from humidity.",
      freshness: "Freshly ground traditional millet.",
      featured: false
    },
    {
      id: 136,
      name: "Sorghum Flour (Jowar Ka Atta)",
      slug: "sorghum-flour-jowar",
      category: "Atta & Natural Flour",
      price: 250,
      unit: "1 kg",
      stock: 28,
      image: "/IMAGE/jowar.jpg",
      description: "Light, digestible ancient grain jowar flour, perfect for soft gluten-free flatbreads and healthy thalipeeth.",
      ingredients: "100% Whole White Sorghum (Jowar)",
      packageVariants: [
        { weight: "500 g", price: 135, stock: 20 },
        { weight: "1 kg", price: 250, stock: 28 },
        { weight: "2 kg", price: 480, stock: 14 },
        { weight: "5 kg", price: 1150, stock: 8 }
      ],
      storageInstructions: "Airtight sealed jar in cool dark pantry.",
      freshness: "Natural Sindh & Punjab crop.",
      featured: false
    },
    {
      id: 137,
      name: "Pure Gram Flour (Chana Besan)",
      slug: "gram-flour-besan",
      category: "Atta & Natural Flour",
      price: 260,
      originalPrice: 290,
      discountPercent: 10,
      onSale: true,
      saleTag: "Kitchen Essential",
      unit: "1 kg",
      stock: 55,
      image: "/IMAGE/chana.jpg",
      description: "100% pure de-husked brown chickpea besan, silky ground for pakoras, kadhi, chilla, and traditional sweets.",
      ingredients: "100% Ground Bengal Gram (Chana Dal)",
      packageVariants: [
        { weight: "500 g", price: 135, stock: 35 },
        { weight: "1 kg", price: 260, stock: 55 },
        { weight: "2 kg", price: 500, stock: 22 },
        { weight: "5 kg", price: 1200, stock: 12 }
      ],
      storageInstructions: "Store in moisture-proof container.",
      freshness: "Freshly milled from premium chana.",
      featured: true
    },
    {
      id: 138,
      name: "Corn Flour / Yellow Makai Ka Atta",
      slug: "corn-flour-makai-atta",
      category: "Atta & Natural Flour",
      price: 235,
      unit: "1 kg",
      stock: 40,
      image: "/IMAGE/corn.jpg",
      description: "Authentic stone-ground yellow corn flour for classic Makai ki Roti paired with Sarson ka Saag.",
      ingredients: "100% Whole Yellow Maize (Makai)",
      packageVariants: [
        { weight: "500 g", price: 125, stock: 30 },
        { weight: "1 kg", price: 235, stock: 40 },
        { weight: "2 kg", price: 450, stock: 20 },
        { weight: "5 kg", price: 1080, stock: 10 }
      ],
      storageInstructions: "Store in a cool dry jar.",
      freshness: "Naturally dried sweet maize.",
      featured: false
    },
    {
      id: 139,
      name: "Ragi Flour (Finger Millet Atta)",
      slug: "ragi-flour-finger-millet",
      category: "Atta & Natural Flour",
      price: 310,
      unit: "1 kg",
      stock: 25,
      image: "/IMAGE/ragi.jpg",
      description: "Calcium and iron powerhouse finger millet flour, excellent for healthy porridge, dosas, and baby cereals.",
      ingredients: "100% Whole Red Ragi (Finger Millet)",
      packageVariants: [
        { weight: "500 g", price: 160, stock: 20 },
        { weight: "1 kg", price: 310, stock: 25 },
        { weight: "2 kg", price: 600, stock: 12 },
        { weight: "5 kg", price: 1450, stock: 6 }
      ],
      storageInstructions: "Store in airtight container.",
      freshness: "100% unadulterated whole grain.",
      featured: false
    },
    {
      id: 140,
      name: "Fresh Sugarcane Pieces (Ganna Ganderiyan)",
      slug: "fresh-sugarcane-pieces",
      category: "Sugarcane & Natural Sweeteners",
      price: 120,
      unit: "500 g",
      stock: 30,
      image: "/IMAGE/cane.jpg",
      description: "Crisp, peeled juicy sugarcane ganderiyan cut fresh from mature Sindh stalks for natural refreshing chewing.",
      ingredients: "100% Fresh Washed Sugarcane",
      packageVariants: [
        { weight: "500 g", price: 120, stock: 30 },
        { weight: "1 kg", price: 220, stock: 25 },
        { weight: "2 kg", price: 420, stock: 15 }
      ],
      storageInstructions: "Refrigerate in a sealed container; consume within 3-4 days.",
      freshness: "Fresh daily farm harvest.",
      featured: true
    },
    {
      id: 141,
      name: "Sugarcane Molasses (Cane Sheera)",
      slug: "sugarcane-molasses-sheera",
      category: "Sugarcane & Natural Sweeteners",
      price: 340,
      unit: "500 g Jar",
      stock: 24,
      image: "/IMAGE/molases.jpg",
      description: "Rich, dark, aromatic first-boil cane molasses packed with naturally occurring minerals, iron, and potassium.",
      ingredients: "100% Concentrated Sugarcane Juice (Sheera)",
      packageVariants: [
        { weight: "250 g Jar", price: 180, stock: 20 },
        { weight: "500 g Jar", price: 340, stock: 24 },
        { weight: "1 kg Jar", price: 650, stock: 10 }
      ],
      storageInstructions: "Store at room temperature in a tightly capped jar.",
      freshness: "Pure artisanal preparation.",
      featured: false
    },
    {
      id: 142,
      name: "White Khandsari Cane Sugar",
      slug: "white-sugar-khandsari",
      category: "Sugarcane & Natural Sweeteners",
      price: 240,
      unit: "1 kg",
      stock: 45,
      image: "/IMAGE/white.jpg",
      description: "Semi-refined traditional khandsari crystal sugar, minimally processed without sulfur or chemical bleaching.",
      ingredients: "100% Natural Cane Sugar",
      packageVariants: [
        { weight: "500 g", price: 125, stock: 30 },
        { weight: "1 kg", price: 240, stock: 45 },
        { weight: "2 kg", price: 460, stock: 20 },
        { weight: "5 kg", price: 1100, stock: 10 }
      ],
      storageInstructions: "Airtight dry jar away from dampness.",
      freshness: "Chemical-free unbleached crystals.",
      featured: false
    },
    {
      id: 143,
      name: "Desi Brown Sugar (Gur Ki Shakkar)",
      slug: "brown-sugar-desi-shakkar",
      category: "Sugarcane & Natural Sweeteners",
      price: 260,
      originalPrice: 290,
      discountPercent: 10,
      onSale: true,
      saleTag: "Natural Sweetener",
      unit: "1 kg",
      stock: 50,
      image: "/IMAGE/brown.jpg",
      description: "Traditional unrefined powdered jaggery sugar retaining natural cane molasses, warm caramel notes, and minerals.",
      ingredients: "100% Unrefined Cane Sugar (Shakkar)",
      packageVariants: [
        { weight: "500 g", price: 135, stock: 35 },
        { weight: "1 kg", price: 260, stock: 50 },
        { weight: "2 kg", price: 500, stock: 25 },
        { weight: "5 kg", price: 1200, stock: 12 }
      ],
      storageInstructions: "Store in a clean, airtight glass or food-grade tin.",
      freshness: "Artisanal farm batch.",
      featured: true
    },
    {
      id: 144,
      name: "Traditional Jaggery Blocks (Desi Gur)",
      slug: "jaggery-desi-gur",
      category: "Sugarcane & Natural Sweeteners",
      price: 280,
      originalPrice: 320,
      discountPercent: 12,
      onSale: true,
      saleTag: "Winter Favorite",
      unit: "1 kg",
      stock: 60,
      image: "/IMAGE/gur.jpg",
      description: "Authentic golden-brown unrefined jaggery blocks made by boiling pure fresh sugarcane juice in traditional pans.",
      ingredients: "100% Pure Sugarcane Juice (Gur)",
      packageVariants: [
        { weight: "500 g", price: 145, stock: 40 },
        { weight: "1 kg", price: 280, stock: 60 },
        { weight: "2 kg", price: 540, stock: 25 },
        { weight: "5 kg", price: 1300, stock: 15 }
      ],
      storageInstructions: "Store in airtight container in a dry place.",
      freshness: "Fresh seasonal batch.",
      featured: true
    },
    {
      id: 145,
      name: "Whole Fresh Coconut (Pani Wala Nariyal)",
      slug: "whole-fresh-coconut-nariyal",
      category: "Fruits",
      price: 220,
      unit: "1 Whole Piece",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/79/Coconut_5.jpg",
      description: "Fresh mature whole coconut with sweet electrolyte-rich water and thick, crisp creamy coconut meat.",
      ingredients: "100% Whole Fresh Raw Coconut",
      packageVariants: [
        { weight: "1 Piece", price: 220, stock: 40 },
        { weight: "2 Pieces", price: 420, stock: 20 },
        { weight: "4 Pieces", price: 800, stock: 10 }
      ],
      storageInstructions: "Keep at room temperature until cracked; once open, refrigerate the flesh in water.",
      freshness: "Fresh coastal harvest.",
      featured: true
    },
    {
      id: 146,
      name: "Fresh Grated Coconut (Taaza Kash Nariyal)",
      slug: "fresh-grated-coconut-kash",
      category: "Fruits",
      price: 180,
      unit: "250 g",
      stock: 28,
      image: "/IMAGE/images10.png",
      
      description: "Freshly grated moist coconut flakes, ready to use for curries, coconut chutney, mithai, and baking.",
      ingredients: "100% Pure Grated Coconut Meat",
      packageVariants: [
        { weight: "250 g", price: 180, stock: 28 },
        { weight: "500 g", price: 340, stock: 20 },
        { weight: "1 kg", price: 650, stock: 10 }
      ],
      storageInstructions: "Refrigerate and use within 5 days, or freeze for up to 3 months.",
      freshness: "Freshly grated and sealed daily.",
      featured: false
    },
    {
      id: 147,
      name: "Sabut Kali Mirch (Black Peppercorns)",
      slug: "sabut-kali-mirch-black-peppercorns",
      category: "Spices & Natural Masalay",
      price: 160,
      originalPrice: 190,
      discountPercent: 16,
      onSale: true,
      saleTag: "PANTRY ESSENTIAL",
      unit: "100 g",
      stock: 45,
      image: "/IMAGE/kali.jpg",
      description: "Sun-dried bold black peppercorns offering intense pungent aroma and warm fiery bite for Pakistani curries, yakhni, and fresh table grinding.",
      ingredients: "100% Pure Whole Black Peppercorns (Piper nigrum)",
      packageVariants: [
        { weight: "50 g", price: 90, stock: 30 },
        { weight: "100 g", price: 160, stock: 45 },
        { weight: "200 g", price: 310, stock: 25 },
        { weight: "250 g", price: 380, stock: 20 },
        { weight: "500 g", price: 740, stock: 15 }
      ],
      storageInstructions: "Store in an airtight glass container away from direct sunlight and humidity.",
      freshness: "Whole peppercorns preserve volatile essential piperine oils.",
      featured: true
    },
    {
      id: 148,
      name: "Sabut Zeera (Cumin Seeds)",
      slug: "sabut-zeera-cumin-seeds",
      category: "Spices & Natural Masalay",
      price: 140,
      unit: "100 g",
      stock: 50,
      image: "https://upload.wikimedia.org/wikipedia/commons/6/6e/Cumin.JPG",
      description: "Aromatic earthy cumin seeds selected for rich tadka tempering, pulao fragrance, and raita seasoning.",
      ingredients: "100% Pure Whole Brown Cumin Seeds (Cuminum cyminum)",
      packageVariants: [
        { weight: "50 g", price: 80, stock: 30 },
        { weight: "100 g", price: 140, stock: 50 },
        { weight: "200 g", price: 270, stock: 25 },
        { weight: "250 g", price: 330, stock: 20 },
        { weight: "500 g", price: 640, stock: 15 }
      ],
      storageInstructions: "Keep sealed in a cool, dry spice cabinet.",
      freshness: "Fresh crop with high natural oil content.",
      featured: true
    },
    {
      id: 149,
      name: "Safaid Zeera (White Cumin)",
      slug: "safed-zeera-white-cumin",
      category: "Spices & Natural Masalay",
      price: 150,
      unit: "100 g",
      stock: 40,
      image: "/IMAGE/zeera.jpg",
      description: "Light-hued refined white cumin seeds with delicate sweet-warm aroma, essential for Biryani and Mughlai dishes.",
      ingredients: "100% Selected White Cumin Seeds",
      packageVariants: [
        { weight: "50 g", price: 85, stock: 25 },
        { weight: "100 g", price: 150, stock: 40 },
        { weight: "250 g", price: 360, stock: 20 },
        { weight: "500 g", price: 700, stock: 15 }
      ],
      storageInstructions: "Store in a cool dry place in airtight container.",
      freshness: "Screened and machine cleaned.",
      featured: false
    },
    {
      id: 150,
      name: "Sabut Dhania (Coriander Seeds)",
      slug: "sabut-dhania-coriander-seeds",
      category: "Spices & Natural Masalay",
      price: 95,
      unit: "100 g",
      stock: 60,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Sa-cilantro_seeds.jpg",
      description: "Crisp golden-green coriander seeds with citrusy, herbal fragrance, perfect for roasting, coarse crushing for chapli kababs and karahi.",
      ingredients: "100% Whole Coriander Seeds",
      packageVariants: [
        { weight: "100 g", price: 95, stock: 60 },
        { weight: "200 g", price: 180, stock: 35 },
        { weight: "250 g", price: 220, stock: 30 },
        { weight: "500 g", price: 420, stock: 25 }
      ],
      storageInstructions: "Store in dry airtight container.",
      freshness: "Naturally dried harvest.",
      featured: false
    },
    {
      id: 151,
      name: "Saunf (Fennel Seeds)",
      slug: "saunf-fennel-seeds",
      category: "Spices & Natural Masalay",
      price: 110,
      unit: "100 g",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/47/Fennel_seeds_11.jpg",
      description: "Sweet-aromatic green fennel seeds for post-meal digestion (mukhwas), soothing herbal teas, achari recipes, and biryani masala.",
      ingredients: "100% Natural Fennel Seeds (Foeniculum vulgare)",
      packageVariants: [
        { weight: "50 g", price: 65, stock: 30 },
        { weight: "100 g", price: 110, stock: 45 },
        { weight: "250 g", price: 260, stock: 25 },
        { weight: "500 g", price: 490, stock: 20 }
      ],
      storageInstructions: "Keep in a dry container away from steam.",
      freshness: "Bright green natural color, no artificial dyes.",
      featured: false
    },
    {
      id: 152,
      name: "Ajwain (Carom Seeds)",
      slug: "ajwain-carom-seeds",
      category: "Spices & Natural Masalay",
      price: 120,
      unit: "100 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/0/0e/Ajwain.JPG",
      description: "Pungent, thymol-rich carom seeds providing intense herbal warmth to pakoras, samosa dough, parathas, and traditional digestion remedies.",
      ingredients: "100% Pure Carom Seeds (Trachyspermum ammi)",
      packageVariants: [
        { weight: "50 g", price: 70, stock: 25 },
        { weight: "100 g", price: 120, stock: 35 },
        { weight: "200 g", price: 230, stock: 20 },
        { weight: "250 g", price: 280, stock: 15 },
        { weight: "500 g", price: 540, stock: 10 }
      ],
      storageInstructions: "Store in an airtight jar.",
      freshness: "High thymol concentration.",
      featured: false
    },
    {
      id: 153,
      name: "Methi Dana (Fenugreek Seeds)",
      slug: "methi-dana-fenugreek-seeds",
      category: "Spices & Natural Masalay",
      price: 90,
      unit: "100 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/e6/Fenugreek_seeds.jpg",
      description: "Golden-yellow rectangular fenugreek seeds with pleasant bittersweet flavor, widely used in achar, sambar, fish curries, and morning wellness water.",
      ingredients: "100% Whole Fenugreek Seeds",
      packageVariants: [
        { weight: "50 g", price: 55, stock: 25 },
        { weight: "100 g", price: 90, stock: 40 },
        { weight: "250 g", price: 210, stock: 20 },
        { weight: "500 g", price: 400, stock: 15 }
      ],
      storageInstructions: "Store in a dry cool place.",
      freshness: "Cleaned and sorted.",
      featured: false
    },
    {
      id: 154,
      name: "Rai / Sarson (Mustard Seeds)",
      slug: "rai-sarson-mustard-seeds",
      category: "Spices & Natural Masalay",
      price: 85,
      unit: "100 g",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/ef/BrownMustardSeed.JPG",
      description: "Sharp, nutty small brown-black mustard seeds for crackling tadka, daal tempering, pickling (achar), and chutneys.",
      ingredients: "100% Cleaned Black Mustard Seeds (Brassica nigra)",
      packageVariants: [
        { weight: "100 g", price: 85, stock: 45 },
        { weight: "250 g", price: 195, stock: 25 },
        { weight: "500 g", price: 370, stock: 20 }
      ],
      storageInstructions: "Airtight dry container.",
      freshness: "Crisp and oil-rich.",
      featured: false
    },
    {
      id: 155,
      name: "Kalonji (Nigella Seeds)",
      slug: "kalonji-nigella-seeds",
      category: "Spices & Natural Masalay",
      price: 130,
      unit: "100 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/71/Nigella_seeds.jpg",
      description: "Pitch-black genuine Nigella seeds celebrated in traditional remedies and bakeries for topping naan, kulchas, and authentic achar.",
      ingredients: "100% Pure Nigella sativa Seeds",
      packageVariants: [
        { weight: "50 g", price: 75, stock: 30 },
        { weight: "100 g", price: 130, stock: 40 },
        { weight: "200 g", price: 250, stock: 20 },
        { weight: "250 g", price: 300, stock: 15 },
        { weight: "500 g", price: 580, stock: 10 }
      ],
      storageInstructions: "Store in cool dry container.",
      freshness: "Pure unadulterated Kalonji.",
      featured: true
    },
    {
      id: 156,
      name: "Bari Elaichi (Black Cardamom)",
      slug: "bari-elaichi-black-cardamom",
      category: "Spices & Natural Masalay",
      price: 290,
      unit: "50 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/6/68/Black_and_green_cardamom.jpg",
      description: "Smoky, camphor-rich large black cardamom pods that lend deep rustic flavor to Biryani, Nihari, and rich beef curries.",
      ingredients: "100% Whole Black Cardamom Pods",
      packageVariants: [
        { weight: "50 g", price: 290, stock: 35 },
        { weight: "100 g", price: 560, stock: 20 },
        { weight: "250 g", price: 1350, stock: 10 }
      ],
      storageInstructions: "Airtight seal to retain smoky aroma.",
      freshness: "Large, unbroken whole pods.",
      featured: false
    },
    {
      id: 157,
      name: "Choti Elaichi (Green Cardamom)",
      slug: "choti-elaichi-green-cardamom",
      category: "Spices & Natural Masalay",
      price: 420,
      originalPrice: 480,
      discountPercent: 12,
      onSale: true,
      saleTag: "ROYAL SPICE",
      unit: "50 g",
      stock: 30,
      image: "/IMAGE/elaichi.jpg",
      description: "Plump green aromatic cardamom pods hand-selected for fragrant chai, kheer, halwa, pulao, and royal korma.",
      ingredients: "100% Natural Green Cardamom Pods (Elettaria cardamomum)",
      packageVariants: [
        { weight: "50 g", price: 420, stock: 30 },
        { weight: "100 g", price: 820, stock: 20 },
        { weight: "200 g", price: 1600, stock: 10 }
      ],
      storageInstructions: "Store sealed in glass container.",
      freshness: "Vibrant natural green, highly fragrant.",
      featured: true
    },
    {
      id: 158,
      name: "Laung (Cloves)",
      slug: "laung-cloves",
      category: "Spices & Natural Masalay",
      price: 260,
      unit: "50 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/33/Cloves.JPG",
      description: "Intensely aromatic whole cloves with unbroken crowns, offering warm sweet-spicy depth to yakhni, pulao, and garam masala.",
      ingredients: "100% Pure Whole Cloves (Syzygium aromaticum)",
      packageVariants: [
        { weight: "50 g", price: 260, stock: 35 },
        { weight: "100 g", price: 495, stock: 20 },
        { weight: "200 g", price: 960, stock: 10 }
      ],
      storageInstructions: "Airtight container away from sunlight.",
      freshness: "High eugenol oil content.",
      featured: false
    },
    {
      id: 159,
      name: "Darchini (Cinnamon Sticks)",
      slug: "darchini-cinnamon-sticks",
      category: "Spices & Natural Masalay",
      price: 160,
      unit: "100 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/a/a1/Cinnamon_sticks_2.jpg",
      description: "Naturally sweet and woody whole cinnamon rolls, ideal for infusing into hot curries, pulao, and herbal kahwa.",
      ingredients: "100% Natural Cinnamon Quills",
      packageVariants: [
        { weight: "50 g", price: 90, stock: 30 },
        { weight: "100 g", price: 160, stock: 40 },
        { weight: "200 g", price: 310, stock: 25 },
        { weight: "250 g", price: 380, stock: 20 },
        { weight: "500 g", price: 740, stock: 15 }
      ],
      storageInstructions: "Store in a dry airtight jar.",
      freshness: "Fragrant dried inner bark.",
      featured: false
    },
    {
      id: 160,
      name: "Tez Patta (Bay Leaves)",
      slug: "tez-patta-bay-leaves",
      category: "Spices & Natural Masalay",
      price: 70,
      unit: "50 g",
      stock: 50,
      image: "/IMAGE/pata.jpg",
      description: "Selected whole dried Indian bay leaves (Tez Patta) that infuse subtle sweet herbal aroma into simmering biryani and gravies.",
      ingredients: "100% Dried Whole Bay Leaves (Cinnamomum tamala)",
      packageVariants: [
        { weight: "50 g", price: 70, stock: 50 },
        { weight: "100 g", price: 130, stock: 35 },
        { weight: "250 g", price: 300, stock: 20 }
      ],
      storageInstructions: "Store dry in sealed pack.",
      freshness: "Whole unbroken green-olive leaves.",
      featured: false
    },
    {
      id: 161,
      name: "Badiyan Phool (Star Anise)",
      slug: "badiyan-phool-star-anise",
      category: "Spices & Natural Masalay",
      price: 190,
      unit: "50 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Illicium_verum_in_HDR.jpg",
      description: "Star-shaped whole spice pods with distinct sweet liquorice fragrance, an absolute signature for Karachi Degi Biryani.",
      ingredients: "100% Whole Star Anise (Illicium verum)",
      packageVariants: [
        { weight: "50 g", price: 190, stock: 35 },
        { weight: "100 g", price: 360, stock: 20 },
        { weight: "250 g", price: 850, stock: 10 }
      ],
      storageInstructions: "Airtight container.",
      freshness: "Whole eight-pointed pods with seeds.",
      featured: false
    },
    {
      id: 162,
      name: "Jaifal (Whole Nutmeg)",
      slug: "jaifal-whole-nutmeg",
      category: "Spices & Natural Masalay",
      price: 240,
      unit: "50 g",
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Biji_Pala_Bubuk.jpg/2560px-Biji_Pala_Bubuk.jpg",
      stock: 30,
      description: "Whole hard nutmeg kernels that release intoxicating sweet-spiced aroma upon fresh grating for Nihari, Qorma, and desserts.",
      ingredients: "100% Whole Nutmeg (Myristica fragrans)",
      packageVariants: [
        { weight: "50 g", price: 240, stock: 30 },
        { weight: "100 g", price: 460, stock: 20 }
      ],
      storageInstructions: "Keep in a cool, dark spice jar.",
      freshness: "Solid whole nuts.",
      featured: false
    },
    {
      id: 163,
      name: "Javitri (Whole Mace)",
      slug: "javitri-whole-mace",
      category: "Spices & Natural Masalay",
      price: 340,
      unit: "50 g",
      stock: 25,
      image: "/IMAGE/javitri.jpg",
      description: "Delicate golden-orange lace blades of mace with warm, elegant floral-nutty flavor for Mughlai royal dishes and garam masala.",
      ingredients: "100% Pure Whole Mace Blades",
      packageVariants: [
        { weight: "50 g", price: 340, stock: 25 },
        { weight: "100 g", price: 660, stock: 15 }
      ],
      storageInstructions: "Airtight container away from moisture.",
      freshness: "Intact bright blades.",
      featured: false
    },
    {
      id: 164,
      name: "Sabut Lal Mirch (Whole Red Chillies)",
      slug: "sabut-lal-mirch-whole-red-chillies",
      category: "Spices & Natural Masalay",
      price: 110,
      unit: "100 g",
      stock: 45,
      image: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=900&q=80",
      description: "Crisp sun-dried whole red chillies from Sindh, delivering vibrant red color and authentic fiery kick to daal tadka and baghar.",
      ingredients: "100% Sun-Dried Whole Red Chillies",
      packageVariants: [
        { weight: "100 g", price: 110, stock: 45 },
        { weight: "200 g", price: 210, stock: 30 },
        { weight: "250 g", price: 260, stock: 25 },
        { weight: "500 g", price: 490, stock: 20 }
      ],
      storageInstructions: "Keep in a dry container.",
      freshness: "Clean stems and crisp texture.",
      featured: true
    },
    {
      id: 165,
      name: "Sukha Lehsan (Dried Garlic Flakes)",
      slug: "sukha-lehsan-dried-garlic",
      category: "Spices & Natural Masalay",
      price: 140,
      unit: "100 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/2/26/Ground-Garlic_31534-480x360_%284904476773%29.jpg",
      description: "Dehydrated pure garlic flakes and cloves that reconstitute rapidly with robust garlicky punch for roasts, soups, and dry rubs.",
      ingredients: "100% Dehydrated Garlic",
      packageVariants: [
        { weight: "50 g", price: 80, stock: 25 },
        { weight: "100 g", price: 140, stock: 35 },
        { weight: "250 g", price: 330, stock: 20 },
        { weight: "500 g", price: 620, stock: 10 }
      ],
      storageInstructions: "Store sealed away from steam.",
      freshness: "No preservatives or sulfur.",
      featured: false
    },
    {
      id: 166,
      name: "Sukha Adrak (Dried Ginger / Sabut Sonth)",
      slug: "sukha-adrak-dried-ginger-sonth",
      category: "Spices & Natural Masalay",
      price: 170,
      unit: "100 g",
      stock: 35,
      image: "/IMAGE/sonth.jpg",
      description: "Clean dried whole ginger roots (Sonth) providing deep soothing heat for herbal decoctions, tea, and homemade digestive powders.",
      ingredients: "100% Sun-Dried Whole Ginger Root",
      packageVariants: [
        { weight: "50 g", price: 95, stock: 25 },
        { weight: "100 g", price: 170, stock: 35 },
        { weight: "250 g", price: 400, stock: 20 },
        { weight: "500 g", price: 780, stock: 15 }
      ],
      storageInstructions: "Airtight glass container.",
      freshness: "Fiber-rich naturally cured rhizomes.",
      featured: false
    },
    {
      id: 167,
      name: "Haldi Powder (Pure Turmeric)",
      slug: "haldi-powder-turmeric",
      category: "Spices & Natural Masalay",
      price: 110,
      unit: "100 g",
      stock: 60,
      image: "/IMAGE/tumeric.jpg",
      description: "High-curcumin stone-ground pure turmeric powder with brilliant deep golden color and natural earthy wellness aroma.",
      ingredients: "100% Stone-Ground Turmeric Rhizomes (Curcuma longa)",
      packageVariants: [
        { weight: "50 g", price: 65, stock: 30 },
        { weight: "100 g", price: 110, stock: 60 },
        { weight: "200 g", price: 210, stock: 35 },
        { weight: "250 g", price: 260, stock: 30 },
        { weight: "500 g", price: 490, stock: 25 }
      ],
      storageInstructions: "Store in a dark, dry container to preserve curcumin.",
      freshness: "Zero artificial food color or starch filler.",
      featured: true
    },
    {
      id: 168,
      name: "Lal Mirch Powder (Red Chilli Powder)",
      slug: "lal-mirch-powder-red-chilli",
      category: "Spices & Natural Masalay",
      price: 120,
      unit: "100 g",
      stock: 55,
      image: "/IMAGE/lal.jpg",
      description: "Finely milled pure red chilli powder offering balanced medium-hot heat and natural crimson color for daily Pakistani cooking.",
      ingredients: "100% Ground Red Chillies",
      packageVariants: [
        { weight: "50 g", price: 70, stock: 30 },
        { weight: "100 g", price: 120, stock: 55 },
        { weight: "200 g", price: 230, stock: 35 },
        { weight: "250 g", price: 280, stock: 30 },
        { weight: "500 g", price: 530, stock: 25 }
      ],
      storageInstructions: "Keep tightly sealed in a cool, dark spice box.",
      freshness: "Freshly ground without added sawdust or color.",
      featured: false
    },
    {
      id: 169,
      name: "Dhania Powder (Coriander Powder)",
      slug: "dhania-powder-coriander",
      category: "Spices & Natural Masalay",
      price: 100,
      unit: "100 g",
      stock: 50,
      image: "/IMAGE/powder.jpg",
      description: "Freshly ground coriander seed powder with sweet, gentle citrus aroma that thickens gravies and enriches daily salan.",
      ingredients: "100% Pure Coriander Seeds",
      packageVariants: [
        { weight: "50 g", price: 60, stock: 30 },
        { weight: "100 g", price: 100, stock: 50 },
        { weight: "200 g", price: 190, stock: 35 },
        { weight: "250 g", price: 230, stock: 30 },
        { weight: "500 g", price: 440, stock: 25 }
      ],
      storageInstructions: "Airtight dry container.",
      freshness: "Aromatic cold-ground powder.",
      featured: false
    },
    {
      id: 170,
      name: "Zeera Powder (Cumin Powder)",
      slug: "zeera-powder-cumin",
      category: "Spices & Natural Masalay",
      price: 150,
      unit: "100 g",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Cumin_powder_jeera.jpg",
      description: "Roasted and finely milled cumin powder with deep earthy aroma, ideal for raita, dahi baray, and finishing curries.",
      ingredients: "100% Roasted Ground Cumin Seeds",
      packageVariants: [
        { weight: "50 g", price: 85, stock: 25 },
        { weight: "100 g", price: 150, stock: 45 },
        { weight: "200 g", price: 290, stock: 25 },
        { weight: "250 g", price: 350, stock: 20 },
        { weight: "500 g", price: 680, stock: 15 }
      ],
      storageInstructions: "Keep sealed to preserve roasted oils.",
      freshness: "Freshly milled in small batches.",
      featured: false
    },
    {
      id: 171,
      name: "Kali Mirch Powder (Black Pepper Powder)",
      slug: "kali-mirch-powder-black-pepper",
      category: "Spices & Natural Masalay",
      price: 170,
      unit: "100 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/2/22/Ground_black_pepper.jpg",
      description: "Pure freshly ground black pepper with sharp zesty heat, perfect for seasoning eggs, steaks, soups, and white karahi.",
      ingredients: "100% Pure Ground Black Peppercorns",
      packageVariants: [
        { weight: "50 g", price: 95, stock: 30 },
        { weight: "100 g", price: 170, stock: 40 },
        { weight: "200 g", price: 330, stock: 25 },
        { weight: "250 g", price: 400, stock: 20 },
        { weight: "500 g", price: 780, stock: 15 }
      ],
      storageInstructions: "Store in airtight spice shaker.",
      freshness: "No added papayas seeds or husk.",
      featured: false
    },
    {
      id: 172,
      name: "Garam Masala (Shahi Royal Blend)",
      slug: "garam-masala-shahi-blend",
      category: "Spices & Natural Masalay",
      price: 210,
      originalPrice: 240,
      discountPercent: 12,
      onSale: true,
      saleTag: "BEST SELLER",
      unit: "100 g",
      stock: 45,
      image: "/IMAGE/royal.jpg",
      description: "Authentic blend of cardamom, cloves, cinnamon, star anise, cumin, and black pepper for the classic Pakistani finishing touch.",
      ingredients: "Cumin, Coriander, Black Pepper, Cloves, Cinnamon, Cardamom, Bay Leaves, Mace",
      packageVariants: [
        { weight: "50 g", price: 115, stock: 30 },
        { weight: "100 g", price: 210, stock: 45 },
        { weight: "200 g", price: 400, stock: 25 },
        { weight: "250 g", price: 490, stock: 20 },
        { weight: "500 g", price: 940, stock: 15 }
      ],
      storageInstructions: "Keep tightly sealed in a cool dry cabinet.",
      freshness: "Traditional slow-roasted whole spice blend.",
      featured: true
    },
    {
      id: 173,
      name: "Chaat Masala (Karachi Street Style)",
      slug: "chaat-masala-karachi-street",
      category: "Spices & Natural Masalay",
      price: 130,
      unit: "100 g",
      stock: 50,
      image: "/IMAGE/spice.jpg",
      description: "Tangy, zesty, and spicy blend with black salt, amchur, and roasted cumin for fruit chaat, dahi baray, and fries.",
      ingredients: "Amchur (Dry Mango), Black Salt, Cumin, Red Chilli, Black Pepper, Ginger, Ajwain",
      packageVariants: [
        { weight: "50 g", price: 75, stock: 30 },
        { weight: "100 g", price: 130, stock: 50 },
        { weight: "200 g", price: 250, stock: 30 },
        { weight: "250 g", price: 300, stock: 25 },
        { weight: "500 g", price: 580, stock: 20 }
      ],
      storageInstructions: "Airtight seal to prevent moisture clumping.",
      freshness: "Zesty street style seasoning.",
      featured: false
    },
    {
      id: 183,
      name: "Chatpata Masala (Tangy Snack Sprinkler)",
      slug: "chatpata-masala-snack-sprinkler",
      category: "Spices & Natural Masalay",
      price: 120,
      unit: "100 g",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/8e/Chana_masala.jpg",
      description: "Mouthwatering tangy-spicy sprinkler with black salt, lemon crystals, and mint notes for samosas, popcorn, and fruit bowls.",
      ingredients: "Black Salt, Amchur, Cumin, Red Chilli, Mint Powder, Black Pepper, Citric Touch",
      packageVariants: [
        { weight: "50 g", price: 70, stock: 30 },
        { weight: "100 g", price: 120, stock: 45 },
        { weight: "200 g", price: 230, stock: 25 },
        { weight: "250 g", price: 280, stock: 20 },
        { weight: "500 g", price: 540, stock: 15 }
      ],
      storageInstructions: "Keep tightly sealed to prevent moisture absorption.",
      freshness: "Extra crisp, zesty kick.",
      featured: false
    },
    {
      id: 184,
      name: "Sonth Powder (Dry Ginger Powder)",
      slug: "sonth-powder-dry-ginger",
      category: "Spices & Natural Masalay",
      price: 160,
      unit: "100 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/c/c4/Ginger_powder.JPG",
      description: "Fine culinary dry ginger powder (Sonth) with soothing warming heat for herbal chai, winter panjiri, saunth chutney, and baking.",
      ingredients: "100% Pure Dried Ginger Root (Zingiber officinale)",
      packageVariants: [
        { weight: "50 g", price: 90, stock: 25 },
        { weight: "100 g", price: 160, stock: 40 },
        { weight: "200 g", price: 310, stock: 25 },
        { weight: "250 g", price: 380, stock: 20 },
        { weight: "500 g", price: 740, stock: 15 }
      ],
      storageInstructions: "Airtight jar away from humidity.",
      freshness: "Sun-dried natural rhizome grind.",
      featured: true
    },

    // -------------------------------------------------------------------
    // SUNNAH FOODS & PROPHETIC FOODS
    // -------------------------------------------------------------------
    {
      id: 200,
      name: "Ajwa Dates (Khajoor)",
      slug: "ajwa-dates-khajoor",
      category: "Sunnah Foods & Prophetic Foods",
      price: 480,
      unit: "250 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/72/DATES.jpg",
      description: "Premium dark Ajwa dates from Al-Madinah Al-Munawwarah, Saudi Arabia. Ajwa dates are specifically mentioned in authentic Hadith. Naturally sweet with a soft, slightly dry flesh. No added sugar, no preservatives.",
      ingredients: "100% Pure Ajwa Dates (Phoenix dactylifera) — no additives, no sugar, no preservatives",
      allergenInfo: "Tree Fruits. Free from gluten, dairy, nuts.",
      countryOfOrigin: "Saudi Arabia (Al-Madinah)",
      storageInstructions: "Store in a cool, dry place or refrigerate. Consume within 12 months.",
      packageVariants: [
        { weight: "250 g", price: 480, stock: 40 },
        { weight: "500 g", price: 920, stock: 25 },
        { weight: "1 kg", price: 1800, stock: 15 },
      ],
      featured: true,
    },
    {
      id: 201,
      name: "Safawi Dates",
      slug: "safawi-dates",
      category: "Sunnah Foods & Prophetic Foods",
      price: 420,
      unit: "250 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/17/Dates_on_date_palm.jpg",
      description: "Deep black soft Safawi dates from Madinah region, Saudi Arabia. Rich in natural sugars, iron, and fibre. Smooth-textured with a mild caramel sweetness. No additives.",
      ingredients: "100% Pure Safawi Dates (Phoenix dactylifera)",
      allergenInfo: "Tree Fruits. Free from gluten and dairy.",
      countryOfOrigin: "Saudi Arabia",
      storageInstructions: "Store in a cool dry place. Refrigerate after opening.",
      packageVariants: [
        { weight: "250 g", price: 420, stock: 35 },
        { weight: "500 g", price: 800, stock: 20 },
      ],
    },
    {
      id: 202,
      name: "Medjool Dates (Premium)",
      slug: "medjool-dates-premium",
      category: "Sunnah Foods & Prophetic Foods",
      price: 650,
      unit: "250 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/7e/Medjool-Date.jpg",
      description: "King of dates — large, moist, and intensely sweet Medjool dates. Naturally soft with a rich caramel flavour. Excellent natural sweetener and energy food.",
      ingredients: "100% Pure Medjool Dates (Phoenix dactylifera)",
      allergenInfo: "Tree Fruits.",
      countryOfOrigin: "Jordan / Palestine / UAE",
      storageInstructions: "Refrigerate to maintain softness. Shelf life 12 months.",
      packageVariants: [
        { weight: "250 g", price: 650, stock: 30 },
        { weight: "500 g", price: 1250, stock: 15 },
      ],
    },
    {
      id: 203,
      name: "Mabroom Dates",
      slug: "mabroom-dates",
      category: "Sunnah Foods & Prophetic Foods",
      price: 390,
      unit: "250 g",
      stock: 28,
      image: "https://images.unsplash.com/photo-1593085512500-5d55148d6f0d?auto=format&fit=crop&w=900&q=80",
      description: "Long, slim Mabroom dates with firm-chewy texture and mild sweetness. Grown in Saudi Arabia. High in natural fibre and potassium.",
      ingredients: "100% Pure Mabroom Dates (Phoenix dactylifera)",
      allergenInfo: "Tree Fruits.",
      countryOfOrigin: "Saudi Arabia",
      storageInstructions: "Store in cool dry place away from moisture.",
      packageVariants: [
        { weight: "250 g", price: 390, stock: 28 },
        { weight: "500 g", price: 750, stock: 15 },
      ],
    },
    {
      id: 204,
      name: "Talbina Mix (Barley & Honey)",
      slug: "talbina-mix-barley-honey",
      category: "Sunnah Foods & Prophetic Foods",
      price: 320,
      unit: "250 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/71/Talbinah.jpg",
      description: "Traditional Talbina preparation mix made from finely ground barley flour. Talbina (a porridge made from barley flour and milk or water) is referenced in authentic Hadith as a comforting food. This mix contains only whole barley flour — no additives, no artificial flavours. Prepare by simmering with water or milk and optional natural honey. Note: Talbina is a traditional food preparation, not a medicine or cure.",
      ingredients: "100% Whole Barley Flour (Hordeum vulgare) — stone ground, no additives",
      allergenInfo: "Contains Gluten (Barley).",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container in a cool, dry place.",
      packageVariants: [
        { weight: "250 g", price: 320, stock: 35 },
        { weight: "500 g", price: 600, stock: 20 },
        { weight: "1 kg", price: 1150, stock: 10 },
      ],
      featured: true,
    },
    {
      id: 205,
      name: "Natural Sidr Honey",
      slug: "natural-sidr-honey",
      category: "Sunnah Foods & Prophetic Foods",
      price: 490,
      unit: "250 g",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/47/Honey_jar_%28411317929%29.jpg",
      description: "Pure Sidr (Lote tree) honey — one of the most prized natural honeys. Honey is specifically mentioned in the Quran (Surah An-Nahl 16:69) as containing a 'healing for people'. This is a food product and no medical claims are made. Raw, unfiltered, unpasteurized. Dark amber colour with thick consistency.",
      ingredients: "100% Pure Raw Sidr Honey (Ziziphus tree blossom). No additives, no heat treatment.",
      allergenInfo: "Natural honey. Not suitable for infants under 12 months.",
      countryOfOrigin: "Pakistan / Yemen",
      storageInstructions: "Store at room temperature away from direct sunlight. Do not refrigerate.",
      packageVariants: [
        { weight: "250 g", price: 490, stock: 25 },
        { weight: "500 g", price: 950, stock: 15 },
        { weight: "1 kg", price: 1850, stock: 8 },
      ],
      featured: true,
    },
    {
      id: 206,
      name: "Black Seed Oil (Kalonji Oil)",
      slug: "black-seed-oil-kalonji",
      category: "Sunnah Foods & Prophetic Foods",
      price: 380,
      unit: "100 ml",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/53/Nigella_sativa_oil.jpg",
      description: "Cold-pressed pure Nigella sativa (black seed / kalonji) oil. Black seed is mentioned in an authentic Hadith as containing 'a cure for every disease except death' — this is a religious statement and not a medical or therapeutic claim. This is a culinary/food product only. Used in traditional food preparations, dressings, and as a supplement.",
      ingredients: "100% Cold-Pressed Nigella sativa (Black Seed) Oil",
      allergenInfo: "Free from common allergens. Consult a physician before use if pregnant or on medication.",
      countryOfOrigin: "Pakistan / Egypt",
      storageInstructions: "Store in a cool, dark place. Refrigerate after opening.",
      packageVariants: [
        { weight: "100 ml", price: 380, stock: 30 },
        { weight: "250 ml", price: 850, stock: 18 },
      ],
    },
    {
      id: 207,
      name: "Whole Green Olives (Brine Cured)",
      slug: "whole-green-olives",
      category: "Sunnah Foods & Prophetic Foods",
      price: 280,
      unit: "200 g",
      stock: 32,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/51/Green_olives.jpg",
      description: "Whole green olives preserved in natural brine. Olives and olive oil are mentioned in the Quran (Surah Al-Mu'minun 23:20 and Surah Al-Tin 95:1) as blessed fruits. These are pitted green olives — firm texture, mild salty flavour.",
      ingredients: "Green Olives, Water, Salt, Citric Acid (preservative)",
      allergenInfo: "No common allergens.",
      countryOfOrigin: "Turkey / Morocco",
      storageInstructions: "Keep refrigerated after opening. Use within 2 weeks of opening.",
    },
    {
      id: 208,
      name: "Apple Cider Vinegar (Raw, Unfiltered)",
      slug: "apple-cider-vinegar-raw",
      category: "Sunnah Foods & Prophetic Foods",
      price: 240,
      unit: "500 ml",
      stock: 40,
      image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?auto=format&fit=crop&w=900&q=80",
      description: "Raw, unfiltered apple cider vinegar with the 'mother'. Vinegar (khal) is mentioned in authentic Hadith as a blessed condiment. This is a food-grade vinegar for culinary use — salad dressings, marinades, and food preservation.",
      ingredients: "Fermented Apple Juice, Water, Acetic Acid Bacteria (Acetobacter) Culture",
      allergenInfo: "Free from common allergens. Contains natural acetic acid.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store at room temperature. Shake before use.",
    },
    {
      id: 209,
      name: "Pumpkin (Sweet Red / Kaddu)",
      slug: "pumpkin-kaddu-fresh",
      category: "Sunnah Foods & Prophetic Foods",
      price: 80,
      unit: "Per kg",
      stock: 50,
      image: "https://upload.wikimedia.org/wikipedia/commons/9/99/Pumpkins.jpg",
      description: "Fresh red pumpkin (kaddu). The Prophet Muhammad (ﷺ) is reported to have liked pumpkin (Hadith, Tirmidhi). Rich in beta-carotene, potassium, and fibre. Used in curries, halwa, soups, and sweets.",
      ingredients: "Fresh Pumpkin (Cucurbita maxima)",
      allergenInfo: "No allergens.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in a cool dry place. Use cut pieces within 3 days refrigerated.",
    },
    {
      id: 210,
      name: "Watermelon (Seasonal)",
      slug: "watermelon-seasonal",
      category: "Sunnah Foods & Prophetic Foods",
      price: 120,
      unit: "Per kg",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/b9/Watermelon.jpg",
      description: "Fresh seasonal watermelon. Mentioned in authentic Hadith — the Prophet (ﷺ) would eat watermelon with fresh dates. High water content, natural sugars, and lycopene. Available seasonally (June—September).",
      ingredients: "Fresh Watermelon (Citrullus lanatus)",
      allergenInfo: "No allergens.",
      countryOfOrigin: "Pakistan (Sindh / Punjab)",
      storageInstructions: "Keep whole at room temperature. Refrigerate after cutting.",
    },
    {
      id: 211,
      name: "Wild Forest Honey (Raw)",
      slug: "wild-forest-honey-raw",
      category: "Sunnah Foods & Prophetic Foods",
      price: 350,
      unit: "250 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/7f/Honey_%28Italian-miele%29_in_a_jar.jpg",
      description: "Pure wild forest honey collected from natural hives in northern Pakistan (KPK and Gilgit-Baltistan). Unprocessed, raw, with natural pollen and enzymes intact. Light amber colour.",
      ingredients: "100% Raw Natural Honey",
      allergenInfo: "Not suitable for infants under 12 months.",
      countryOfOrigin: "Pakistan (KPK / Gilgit-Baltistan)",
      storageInstructions: "Store at room temperature. Natural crystallisation is normal.",
      packageVariants: [
        { weight: "250 g", price: 350, stock: 28 },
        { weight: "500 g", price: 680, stock: 15 },
      ],
    },
    {
      id: 212,
      name: "Pomegranate (Anar)",
      slug: "pomegranate-anar",
      category: "Sunnah Foods & Prophetic Foods",
      price: 160,
      unit: "Per kg",
      stock: 35,
      image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=900&q=80",
      description: "Fresh pomegranate (Anar). Pomegranate is mentioned in the Quran (Surah Al-An'am 6:99 and 6:141) among the fruits of paradise. Rich in antioxidants, vitamin C, and natural polyphenols.",
      ingredients: "Fresh Pomegranate (Punica granatum)",
      allergenInfo: "No allergens.",
      countryOfOrigin: "Pakistan (Kandahar / Balochistan)",
      storageInstructions: "Store at room temperature or refrigerate up to 2 weeks.",
    },
    {
      id: 213,
      name: "Figs (Anjeer) — Dried",
      slug: "dried-figs-anjeer",
      category: "Sunnah Foods & Prophetic Foods",
      price: 360,
      unit: "200 g",
      stock: 30,
      image: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=900&q=80",
      description: "Naturally dried Figs (Anjeer). Figs (at-tin) are specifically named in the Quran (Surah At-Tin 95:1) as one of the sworn fruits. Naturally sweet, high in fibre, iron, and calcium.",
      ingredients: "100% Dried Figs (Ficus carica) — no added sugar, no preservatives",
      allergenInfo: "No common allergens.",
      countryOfOrigin: "Turkey / Afghanistan",
      storageInstructions: "Store in airtight container in cool dry place. Up to 12 months.",
      packageVariants: [
        { weight: "200 g", price: 360, stock: 30 },
        { weight: "500 g", price: 850, stock: 15 },
      ],
    },
    {
      id: 214,
      name: "Grape Raisins (Kishmish) — Natural",
      slug: "grape-raisins-kishmish",
      category: "Sunnah Foods & Prophetic Foods",
      price: 220,
      unit: "250 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/82/Raisins.jpg",
      description: "Sun-dried natural raisins (kishmish) without added oil or sugar. Grapes are mentioned in the Quran (Surah Al-Baqarah 2:266, Surah Ya-Sin 36:34). High in natural sugars, iron, and potassium.",
      ingredients: "100% Dried Grapes — sun dried, no added preservatives or oil",
      allergenInfo: "No common allergens.",
      countryOfOrigin: "Afghanistan / Iran",
      storageInstructions: "Store in a cool dry place or refrigerate.",
    },

    // -------------------------------------------------------------------
    // DATES & NATURAL SWEETENERS
    // -------------------------------------------------------------------
    {
      id: 220,
      name: "Date Syrup (Dibis)",
      slug: "date-syrup-dibis",
      category: "Dates & Natural Sweeteners",
      price: 320,
      unit: "250 ml",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/ed/Date_syrup.jpg",
      description: "Pure date molasses (Dibis) made by pressing natural dates. A traditional Middle Eastern natural sweetener used in baking, desserts, and porridge. No added sugar, no preservatives.",
      ingredients: "100% Pressed Date Extract (Phoenix dactylifera)",
      allergenInfo: "Tree Fruits.",
      countryOfOrigin: "Iraq / Saudi Arabia",
      storageInstructions: "Store at room temperature. Refrigerate after opening.",
    },
    {
      id: 221,
      name: "Coconut Sugar (Nariyal Shakkar)",
      slug: "coconut-sugar-natural",
      category: "Dates & Natural Sweeteners",
      price: 280,
      unit: "250 g",
      stock: 32,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Gula_kelapa.jpg",
      description: "Unrefined coconut palm sugar made from coconut flower nectar. Lower glycaemic index than refined white sugar. Mild caramel flavour. Use as a 1:1 replacement for regular sugar in baking.",
      ingredients: "100% Coconut Palm Nectar, evaporated and granulated",
      allergenInfo: "Tree Nuts (Coconut).",
      countryOfOrigin: "Indonesia / Philippines",
      storageInstructions: "Store in airtight container away from moisture.",
    },
    {
      id: 222,
      name: "Raw Jaggery Powder (Shakkar / Gur Powder)",
      slug: "raw-jaggery-powder-shakkar",
      category: "Dates & Natural Sweeteners",
      price: 180,
      unit: "500 g",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/13/Jaggery.jpg",
      description: "Fine ground raw jaggery (Shakkar) from sugarcane juice. Unrefined, retains natural molasses minerals. Traditional sweetener used in Pakistani desserts, chai, and baking.",
      ingredients: "100% Raw Sugarcane Jaggery — no additives, no bleaching",
      allergenInfo: "No common allergens.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container in cool dry place.",
      packageVariants: [
        { weight: "500 g", price: 180, stock: 45 },
        { weight: "1 kg", price: 340, stock: 25 },
      ],
    },

    // -------------------------------------------------------------------
    // SEEDS & SUPERFOODS
    // -------------------------------------------------------------------
    {
      id: 230,
      name: "Chia Seeds",
      slug: "chia-seeds",
      category: "Seeds & Superfoods",
      price: 320,
      unit: "200 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/0/0b/Chia_Seeds_macro_1.jpg",
      description: "Whole black chia seeds (Salvia hispanica). High in omega-3 fatty acids, fibre, protein, and calcium. When soaked in water, form a gel. Use in puddings, smoothies, yogurt, and baked goods.",
      ingredients: "100% Whole Chia Seeds",
      allergenInfo: "No common allergens. May be processed in a facility handling tree nuts.",
      countryOfOrigin: "Mexico / Bolivia",
      storageInstructions: "Store in airtight container in cool dry place.",
    },
    {
      id: 231,
      name: "Flaxseeds (Alsi) — Ground & Whole",
      slug: "flaxseeds-alsi",
      category: "Seeds & Superfoods",
      price: 180,
      unit: "250 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/f5/Flaxseed.jpg",
      description: "Whole brown flaxseeds (alsi / Linum usitatissimum). Rich in omega-3 ALA, lignans, and soluble fibre. Add to bread dough, smoothies, and Pakistani atta for nutritional boost.",
      ingredients: "100% Whole Flaxseeds (Linum usitatissimum)",
      allergenInfo: "No common allergens.",
      countryOfOrigin: "Pakistan / Canada",
      storageInstructions: "Store whole seeds in airtight container. Grind as needed — ground seeds go rancid faster.",
      packageVariants: [
        { weight: "250 g", price: 180, stock: 40 },
        { weight: "500 g", price: 340, stock: 22 },
      ],
    },
    {
      id: 232,
      name: "Hemp Seeds (Hulled)",
      slug: "hemp-seeds-hulled",
      category: "Seeds & Superfoods",
      price: 420,
      unit: "200 g",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/57/Hempseed.jpg",
      description: "Hulled hemp hearts from industrial hemp (Cannabis sativa L.). Complete plant protein containing all 9 essential amino acids. Rich in omega-3 and omega-6. Soft texture, mild nutty flavour. These are food-grade hulled seeds.",
      ingredients: "100% Hulled Hemp Seeds (Cannabis sativa L.) — Food grade, industrial hemp",
      allergenInfo: "No common allergens. May contain traces of tree nuts.",
      countryOfOrigin: "Canada",
      storageInstructions: "Refrigerate after opening. Use within 3 months.",
    },
    {
      id: 233,
      name: "Moringa Leaf Powder (Sohanjana)",
      slug: "moringa-leaf-powder",
      category: "Seeds & Superfoods",
      price: 260,
      unit: "100 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/2/2e/DrumstickFlower.jpg",
      description: "Pure dried Moringa oleifera leaf powder (Sohanjana). A traditional plant known in Pakistan and South Asia. Rich in vitamins A, C, and mineral content. Use in smoothies, chai, daal, or added to atta dough. Food product — no medical claims.",
      ingredients: "100% Dried Moringa oleifera Leaf Powder — no fillers, no preservatives",
      allergenInfo: "No common allergens. Consult a physician if pregnant or on medication.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container away from sunlight and moisture.",
    },
    {
      id: 234,
      name: "Sunflower Seeds (Raw)",
      slug: "sunflower-seeds-raw",
      category: "Seeds & Superfoods",
      price: 160,
      unit: "250 g",
      stock: 38,
      image: "https://images.unsplash.com/photo-1517093157656-b9eccef91cb1?auto=format&fit=crop&w=900&q=80",
      description: "Raw hulled sunflower seeds. High in vitamin E, magnesium, and healthy fats. Eat as a snack, add to salads, baked goods, or mix into atta for nutrition.",
      ingredients: "100% Raw Hulled Sunflower Seeds (Helianthus annuus)",
      allergenInfo: "No common allergens. Processed in facility with tree nuts.",
      countryOfOrigin: "Pakistan / Ukraine",
      storageInstructions: "Store in airtight container in a cool dry place.",
    },

    // -------------------------------------------------------------------
    // HEALTHY BAKERY & ATTA PRODUCTS
    // -------------------------------------------------------------------
    {
      id: 240,
      name: "Whole Wheat Atta (Fine Ground)",
      slug: "whole-wheat-atta-fine",
      category: "Healthy Bakery & Atta Products",
      price: 220,
      unit: "1 kg",
      stock: 60,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/45/Grains_and_flour.jpg",
      description: "Fine stone-ground whole wheat atta (100% whole grain). Contains bran, germ, and endosperm. Higher fibre and nutrient content than maida. Suitable for bread, roti, biscuits, and cakes. This is not maida — it is genuine whole wheat flour.",
      ingredients: "100% Whole Wheat (Triticum aestivum) — stone ground, no bleaching, no additives",
      allergenInfo: "Contains Gluten (Wheat).",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container. Best used within 3 months.",
      packageVariants: [
        { weight: "1 kg", price: 220, stock: 60 },
        { weight: "2 kg", price: 420, stock: 35 },
        { weight: "5 kg", price: 980, stock: 20 },
      ],
      featured: true,
    },
    {
      id: 241,
      name: "Oat Flour (Whole Grain)",
      slug: "oat-flour-whole-grain",
      category: "Healthy Bakery & Atta Products",
      price: 280,
      unit: "500 g",
      stock: 32,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/5b/Yulaf_unu.jpg",
      description: "Finely milled whole grain oat flour. Naturally gluten-managed (check label for dedicated oat certification). Use in pancakes, muffins, cookies, and as a partial wheat flour substitute for a tender crumb.",
      ingredients: "100% Whole Grain Oats, milled into flour",
      allergenInfo: "Contains Oats. Processed in a wheat facility — not suitable for coeliac disease.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container in cool dry place.",
    },
    {
      id: 242,
      name: "Almond Flour (Blanched)",
      slug: "almond-flour-blanched",
      category: "Healthy Bakery & Atta Products",
      price: 480,
      unit: "250 g",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/1/11/Almond_meal_by_hand.jpg",
      description: "Finely blanched almond flour made from skinned whole almonds. Gluten-free, grain-free, low-carb. High in healthy fats and protein. Use in nankhatai, cakes, macarons, and keto-friendly baking.",
      ingredients: "100% Blanched Almonds, finely milled — no additives",
      allergenInfo: "Tree Nuts (Almonds). Gluten-Free (dedicated facility).",
      countryOfOrigin: "USA / Pakistan",
      storageInstructions: "Refrigerate after opening. Use within 6 months.",
    },
    {
      id: 243,
      name: "Baking Powder (Aluminium-Free)",
      slug: "baking-powder-aluminium-free",
      category: "Healthy Bakery & Atta Products",
      price: 120,
      unit: "100 g",
      stock: 50,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/81/Sodium_bicarbonate.jpg",
      description: "Double-acting baking powder without aluminium compounds (sodium aluminium sulphate). Leavening agent for cakes, biscuits, and bread. Aluminium-free for a cleaner-tasting bake.",
      ingredients: "Sodium Bicarbonate, Cream of Tartar, Corn Starch (Aluminium-Free)",
      allergenInfo: "Contains Corn (Maize). Free from gluten and dairy.",
      countryOfOrigin: "Pakistan / Imported",
      storageInstructions: "Store in a cool dry place away from moisture.",
    },
    {
      id: 244,
      name: "Vanilla Extract (Pure, Alcohol-Free)",
      slug: "vanilla-extract-pure",
      category: "Healthy Bakery & Atta Products",
      price: 180,
      unit: "50 ml",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/a/af/Vanilla_extract.JPG",
      description: "Pure, alcohol-free vanilla extract made from real vanilla beans. Used in baking, desserts, and beverages. Halal certified. Rich, natural vanilla flavour.",
      ingredients: "Water, Vanilla Bean Extract (Vanilla planifolia), Glycerine",
      allergenInfo: "No common allergens.",
      countryOfOrigin: "Pakistan / Madagascar",
      storageInstructions: "Store in a cool dark place. Shelf life 2 years.",
    },

    // -------------------------------------------------------------------
    // TRADITIONAL GRAINS & BARLEY
    // -------------------------------------------------------------------
    {
      id: 250,
      name: "Millet (Bajra) — Whole",
      slug: "millet-bajra-whole",
      category: "Traditional Grains & Barley",
      price: 160,
      unit: "500 g",
      stock: 40,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/e9/Pennisetum_glaucum_copper_prince_IMG_3022.jpg",
      description: "Whole pearl millet (Bajra) — an ancient grain cultivated in Pakistan and South Asia for centuries. Gluten-free, high in magnesium, iron, and fibre. Use for bajra roti, porridge, or milling into flour.",
      ingredients: "100% Whole Pearl Millet (Pennisetum glaucum)",
      allergenInfo: "Gluten-Free. May be processed in a wheat facility.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container in cool dry place.",
    },
    {
      id: 251,
      name: "Sorghum (Jowar) — Whole",
      slug: "sorghum-jowar-whole",
      category: "Traditional Grains & Barley",
      price: 150,
      unit: "500 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/31/A_crop_of_sorghum_%28Sorghum_bicolor%29_-_geograph.org.uk_-_1070422.jpg",
      description: "Whole sorghum grain (Jowar). Gluten-free ancient grain high in antioxidants, iron, and B vitamins. Used for jowar roti, porridge, and flour. A traditional staple of Sindh and rural Pakistan.",
      ingredients: "100% Whole Sorghum (Sorghum bicolor)",
      allergenInfo: "Gluten-Free.",
      countryOfOrigin: "Pakistan / India",
      storageInstructions: "Store in airtight container. Keeps up to 12 months.",
    },
    {
      id: 252,
      name: "Quinoa (White) — Organic",
      slug: "quinoa-white-organic",
      category: "Traditional Grains & Barley",
      price: 420,
      unit: "250 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/a/a3/Half_a_cup_of_quinoa.JPG",
      description: "White quinoa — a complete plant protein source containing all 9 essential amino acids. Gluten-free. Cook like rice or use as a base for salads and grain bowls. Rinse thoroughly before cooking.",
      ingredients: "100% Organic White Quinoa (Chenopodium quinoa)",
      allergenInfo: "Gluten-Free. Naturally saponin-coated — rinse before cooking.",
      countryOfOrigin: "Peru / Bolivia",
      storageInstructions: "Store in airtight container in cool dry place.",
    },

    // -------------------------------------------------------------------
    // NATURAL BREAKFAST & HERBAL
    // -------------------------------------------------------------------
    {
      id: 260,
      name: "Rolled Oats (Whole Grain)",
      slug: "rolled-oats-whole-grain",
      category: "Natural Breakfast & Herbal",
      price: 180,
      unit: "500 g",
      stock: 50,
      image: "https://upload.wikimedia.org/wikipedia/commons/0/0d/Oats.JPG",
      description: "Old-fashioned whole grain rolled oats. Minimally processed — oat groats are steamed and rolled. High in soluble beta-glucan fibre. Use for porridge, overnight oats, oat biscuits, and smoothies.",
      ingredients: "100% Whole Grain Rolled Oats (Avena sativa)",
      allergenInfo: "Contains Oats. Processed in a wheat facility.",
      countryOfOrigin: "Pakistan / Australia",
      storageInstructions: "Store in airtight container in cool dry place.",
      packageVariants: [
        { weight: "500 g", price: 180, stock: 50 },
        { weight: "1 kg", price: 340, stock: 30 },
      ],
      featured: true,
    },
    {
      id: 261,
      name: "Chamomile Herbal Tea (Dried Flowers)",
      slug: "chamomile-herbal-tea",
      category: "Natural Breakfast & Herbal",
      price: 220,
      unit: "50 g",
      stock: 32,
      image: "https://upload.wikimedia.org/wikipedia/commons/5/57/Loose_chamomile_tea.jpg",
      description: "Dried whole chamomile flowers for traditional herbal infusion. Naturally caffeine-free. Used in traditional Pakistani and Middle Eastern herbal teas.",
      ingredients: "100% Dried Chamomile Flowers (Matricaria chamomilla)",
      allergenInfo: "No common allergens. Avoid if allergic to plants in the Asteraceae family.",
      countryOfOrigin: "Pakistan / Egypt",
      storageInstructions: "Store in airtight container away from light.",
    },
    {
      id: 262,
      name: "Green Tea (Loose Leaf, Qehwa Style)",
      slug: "green-tea-loose-qehwa",
      category: "Natural Breakfast & Herbal",
      price: 260,
      unit: "100 g",
      stock: 38,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/71/Green_tea_longjing_in_glass.jpg",
      description: "High-quality loose leaf green tea suitable for traditional Qehwa preparation. Light, slightly grassy with fresh aroma. No artificial flavours. Contains natural caffeine.",
      ingredients: "100% Dried Green Tea Leaves (Camellia sinensis)",
      allergenInfo: "No common allergens. Contains natural caffeine.",
      countryOfOrigin: "Pakistan (Khyber) / China",
      storageInstructions: "Store in airtight container away from light and moisture.",
    },
    {
      id: 263,
      name: "Barley Sattu (Roasted Barley Mix)",
      slug: "barley-sattu-roasted",
      category: "Traditional Grains & Barley",
      price: 210,
      unit: "250 g",
      stock: 36,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Cracked_wheat.jpg",
      description: "Traditional Pakistani stone-roasted barley sattu flour for cooling summer drinks and wholesome breakfast porridge.",
      ingredients: "100% Roasted Whole Barley (Hordeum vulgare)",
      allergenInfo: "Contains Gluten (Barley).",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container in cool dry place.",
    },
    {
      id: 264,
      name: "Cracked Barley Daliya",
      slug: "cracked-barley-daliya",
      category: "Traditional Grains & Barley",
      price: 170,
      unit: "500 g",
      stock: 42,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/b8/Sa-cracked-wheat.jpg",
      description: "Coarsely cracked whole barley grains for porridge, soups, and traditional savoury daliya bowls.",
      ingredients: "100% Cracked Whole Barley",
      allergenInfo: "Contains Gluten (Barley).",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in a cool dry place.",
    },

    // -------------------------------------------------------------------
    // HEALTHY PAKISTANI DESSERTS (Ingredients & Mixes)
    // -------------------------------------------------------------------
    {
      id: 270,
      name: "Whole-Wheat Vermicelli (Atta Sawaiyan)",
      slug: "whole-wheat-vermicelli-atta-sawaiyan",
      category: "Healthy Pakistani Desserts",
      price: 140,
      unit: "200 g",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/8d/Vermicelli_or_Sewai.jpg",
      description: "Roasted whole-wheat vermicelli strands (atta sawaiyan) without refined maida, ideal for Eid sawaiyan, sheer khurma, and dairy-free coconut milk puddings.",
      ingredients: "100% Whole Wheat Flour, Water",
      allergenInfo: "Contains Gluten (Wheat).",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in dry airtight jar.",
      featured: true,
    },
    {
      id: 271,
      name: "Natural Agar-Agar Jelly Base (Plant-Based)",
      slug: "natural-agar-agar-jelly-base",
      category: "Healthy Pakistani Desserts",
      price: 220,
      unit: "50 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/71/Agar-agar.jpg",
      description: "Pure seaweed-derived agar-agar (China grass) for making homemade fruit jelly and Lab-e-Shireen without artificial colours or gelatin.",
      ingredients: "100% Pure Agar-Agar Powder (Red Algae Extract)",
      allergenInfo: "Vegan, Halal, Gluten-Free.",
      countryOfOrigin: "Pakistan / Malaysia",
      storageInstructions: "Keep sealed in a dry cupboard.",
    },
    {
      id: 272,
      name: "Unrefined Date & Almond Halwa Mix",
      slug: "date-almond-halwa-mix",
      category: "Healthy Pakistani Desserts",
      price: 380,
      unit: "250 g",
      stock: 25,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/4a/Suji_Ka_Khushk_Halwa.JPG",
      description: "Whole-wheat atta, crushed almonds, green cardamom, and powdered dates blended as a refined-sugar-free Pakistani dessert base.",
      ingredients: "Whole Wheat Atta, Crushed Almonds, Date Powder, Green Cardamom",
      allergenInfo: "Contains Gluten (Wheat) and Tree Nuts (Almonds).",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container away from moisture.",
    },

    // -------------------------------------------------------------------
    // HERBAL TEAS & INFUSIONS
    // -------------------------------------------------------------------
    {
      id: 280,
      name: "Kashmiri Kahwa Cardamom Tea Blend",
      slug: "kashmiri-kahwa-cardamom-tea",
      category: "Herbal Teas & Infusions",
      price: 310,
      unit: "100 g",
      stock: 34,
      image: "https://upload.wikimedia.org/wikipedia/commons/6/69/Kashmiri_Kahwa.jpg",
      description: "Fragrant Peshawari and Kashmiri style green tea infused with crushed green cardamom, cinnamon bark, and rose petals.",
      ingredients: "Green Tea Leaves, Green Cardamom, Cinnamon Bark, Dried Rose Petals",
      allergenInfo: "Contains natural caffeine.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight tin away from light.",
    },
    {
      id: 281,
      name: "Dried Peppermint Leaf Tea (Podina)",
      slug: "dried-peppermint-leaf-tea",
      category: "Herbal Teas & Infusions",
      price: 190,
      unit: "75 g",
      stock: 38,
      image: "https://upload.wikimedia.org/wikipedia/commons/e/ef/Peppermint_tea.jpg",
      description: "Naturally caffeine-free shade-dried peppermint leaves for refreshing hot or iced herbal infusions.",
      ingredients: "100% Dried Mentha piperita Leaves",
      allergenInfo: "No common allergens. Caffeine-free.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Keep sealed in a cool dark place.",
    },
    {
      id: 282,
      name: "Lemongrass & Ginger Herbal Infusion",
      slug: "lemongrass-ginger-infusion",
      category: "Herbal Teas & Infusions",
      price: 230,
      unit: "75 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/fd/Lemongrass_tea.jpg",
      description: "Zesty sun-dried lemongrass stalks paired with dried ginger chips for a soothing caffeine-free evening infusion.",
      ingredients: "Dried Lemongrass (70%), Dried Ginger Root (30%)",
      allergenInfo: "No common allergens. Caffeine-free.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Keep airtight in a dry place.",
    },

    // -------------------------------------------------------------------
    // HOMEMADE NATURAL SNACKS
    // -------------------------------------------------------------------
    {
      id: 290,
      name: "Dry-Roasted Chickpeas (Bhuna Chana)",
      slug: "dry-roasted-chickpeas-bhuna-chana",
      category: "Homemade Natural Snacks",
      price: 150,
      unit: "250 g",
      stock: 50,
      image: "https://upload.wikimedia.org/wikipedia/commons/3/3f/Roasted_chickpeas.jpg",
      description: "Oil-free sand-roasted whole black chickpeas (bhuna chana), high in plant protein and fibre for everyday snacking.",
      ingredients: "100% Dry-Roasted Bengal Gram (Black Chickpeas)",
      allergenInfo: "Legumes.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight jar to retain crunch.",
      featured: true,
    },
    {
      id: 291,
      name: "Date & Almond Energy Bites (Homemade)",
      slug: "date-almond-energy-bites",
      category: "Homemade Natural Snacks",
      price: 340,
      unit: "200 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/7/75/DryFruit_Laddu-Home-AndhraPradesh-013.jpg",
      description: "Hand-rolled bites made from pitted dates, toasted almonds, rolled oats, and sesame seeds — zero refined sugar.",
      ingredients: "Dates, Roasted Almonds, Rolled Oats, Sesame Seeds, Cardamom",
      allergenInfo: "Tree Nuts (Almonds), Sesame, Oats.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight box in a cool place or refrigerate.",
    },
    {
      id: 292,
      name: "Spiced Pumpkin & Sunflower Seed Crunch",
      slug: "spiced-seed-crunch",
      category: "Homemade Natural Snacks",
      price: 260,
      unit: "150 g",
      stock: 32,
      image: "https://upload.wikimedia.org/wikipedia/commons/a/a0/Pepitas.JPG",
      description: "Lightly roasted pepita pumpkin and sunflower seeds seasoned with Himalayan pink salt and roasted cumin.",
      ingredients: "Pumpkin Seeds, Sunflower Seeds, Pink Salt, Roasted Cumin",
      allergenInfo: "Processed in a facility handling tree nuts.",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Keep sealed tightly.",
    },

    // -------------------------------------------------------------------
    // INTERNATIONAL NATURAL FOODS
    // -------------------------------------------------------------------
    {
      id: 300,
      name: "Pure Sesame Tahini Paste",
      slug: "pure-sesame-tahini-paste",
      category: "International Natural Foods",
      price: 440,
      unit: "250 g",
      stock: 26,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Tahinijar_453g.jpg",
      description: "Stone-ground 100% roasted white sesame seed paste for Middle Eastern hummus, baba ghanoush, and salad dressings.",
      ingredients: "100% Hulled Roasted Sesame Seeds",
      allergenInfo: "Contains Sesame.",
      countryOfOrigin: "Lebanon / Turkey",
      storageInstructions: "Store in cool pantry; stir if natural oil separates.",
      featured: true,
    },
    {
      id: 301,
      name: "Levantine Za'atar Herb & Sumac Blend",
      slug: "levantine-zaatar-blend",
      category: "International Natural Foods",
      price: 290,
      unit: "100 g",
      stock: 30,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/8b/Closeup_image_of_za%27atar%2C_a_blend_of_origanum_syriacum_%28hyssop%2C_sumac%2C_sesame_seeds_and_salt.jpg",
      description: "Traditional Middle Eastern blend of wild thyme, sumac berries, and toasted sesame seeds for flatbreads and olive oil dips.",
      ingredients: "Dried Wild Thyme, Sumac, Toasted Sesame Seeds, Sea Salt",
      allergenInfo: "Contains Sesame.",
      countryOfOrigin: "Jordan / Palestine",
      storageInstructions: "Store in airtight jar away from sunlight.",
    },
    {
      id: 302,
      name: "Japanese Culinary Matcha Green Tea",
      slug: "japanese-culinary-matcha",
      category: "International Natural Foods",
      price: 480,
      unit: "50 g",
      stock: 20,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/82/Matcha_tea.jpg",
      description: "Finely stone-milled shade-grown green tea powder for traditional whisked matcha tea, lattes, and wholesome baking.",
      ingredients: "100% Stone-Ground Green Tea Powder (Camellia sinensis)",
      allergenInfo: "Contains natural caffeine.",
      countryOfOrigin: "Japan",
      storageInstructions: "Keep tightly sealed in refrigerator after opening.",
    },
    {
      id: 303,
      name: "Turkish Sumac Berry Spice",
      slug: "turkish-sumac-spice",
      category: "International Natural Foods",
      price: 240,
      unit: "100 g",
      stock: 28,
      image: "https://upload.wikimedia.org/wikipedia/commons/d/da/Sumac_fruit.JPG",
      description: "Tangy crimson ground sumac berries used across Turkish, Iranian, and Levantine salads, grilled meats, and fattoush.",
      ingredients: "100% Ground Sumac Berries (Rhus coriaria)",
      allergenInfo: "No common allergens.",
      countryOfOrigin: "Turkey",
      storageInstructions: "Store in airtight jar in a cool dark cupboard.",
    },

    // -------------------------------------------------------------------
    // HEALTHY BAKING INGREDIENTS
    // -------------------------------------------------------------------
    {
      id: 310,
      name: "Raw Unsweetened Cocoa Powder",
      slug: "raw-unsweetened-cocoa-powder",
      category: "Healthy Baking Ingredients",
      price: 360,
      unit: "150 g",
      stock: 34,
      image: "https://upload.wikimedia.org/wikipedia/commons/f/fe/Cocoa_Powder_and_Chocolate_on_Marble_Background.jpg",
      description: "Pure 100% unsweetened natural cocoa powder with zero added sugar for whole-wheat chocolate cakes, muffins, and warm drinks.",
      ingredients: "100% Natural Cocoa Solids (Theobroma cacao)",
      allergenInfo: "Dairy-Free, Gluten-Free.",
      countryOfOrigin: "Malaysia / Ghana",
      storageInstructions: "Store in airtight jar away from humidity.",
    },
    {
      id: 311,
      name: "Whole-Wheat Semolina (Chakki Suji)",
      slug: "whole-wheat-semolina-chakki-suji",
      category: "Healthy Baking Ingredients",
      price: 180,
      unit: "500 g",
      stock: 45,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/b0/Semolina_grains.jpg",
      description: "Coarse stone-milled whole-wheat semolina (suji) retaining natural wheat nutrients for healthy halwa, pizza dusting, and cakes.",
      ingredients: "100% Whole Wheat Semolina",
      allergenInfo: "Contains Gluten (Wheat).",
      countryOfOrigin: "Pakistan",
      storageInstructions: "Store in airtight container in cool dry place.",
    },
    {
      id: 312,
      name: "Organic Carob Powder (Natural Cocoa Alternative)",
      slug: "organic-carob-powder",
      category: "Healthy Baking Ingredients",
      price: 320,
      unit: "150 g",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/c/cd/Ceratonia_siliqua_-_Carob_05.jpg",
      description: "Naturally sweet, caffeine-free roasted carob pod powder used in wholesome whole-wheat muffins, cookies, and date brownies.",
      ingredients: "100% Roasted Carob Pod Powder (Ceratonia siliqua)",
      allergenInfo: "Caffeine-Free, Gluten-Free, Dairy-Free.",
      countryOfOrigin: "Turkey / Mediterranean",
      storageInstructions: "Store in airtight container.",
    },
    
  ];

  readonly DEFAULT_PLACEHOLDER = '/assets/images/placeholder.svg';

  normalizeImage(img?: string): string {
    if (!img || img.trim() === '') {
      return this.DEFAULT_PLACEHOLDER;
    }
    const trimmed = img.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
      return trimmed;
    }
    if (trimmed.startsWith('/')) {
      return trimmed;
    }
    if (trimmed.startsWith('assets/')) {
      return '/' + trimmed;
    }
    if (trimmed.startsWith('products/') || trimmed.startsWith('IMAGE/')) {
      return '/' + trimmed;
    }
    return '/assets/images/' + trimmed;
  }

  private mergeCatalogDefaults(): StoreProduct[] {
    const merged = [...this.defaultCatalog];
    const existingNames = new Set(
      merged.map((product) => `${product.name.trim().toLowerCase()}|${product.unit.trim().toLowerCase()}`)
    );
    const existingIds = new Set(merged.map((product) => product.id));
    for (const seed of PAKISTANI_CATALOG_EXPANSION) {
      const key = `${seed.name.trim().toLowerCase()}|${seed.unit.trim().toLowerCase()}`;
      if (existingNames.has(key) || existingIds.has(seed.id)) continue;
      existingNames.add(key);
      existingIds.add(seed.id);
      merged.push({
        ...seed,
        image: this.normalizeImage(seed.image),
      });
    }
    return merged;
  }

  private getCatalog(): StoreProduct[] {
    const catalogDefaults = this.mergeCatalogDefaults();
    if (typeof localStorage === 'undefined') {
      return catalogDefaults.map((p) => ({ ...p, image: this.normalizeImage(p.image) }));
    }

    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (!saved) {
      this.persistCatalog(catalogDefaults);
      return catalogDefaults.map((p) => ({ ...p, image: this.normalizeImage(p.image) }));
    }

    try {
      const parsed = JSON.parse(saved) as StoreProduct[];
      if (!Array.isArray(parsed)) {
        this.persistCatalog(catalogDefaults);
        return catalogDefaults.map((p) => ({ ...p, image: this.normalizeImage(p.image) }));
      }

      const savedById = new Map(parsed.map((product) => [product.id, product]));
      const defaultIds = new Set(catalogDefaults.map((product) => product.id));
      const products = catalogDefaults.map((defaultProduct) => {
        const savedProduct = savedById.get(defaultProduct.id);
        const merged = savedProduct ? { ...defaultProduct, ...savedProduct } : { ...defaultProduct };
        merged.category = this.migrateLegacyCategory(merged.category, defaultProduct.category);
        if (savedProduct) {
          merged.image = defaultProduct.image;
        }
        return merged;
      });

      for (const savedProduct of parsed) {
        if (defaultIds.has(savedProduct.id)) continue;
        const customProduct = { ...savedProduct };
        customProduct.category = this.migrateLegacyCategory(customProduct.category, customProduct.category);
        if (this.OFFICIAL_CATEGORIES.includes(customProduct.category)) {
          products.push(customProduct);
        }
      }

      const isValid = products.every(
        (p) => p.id && p.name && this.OFFICIAL_CATEGORIES.includes(p.category) && Number.isFinite(p.price) && p.price > 0 && p.price <= 1000000
      );
      if (!isValid) {
        this.persistCatalog(catalogDefaults);
        return catalogDefaults.map((p) => ({ ...p, image: this.normalizeImage(p.image) }));
      }

      if (JSON.stringify(products) !== JSON.stringify(parsed)) {
        this.persistCatalog(products);
      }

      return products.map((p) => ({ ...p, image: this.normalizeImage(p.image) }));
    } catch {
      this.persistCatalog(this.defaultCatalog);
      return this.defaultCatalog.map((p) => ({ ...p, image: this.normalizeImage(p.image) }));
    }
  }

  private readonly REMOVED_DAIRY_CATEGORIES = new Set([
    'Dairy Products',
    'Milk Products',
    'Butter',
    'Cream',
    'Yogurt',
    'Lactose-Free Dairy',
    'Other Dairy',
  ]);

  private readonly REMOVED_CATALOG_CATEGORIES = new Set([
    'Tea Bags',
    'Tea Blends',
    'Water',
    'Mango Juice',
    'Coffee',
    'Beverages',
    'Frozen Foods',
    'Frozen Items',
    'Pets',
    'Pet Products',
    'Pet Supplies',
    'Baby Products',
    'Household',
    'Personal Care',
  ]);

  private migrateLegacyCategory(category: string, fallbackCategory: string): string {
    if (this.REMOVED_DAIRY_CATEGORIES.has(category)) {
      return this.OFFICIAL_CATEGORIES.includes(fallbackCategory) ? fallbackCategory : '__removed_dairy__';
    }
    if (this.REMOVED_CATALOG_CATEGORIES.has(category)) {
      return '__removed_category__';
    }
    return category;
  }

  private persistCatalog(products: StoreProduct[]): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
    }
  }

  allProducts(): StoreProduct[] {
    return this.getCatalog().map((product) => ({ ...product }));
  }

  featuredProducts(): StoreProduct[] {
    return this.allProducts().filter((product) => product.featured).slice(0, 8);
  }

  private readonly dairyHubCatalog: StoreProduct[] = [
    {
      id: 31,
      name: "Desi Ghee",
      slug: "desi-ghee",
      category: "Dairy Hub",
      price: 480,
      unit: "200 g",
      stock: 26,
      image: "https://upload.wikimedia.org/wikipedia/commons/d/db/Desi_ghee.JPG",
      description: "Traditional golden clarified butter with rich granular aroma.",
      ingredients: "Pure Clarified Milk Fat (Contains Milk / Butterfat)",
      storageInstructions: "Store in cool dry place.",
    },
    {
      id: 32,
      name: "Fresh Paneer",
      slug: "paneer",
      category: "Dairy Hub",
      price: 290,
      unit: "200 g",
      stock: 22,
      image: "https://images.pexels.com/photos/4198171/pexels-photo-4198171.jpeg?auto=compress&cs=tinysrgb&w=900",
      description: "Fresh, soft non-melting Indian cottage cheese.",
      ingredients: "Pasteurized Full Cream Milk, Food-Grade Citric Acid Coagulant (Contains Dairy allergen)",
      storageInstructions: "Store refrigerated below 4°C.",
    },
    {
      id: 33,
      name: "Plain Yogurt (Dahi)",
      slug: "plain-yogurt-dahi",
      category: "Dairy Hub",
      price: 160,
      unit: "500 g",
      stock: 35,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/45/Curd_in_a_traditional_Manipuri_earthen_pot.JPG",
      description: "Smooth, unsweetened plain traditional yogurt with mild natural acidity.",
      ingredients: "Pasteurized Whole Milk, Live Lactic Fermentation Cultures (Contains Dairy allergen)",
      storageInstructions: "Store refrigerated below 4°C.",
    },
    {
      id: 34,
      name: "Unsweetened Khoya (Mawa)",
      slug: "unsweetened-khoya",
      category: "Dairy Hub",
      price: 340,
      unit: "250 g",
      stock: 18,
      image: "https://upload.wikimedia.org/wikipedia/commons/b/b2/Khoya.JPG",
      description: "Slow-simmered whole milk solids with rich crumbly texture and no added sugar.",
      ingredients: "Concentrated Whole Milk Solids (Contains Dairy allergen)",
      storageInstructions: "Store refrigerated below 4°C.",
    },
    {
      id: 36,
      name: "Desi Makhan",
      urduName: "دیسی مکھن",
      slug: "desi-makhan",
      category: "Dairy Hub",
      price: 320,
      unit: "200 g",
      stock: 24,
      image: "https://upload.wikimedia.org/wikipedia/commons/4/4e/Achho_Makan.jpg",
      description: "Traditional churned white Desi Makhan made from cultured curd or fresh dairy cream. Rich natural milk flavour for paratha, saag, and pulses.",
      ingredients: "Churned Cultured Curd / Fresh Dairy Cream, Minimum 80% Milkfat (Contains Milk & Lactose allergen)",
      allergenInfo: "Contains Milk and Lactose (not lactose-free).",
      storageInstructions: "Store refrigerated below 4°C.",
    },
    {
      id: 38,
      name: "Fresh Farm Milk",
      slug: "fresh-farm-milk",
      category: "Dairy Hub",
      price: 140,
      unit: "500 ml",
      stock: 32,
      image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=900&q=80",
      description: "Whole chilled farm milk in a 500 ml pouch.",
      ingredients: "Fresh Chilled Farm Milk (Contains Dairy allergen & natural milk lactose)",
      storageInstructions: "Keep chilled at all times.",
    },
    {
      id: 120,
      name: "Fresh Dairy Thick Cream (Malai)",
      slug: "fresh-dairy-thick-cream-malai",
      category: "Dairy Hub",
      price: 280,
      unit: "200 g Tub",
      stock: 22,
      image: "https://upload.wikimedia.org/wikipedia/commons/8/80/Sour_Cream.jpg",
      description: "Rich, unhomogenized pure farm dairy cream skimmed from whole buffalo milk.",
      ingredients: "100% Pure Buffalo Milk Cream",
      storageInstructions: "Store refrigerated below 4°C.",
    },
  ];

  getProductById(productId: number): StoreProduct | undefined {
    return (
      this.allProducts().find((product) => product.id === productId) ??
      this.dairyHubCatalog.find((product) => product.id === productId)
    );
  }

  getProductBySlug(slug: string): StoreProduct | undefined {
    const clean = (slug || '').trim().toLowerCase();
    const match = (product: StoreProduct) =>
      (product.slug && product.slug.toLowerCase() === clean) ||
      product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') === clean;
    return this.allProducts().find(match) ?? this.dairyHubCatalog.find(match);
  }

  getProductByIdOrSlug(identifier: string | number): StoreProduct | undefined {
    const num = Number(identifier);
    if (!isNaN(num) && num > 0) {
      const byId = this.getProductById(num);
      if (byId) return byId;
    }
    return this.getProductBySlug(String(identifier));
  }

  getCategories(): string[] {
    return [...this.OFFICIAL_CATEGORIES];
  }

  getCategoryCounts(): Record<string, number> {
    const products = this.allProducts();
    const counts: Record<string, number> = {
      All: products.length,
    };
    for (const cat of this.OFFICIAL_CATEGORIES) {
      counts[cat] = products.filter((p) => p.category === cat).length;
    }
    return counts;
  }

  searchProducts(filters: ProductFilters = {}): StoreProduct[] {
    const search = (filters.search ?? '').trim().toLowerCase();
    const category = filters.category ?? 'All';
    const maxPrice = filters.maxPrice ?? 500;
    const inStockOnly = Boolean(filters.inStockOnly);

    let products = this.allProducts();

    if (category !== 'All') {
      products = products.filter((product) => product.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      products = products.filter(
        (product) =>
          product.name.toLowerCase().includes(search) ||
          (product.urduName && product.urduName.toLowerCase().includes(search)) ||
          (product.subcategory && product.subcategory.toLowerCase().includes(search)) ||
          (product.sku && product.sku.toLowerCase().includes(search)) ||
          product.category.toLowerCase().includes(search) ||
          product.description.toLowerCase().includes(search) ||
          product.ingredients.toLowerCase().includes(search)
      );
    }

    if (maxPrice > 0) {
      products = products.filter((product) => product.price <= maxPrice);
    }

    if (inStockOnly) {
      products = products.filter((product) => product.stock > 0);
    }

    switch (filters.sort) {
      case 'price-asc':
        products = [...products].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        products = [...products].sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        products = [...products].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        products = [...products].sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        products = [...products].sort((a, b) => Number(b.featured) - Number(a.featured) || b.stock - a.stock);
        break;
    }

    return products;
  }

  getStockStatus(stock: number): ProductStatus {
    if (stock <= 0) return 'Out of Stock';
    if (stock <= 8) return 'Low Stock';
    return 'In Stock';
  }

  updateProduct(productId: number, updates: Partial<StoreProduct>): void {
    const products = this.getCatalog();
    const index = products.findIndex((product) => product.id === productId);
    if (index === -1) return;

    products[index] = { ...products[index], ...updates };
    this.persistCatalog(products);
  }

  bulkUpdatePrices(
    updates: Array<{ productId: number; newPrice: number }>,
    options: { preservePurchasePrice?: boolean } = {}
  ): StoreProduct[] {
    if (updates.length === 0) return [];
    const preservePurchase = options.preservePurchasePrice !== false;
    const products = this.getCatalog();
    const updateMap = new Map(updates.map((entry) => [entry.productId, entry.newPrice]));
    const updatedProducts: StoreProduct[] = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const nextPrice = updateMap.get(product.id);
      if (nextPrice === undefined) continue;
      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        throw new Error(`Invalid price (${nextPrice}) for product ${product.name}. Price must be positive.`);
      }

      const oldPrice = product.price;
      const preservedPurchasePrice = preservePurchase
        ? product.purchasePrice ?? Math.max(Math.round(oldPrice * 0.7), 50)
        : product.purchasePrice;

      let nextVariants = product.packageVariants;
      if (product.packageVariants?.length && oldPrice > 0) {
        const ratio = nextPrice / oldPrice;
        nextVariants = product.packageVariants.map((variant) => ({
          ...variant,
          price: Math.max(1, Math.round(variant.price * ratio * 100) / 100),
        }));
      }

      products[i] = {
        ...product,
        price: Math.round(nextPrice * 100) / 100,
        purchasePrice: preservedPurchasePrice,
        packageVariants: nextVariants,
      };
      updatedProducts.push({ ...products[i], image: this.normalizeImage(products[i].image) });
    }

    this.persistCatalog(products);
    return updatedProducts;
  }

  addProduct(product: Omit<StoreProduct, 'id'>): StoreProduct {
    const products = this.getCatalog();
    const newProduct: StoreProduct = {
      ...product,
      id: Math.max(0, ...products.map((entry) => entry.id)) + 1,
    };
    if (!this.OFFICIAL_CATEGORIES.includes(newProduct.category)) {
      throw new Error(`Unknown product category: ${newProduct.category}`);
    }
    products.push(newProduct);
    this.persistCatalog(products);
    return { ...newProduct, image: this.normalizeImage(newProduct.image) };
  }

  adjustStock(productId: number, delta: number): boolean {
    const products = this.getCatalog();
    const index = products.findIndex((product) => product.id === productId);
    if (index === -1) return false;

    const nextStock = products[index].stock + delta;
    if (nextStock < 0) return false;

    products[index].stock = nextStock;
    this.persistCatalog(products);
    return true;
  }

  reduceStockForOrder(
    items: Array<{ productId: number; quantity: number; selectedWeight?: string }>
  ): boolean {
    const products = this.getCatalog();
    const quantities = new Map<string, { productId: number; quantity: number; selectedWeight?: string }>();
    for (const item of items) {
      const key = `${item.productId}:${item.selectedWeight ?? ''}`;
      const accumulated = quantities.get(key);
      if (accumulated) {
        accumulated.quantity += item.quantity;
      } else {
        quantities.set(key, { ...item });
      }
    }

    const orderItems = [...quantities.values()];
    const findEntry = (productId: number) =>
      products.find((entry) => entry.id === productId) ??
      this.dairyHubCatalog.find((entry) => entry.id === productId);

    for (const item of orderItems) {
      const product = findEntry(item.productId);
      const variant = item.selectedWeight
        ? product?.packageVariants?.find((entry) => entry.weight === item.selectedWeight)
        : undefined;
      const availableStock = item.selectedWeight ? variant?.stock : product?.stock;
      if (availableStock === undefined || availableStock < item.quantity) {
        return false;
      }
    }

    for (const item of orderItems) {
      const product = findEntry(item.productId);
      if (item.selectedWeight) {
        const variant = product?.packageVariants?.find((entry) => entry.weight === item.selectedWeight);
        if (variant) variant.stock -= item.quantity;
      } else if (product) {
        product.stock -= item.quantity;
      }
    }

    this.persistCatalog(products);
    return true;
  }

  restoreStockForOrder(
    items: Array<{ productId: number; quantity: number; selectedWeight?: string }>
  ): void {
    const products = this.getCatalog();
    for (const item of items) {
      const found =
        products.find((product) => product.id === item.productId) ??
        this.dairyHubCatalog.find((product) => product.id === item.productId);
      if (found) {
        if (item.selectedWeight) {
          const variant = found.packageVariants?.find((entry) => entry.weight === item.selectedWeight);
          if (variant) variant.stock += item.quantity;
        } else {
          found.stock += item.quantity;
        }
      }
    }
    this.persistCatalog(products);
  }

  getSaleProducts(): StoreProduct[] {
    return this.allProducts().filter((p) => p.onSale && p.originalPrice && p.originalPrice > p.price);
  }

  getStockAuditLogs(): StockAuditLog[] {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(this.AUDIT_LOG_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  addStockAuditLog(entry: Omit<StockAuditLog, 'id' | 'timestamp'>): void {
    if (typeof localStorage === 'undefined') return;
    const current = this.getStockAuditLogs();
    const newLog: StockAuditLog = {
      ...entry,
      id: 'LOG-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
    };
    current.unshift(newLog);
    localStorage.setItem(this.AUDIT_LOG_KEY, JSON.stringify(current.slice(0, 100)));
  }

  performStockAdjustment(
    productId: number,
    type: 'Stock-In' | 'Stock-Out' | 'Adjustment',
    delta: number,
    reason: string,
    user = 'Store Admin'
  ): boolean {
    const products = this.getCatalog();
    const item = products.find((p) => p.id === productId);
    if (!item) return false;

    const prevStock = item.stock;
    const nextStock = Math.max(0, prevStock + delta);
    item.stock = nextStock;
    this.persistCatalog(products);

    this.addStockAuditLog({
      productId,
      productName: item.name,
      type,
      quantity: Math.abs(delta),
      previousStock: prevStock,
      newStock: nextStock,
      reason,
      user,
    });
    return true;
  }
}

