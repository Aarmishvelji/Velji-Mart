import { Injectable, signal, computed } from '@angular/core';

export interface DairyProduct {
  id: string;
  name: string;
  urduName: string;
  category: DairyCategory;
  subCategory: string;
  origin: string;
  description: string;
  lactoseStatus: 'Contains Lactose' | 'Low Lactose' | 'Lactose-Free' | 'Dairy-Free' | 'Unknown';
  lactoseLevel: number; // grams per 100ml/100g, -1 if N/A
  allergens: string[];
  nutritionPer100: {
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    calcium: number; // mg
    vitaminD?: number; // IU
  };
  benefits: string[];
  storageInfo: string;
  shelfLife: string;
  availableAt: boolean; // at Velji Mart
  priceRange: string; // PKR
  imageQuery: string;
  tags: string[];
  isVegan: boolean;
  isOrganic: boolean;
}

export type DairyCategory =
  | 'Animal Milk'
  | 'Plant Milk'
  | 'Butter & Ghee'
  | 'Cream & Yogurt'
  | 'Cheese & Paneer'
  | 'Traditional Pakistani'
  | 'Infant & Specialty';

@Injectable({ providedIn: 'root' })
export class DairyHubService {
  readonly categories: DairyCategory[] = [
    'Animal Milk',
    'Plant Milk',
    'Butter & Ghee',
    'Cream & Yogurt',
    'Cheese & Paneer',
    'Traditional Pakistani',
    'Infant & Specialty',
  ];

  readonly lactoseStatuses = [
    'Contains Lactose',
    'Low Lactose',
    'Lactose-Free',
    'Dairy-Free',
    'Unknown',
  ];

  readonly allProducts: DairyProduct[] = [
    // ---- ANIMAL MILKS ----
    {
      id: 'dairy-001',
      name: 'Cow Milk (Full Fat)',
      urduName: 'گائے کا دودھ',
      category: 'Animal Milk',
      subCategory: 'Bovine',
      origin: 'Pakistan',
      description:
        'Full-fat fresh cow milk, the most widely consumed dairy product in Pakistan. Rich in calcium, protein, and vitamins.',
      lactoseStatus: 'Contains Lactose',
      lactoseLevel: 4.7,
      allergens: ['Milk'],
      nutritionPer100: { calories: 61, protein: 3.2, fat: 3.3, carbs: 4.7, calcium: 113 },
      benefits: ['Bone strength', 'Protein source', 'Vitamin B12', 'Calcium'],
      storageInfo: 'Refrigerate at 4°C or below',
      shelfLife: 'Fresh: 2–3 days | Pasteurised: 7 days',
      availableAt: true,
      priceRange: 'Rs. 160–200 / litre',
      imageQuery: 'fresh cow milk white glass',
      tags: ['full-fat', 'fresh', 'pasteurised', 'daily-use'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-002',
      name: 'Buffalo Milk',
      urduName: 'بھینس کا دودھ',
      category: 'Animal Milk',
      subCategory: 'Buffalo',
      origin: 'Pakistan',
      description:
        'Buffalo milk is richer in fat and protein than cow milk. Commonly used for making dahi, paneer, and ghee in Pakistani cuisine.',
      lactoseStatus: 'Contains Lactose',
      lactoseLevel: 5.1,
      allergens: ['Milk'],
      nutritionPer100: { calories: 97, protein: 3.8, fat: 6.9, carbs: 5.1, calcium: 169 },
      benefits: ['High calcium', 'Rich protein', 'Better for making yogurt', 'High energy'],
      storageInfo: 'Refrigerate immediately after purchase',
      shelfLife: 'Fresh: 1–2 days | Boiled: 3–4 days',
      availableAt: true,
      priceRange: 'Rs. 180–240 / litre',
      imageQuery: 'buffalo milk fresh dairy Pakistan',
      tags: ['high-fat', 'fresh', 'traditional'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-003',
      name: 'Goat Milk',
      urduName: 'بکری کا دودھ',
      category: 'Animal Milk',
      subCategory: 'Caprine',
      origin: 'Pakistan',
      description:
        'Goat milk has smaller fat globules than cow milk, making it easier to digest. Contains slightly less lactose. Used in traditional remedies and infant nutrition.',
      lactoseStatus: 'Low Lactose',
      lactoseLevel: 4.1,
      allergens: ['Milk'],
      nutritionPer100: { calories: 69, protein: 3.6, fat: 4.1, carbs: 4.5, calcium: 134 },
      benefits: ['Easier digestion', 'Anti-inflammatory', 'Rich minerals', 'Probiotic-friendly'],
      storageInfo: 'Refrigerate at 4°C',
      shelfLife: 'Fresh: 2 days | Pasteurised: 5–7 days',
      availableAt: true,
      priceRange: 'Rs. 250–350 / litre',
      imageQuery: 'fresh goat milk natural dairy',
      tags: ['easier-digestion', 'low-lactose', 'traditional'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-004',
      name: 'Camel Milk',
      urduName: 'اونٹنی کا دودھ',
      category: 'Animal Milk',
      subCategory: 'Camelid',
      origin: 'Pakistan / Middle East',
      description:
        'Camel milk is naturally low in fat and contains proteins different from cow milk. Traditionally consumed in Balochistan and Sindh. It is a naturally functional food.',
      lactoseStatus: 'Low Lactose',
      lactoseLevel: 3.9,
      allergens: ['Milk'],
      nutritionPer100: { calories: 58, protein: 3.1, fat: 3.0, carbs: 5.0, calcium: 120 },
      benefits: ['Lower lactose', 'Natural proteins', 'High vitamin C', 'Traditional use'],
      storageInfo: 'Refrigerate at 2–4°C',
      shelfLife: 'Fresh: 2 days | Pasteurised: 5 days',
      availableAt: false,
      priceRange: 'Rs. 800–1200 / litre',
      imageQuery: 'camel milk desert natural health',
      tags: ['specialty', 'low-fat', 'traditional', 'low-lactose'],
      isVegan: false,
      isOrganic: false,
    },

    // ---- PLANT MILKS ----
    {
      id: 'dairy-005',
      name: 'Almond Milk (Unsweetened)',
      urduName: 'بادام کا دودھ',
      category: 'Plant Milk',
      subCategory: 'Nut-Based',
      origin: 'Various',
      description:
        'Made from blended almonds and water. Low in calories and naturally dairy-free. Suitable for lactose-intolerant and vegan individuals.',
      lactoseStatus: 'Dairy-Free',
      lactoseLevel: 0,
      allergens: ['Tree Nuts (Almonds)'],
      nutritionPer100: { calories: 15, protein: 0.6, fat: 1.0, carbs: 0.6, calcium: 120 },
      benefits: ['Low calorie', 'Dairy-free', 'Vitamin E', 'Vegan-friendly'],
      storageInfo: 'Refrigerate after opening. Shake well.',
      shelfLife: 'Unopened: up to 1 year | Opened: 7–10 days',
      availableAt: true,
      priceRange: 'Rs. 450–650 / litre',
      imageQuery: 'almond milk unsweetened plant based',
      tags: ['vegan', 'dairy-free', 'lactose-free', 'low-calorie', 'nut-based'],
      isVegan: true,
      isOrganic: false,
    },
    {
      id: 'dairy-006',
      name: 'Oat Milk',
      urduName: 'جئی کا دودھ',
      category: 'Plant Milk',
      subCategory: 'Grain-Based',
      origin: 'Various',
      description:
        'Made from oats soaked and blended with water. Creamy texture, naturally sweet. Good for coffee, cereal, and baking. Contains beta-glucan fibre.',
      lactoseStatus: 'Dairy-Free',
      lactoseLevel: 0,
      allergens: ['Oats (Gluten)'],
      nutritionPer100: { calories: 46, protein: 1.0, fat: 1.5, carbs: 7.9, calcium: 120 },
      benefits: ['High fibre', 'Creamy texture', 'Beta-glucan', 'Heart-friendly', 'Vegan'],
      storageInfo: 'Refrigerate after opening',
      shelfLife: 'Unopened: 6–12 months | Opened: 7 days',
      availableAt: true,
      priceRange: 'Rs. 500–750 / litre',
      imageQuery: 'oat milk plant based creamy',
      tags: ['vegan', 'dairy-free', 'lactose-free', 'gluten', 'high-fibre'],
      isVegan: true,
      isOrganic: false,
    },
    {
      id: 'dairy-007',
      name: 'Soy Milk (Unsweetened)',
      urduName: 'سویا دودھ',
      category: 'Plant Milk',
      subCategory: 'Legume-Based',
      origin: 'Various',
      description:
        'Made from whole soybeans or soy protein. Closest plant milk to cow milk in protein content. Good for cooking and drinking.',
      lactoseStatus: 'Dairy-Free',
      lactoseLevel: 0,
      allergens: ['Soy'],
      nutritionPer100: { calories: 33, protein: 3.3, fat: 1.9, carbs: 1.7, calcium: 123 },
      benefits: ['High protein', 'Complete amino acids', 'Dairy-free', 'Vegan'],
      storageInfo: 'Refrigerate after opening',
      shelfLife: 'Unopened: up to 1 year | Opened: 7–10 days',
      availableAt: true,
      priceRange: 'Rs. 400–600 / litre',
      imageQuery: 'soy milk plant protein dairy free',
      tags: ['vegan', 'dairy-free', 'lactose-free', 'high-protein', 'soy'],
      isVegan: true,
      isOrganic: false,
    },
    {
      id: 'dairy-008',
      name: 'Coconut Milk',
      urduName: 'ناریل کا دودھ',
      category: 'Plant Milk',
      subCategory: 'Coconut-Based',
      origin: 'South Asia / South East Asia',
      description:
        'Made from the flesh of mature coconuts. Rich and creamy, used extensively in curries, desserts, and beverages. Naturally dairy-free.',
      lactoseStatus: 'Dairy-Free',
      lactoseLevel: 0,
      allergens: ['Tree Nuts (Coconut)'],
      nutritionPer100: { calories: 230, protein: 2.3, fat: 24, carbs: 3.3, calcium: 16 },
      benefits: ['Healthy MCTs', 'Dairy-free', 'Cooking versatile', 'Tropical flavour'],
      storageInfo: 'Refrigerate opened cans. Use within 4 days.',
      shelfLife: 'Unopened: 2–5 years | Opened: 4–5 days',
      availableAt: true,
      priceRange: 'Rs. 250–400 / 400ml tin',
      imageQuery: 'coconut milk creamy tropical cooking',
      tags: ['vegan', 'dairy-free', 'lactose-free', 'cooking', 'coconut', 'high-fat'],
      isVegan: true,
      isOrganic: false,
    },

    // ---- BUTTER & GHEE ----
    {
      id: 'dairy-009',
      name: 'Desi Ghee (Pure)',
      urduName: 'خالص دیسی گھی',
      category: 'Butter & Ghee',
      subCategory: 'Clarified Butter',
      origin: 'Pakistan',
      description:
        'Traditional clarified butter made from buffalo or cow milk. The process removes water and milk solids, leaving pure fat. Essential in Pakistani cooking.',
      lactoseStatus: 'Low Lactose',
      lactoseLevel: 0.1,
      allergens: ['Milk (trace)'],
      nutritionPer100: { calories: 900, protein: 0.3, fat: 99.5, carbs: 0, calcium: 24 },
      benefits: ['High smoke point', 'Fat-soluble vitamins A/D/E/K', 'Long shelf life', 'Traditional use'],
      storageInfo: 'Store in airtight container. No refrigeration needed.',
      shelfLife: '12–24 months',
      availableAt: true,
      priceRange: 'Rs. 1800–2500 / kg',
      imageQuery: 'desi ghee golden clarified butter Pakistan',
      tags: ['traditional', 'high-fat', 'low-lactose', 'cooking', 'desi'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-010',
      name: 'Unsalted White Butter (Makhan)',
      urduName: 'مکھن',
      category: 'Butter & Ghee',
      subCategory: 'Fresh Butter',
      origin: 'Pakistan',
      description:
        'Fresh white butter (makhan) made from churned dahi or cream. Traditional accompaniment to roti, paratha, and pulses in Pakistani homes.',
      lactoseStatus: 'Contains Lactose',
      lactoseLevel: 0.6,
      allergens: ['Milk'],
      nutritionPer100: { calories: 717, protein: 0.9, fat: 81, carbs: 0.6, calcium: 24 },
      benefits: ['Traditional flavour', 'Vitamins A and D', 'Natural fat', 'Cooking fat'],
      storageInfo: 'Refrigerate at 4°C. Keep covered.',
      shelfLife: '2–3 weeks refrigerated',
      availableAt: true,
      priceRange: 'Rs. 800–1200 / kg',
      imageQuery: 'fresh white butter traditional desi makhan',
      tags: ['traditional', 'fresh', 'desi', 'breakfast'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-011',
      name: 'Vegan Coconut Butter',
      urduName: 'ناریل مکھن',
      category: 'Butter & Ghee',
      subCategory: 'Plant Butter',
      origin: 'Various',
      description:
        'Made from pure coconut cream. Solid at room temperature. Dairy-free alternative to butter for cooking, baking, and spreading.',
      lactoseStatus: 'Dairy-Free',
      lactoseLevel: 0,
      allergens: ['Tree Nuts (Coconut)'],
      nutritionPer100: { calories: 862, protein: 1.6, fat: 93, carbs: 5.5, calcium: 10 },
      benefits: ['Dairy-free', 'Vegan', 'High smoke point', 'Tropical aroma'],
      storageInfo: 'Store in cool dry place. No refrigeration needed.',
      shelfLife: '12 months',
      availableAt: false,
      priceRange: 'Rs. 1200–1800 / jar',
      imageQuery: 'coconut butter vegan dairy free jar',
      tags: ['vegan', 'dairy-free', 'lactose-free', 'coconut', 'baking'],
      isVegan: true,
      isOrganic: false,
    },

    // ---- CREAM & YOGURT ----
    {
      id: 'dairy-012',
      name: 'Fresh Dahi (Full Fat Yogurt)',
      urduName: 'تازہ دہی',
      category: 'Cream & Yogurt',
      subCategory: 'Set Yogurt',
      origin: 'Pakistan',
      description:
        'Fresh full-fat yogurt (dahi) made from buffalo or cow milk. Used in raita, lassi, marinades, curries, and as a condiment. Contains live cultures.',
      lactoseStatus: 'Low Lactose',
      lactoseLevel: 3.2,
      allergens: ['Milk'],
      nutritionPer100: { calories: 61, protein: 3.5, fat: 3.3, carbs: 4.7, calcium: 121 },
      benefits: ['Probiotics', 'Easier digestion', 'Calcium source', 'Gut health'],
      storageInfo: 'Refrigerate at 4°C',
      shelfLife: '5–7 days',
      availableAt: true,
      priceRange: 'Rs. 180–280 / kg',
      imageQuery: 'fresh dahi yogurt Pakistan creamy white bowl',
      tags: ['probiotic', 'low-lactose', 'traditional', 'daily-use', 'fermented'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-013',
      name: 'Fresh Cream (Malai)',
      urduName: 'مالائی',
      category: 'Cream & Yogurt',
      subCategory: 'Cream',
      origin: 'Pakistan',
      description:
        'The thick layer of fat that rises to the top of full-fat milk when cooled. Used in desserts, lassi, coffee, and curries.',
      lactoseStatus: 'Contains Lactose',
      lactoseLevel: 3.0,
      allergens: ['Milk'],
      nutritionPer100: { calories: 345, protein: 2.1, fat: 36, carbs: 3.4, calcium: 65 },
      benefits: ['Rich flavour', 'Vitamins A and D', 'Cooking cream', 'Dessert base'],
      storageInfo: 'Refrigerate immediately. Keep covered.',
      shelfLife: '3–5 days',
      availableAt: true,
      priceRange: 'Rs. 400–600 / 500g',
      imageQuery: 'fresh cream malai thick dairy Pakistan',
      tags: ['traditional', 'fresh', 'high-fat', 'dessert', 'cooking'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-015',
      name: 'Khoya (Mawa)',
      urduName: 'کھویا / مایا',
      category: 'Traditional Pakistani',
      subCategory: 'Reduced Milk Solid',
      origin: 'Pakistan / India',
      description:
        'Made by reducing full-fat milk over heat until most moisture evaporates. Essential ingredient in Pakistani sweets: barfi, halwa, kheer, and gulab jamun.',
      lactoseStatus: 'Contains Lactose',
      lactoseLevel: 15,
      allergens: ['Milk'],
      nutritionPer100: { calories: 320, protein: 14, fat: 20, carbs: 23, calcium: 475 },
      benefits: ['High calcium', 'High protein', 'Dense energy', 'Traditional sweet base'],
      storageInfo: 'Refrigerate up to 1 week. Freeze for longer.',
      shelfLife: '5–7 days refrigerated',
      availableAt: true,
      priceRange: 'Rs. 800–1200 / kg',
      imageQuery: 'khoya mawa reduced milk solid sweets Pakistan',
      tags: ['traditional', 'sweet', 'high-fat', 'dessert', 'baking'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-016',
      name: 'Paneer (Fresh)',
      urduName: 'پنیر',
      category: 'Cheese & Paneer',
      subCategory: 'Fresh Cheese',
      origin: 'South Asia',
      description:
        'Fresh unaged cheese made by curdling milk with lemon juice or vinegar. High protein, non-melting. Used in curries, salads, and grilled dishes.',
      lactoseStatus: 'Low Lactose',
      lactoseLevel: 0.8,
      allergens: ['Milk'],
      nutritionPer100: { calories: 265, protein: 18, fat: 20, carbs: 2.6, calcium: 480 },
      benefits: ['High protein', 'High calcium', 'Vegetarian protein source', 'Low lactose'],
      storageInfo: 'Refrigerate in cold water. Change water daily.',
      shelfLife: '5–7 days',
      availableAt: true,
      priceRange: 'Rs. 1000–1500 / kg',
      imageQuery: 'fresh paneer white cheese South Asian',
      tags: ['high-protein', 'low-lactose', 'vegetarian', 'cooking', 'fresh'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-017',
      name: 'Kheer (Rice Pudding)',
      urduName: 'کھیر',
      category: 'Traditional Pakistani',
      subCategory: 'Milk Dessert',
      origin: 'Pakistan',
      description:
        'Traditional Pakistani rice pudding made with full-fat milk, basmati rice, and sugar. Flavoured with cardamom and rose water. A festive dessert.',
      lactoseStatus: 'Contains Lactose',
      lactoseLevel: 4.5,
      allergens: ['Milk', 'Tree Nuts'],
      nutritionPer100: { calories: 115, protein: 3.0, fat: 3.5, carbs: 18, calcium: 90 },
      benefits: ['Energy-dense', 'Calcium', 'Festive tradition'],
      storageInfo: 'Refrigerate after cooling. Cover tightly.',
      shelfLife: '2–3 days',
      availableAt: false,
      priceRange: 'Rs. 200–400 / portion',
      imageQuery: 'kheer rice pudding Pakistani dessert milk cardamom',
      tags: ['traditional', 'dessert', 'festive', 'sweet', 'rice'],
      isVegan: false,
      isOrganic: false,
    },
    {
      id: 'dairy-018',
      name: 'Infant Formula (Cow Milk Base)',
      urduName: 'بچوں کا دودھ',
      category: 'Infant & Specialty',
      subCategory: 'Infant Formula',
      origin: 'Various Brands',
      description:
        'Cow milk-based infant formula designed to supplement or replace breastfeeding. Fortified with vitamins and minerals per international standards.',
      lactoseStatus: 'Contains Lactose',
      lactoseLevel: 7.0,
      allergens: ['Milk', 'Soy (some brands)'],
      nutritionPer100: { calories: 68, protein: 1.4, fat: 3.6, carbs: 7.5, calcium: 53, vitaminD: 40 },
      benefits: ['Fortified', 'Growth support', 'Clinically tested', 'Vitamin D enriched'],
      storageInfo: 'Store in cool dry place. Use within 4 weeks of opening.',
      shelfLife: '24 months (unopened)',
      availableAt: true,
      priceRange: 'Rs. 2500–5000 / tin',
      imageQuery: 'infant baby formula milk tin white can',
      tags: ['infant', 'specialty', 'fortified', 'vitamin-D'],
      isVegan: false,
      isOrganic: false,
    },
  ];


  readonly searchTerm = signal('');
  readonly selectedCategory = signal<DairyCategory | 'All'>('All');
  readonly selectedLactoseStatus = signal<string>('All');
  readonly showVeganOnly = signal(false);
  readonly showAvailableOnly = signal(false);

  readonly filteredProducts = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const cat = this.selectedCategory();
    const lactose = this.selectedLactoseStatus();
    const veganOnly = this.showVeganOnly();
    const availableOnly = this.showAvailableOnly();

    return this.allProducts.filter((p) => {
      const matchesSearch =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.urduName.includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term));

      const matchesCat = cat === 'All' || p.category === cat;
      const matchesLactose = lactose === 'All' || p.lactoseStatus === lactose;
      const matchesVegan = !veganOnly || p.isVegan;
      const matchesAvailable = !availableOnly || p.availableAt;

      return matchesSearch && matchesCat && matchesLactose && matchesVegan && matchesAvailable;
    });
  });

  getLactoseLabel(status: string): 'danger' | 'warning' | 'success' | 'info' | 'secondary' {
    switch (status) {
      case 'Contains Lactose':
        return 'danger';
      case 'Low Lactose':
        return 'warning';
      case 'Lactose-Free':
        return 'success';
      case 'Dairy-Free':
        return 'info';
      default:
        return 'secondary';
    }
  }
}
