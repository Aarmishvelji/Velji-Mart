import { Injectable, signal, computed } from '@angular/core';

export type SunnahCategory =
  | 'Talbina Preparations'
  | 'Dates Recipes'
  | 'Honey Preparations'
  | 'Pumpkin Dishes'
  | 'Olive Based'
  | 'Barley Dishes'
  | 'Modern Inspired';

export interface IslamicReference {
  quranRef?: string;   // e.g. "Surah An-Nahl (16:69)"
  hadithRef?: string;  // e.g. "Sahih Bukhari, Hadith 5417"
  note: string;        // plain-language description
}

export interface RecipeIngredient {
  item: string;
  quantity: string;
  note?: string;
}

export interface SunnahRecipe {
  id: number;
  name: string;
  urduName: string;
  category: SunnahCategory;
  isModernInspired: boolean;   // true = inspired by sunnah foods, NOT an authenticated prophetic recipe
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  ingredients: RecipeIngredient[];
  instructions: string[];
  nutrition?: {
    calories?: string;
    protein?: string;
    carbs?: string;
    fat?: string;
    fibre?: string;
  };
  allergens: string[];
  country: string;
  islamicReference?: IslamicReference;
  disclaimer: string;
}

@Injectable({ providedIn: 'root' })
export class SunnahRecipesService {
  private readonly _search = signal('');
  private readonly _selectedCategory = signal<SunnahCategory | 'All'>('All');

  readonly search = this._search.asReadonly();
  readonly selectedCategory = this._selectedCategory.asReadonly();

  readonly recipes: SunnahRecipe[] = [
    // ───────────────────────────────── TALBINA ─────────────────────────────────
    {
      id: 1,
      name: 'Talbina Porridge',
      urduName: 'تلبینہ دلیہ',
      category: 'Talbina Preparations',
      isModernInspired: false,
      difficulty: 'Easy',
      prepTimeMinutes: 5,
      cookTimeMinutes: 15,
      servings: 2,
      ingredients: [
        { item: 'Barley flour (جَو کا آٹا)', quantity: '4 tablespoons' },
        { item: 'Water or milk (optional)', quantity: '2 cups' },
        { item: 'Natural honey (شہد)', quantity: '1–2 teaspoons (added after cooking)' },
        { item: 'Salt', quantity: 'pinch (optional)' },
      ],
      instructions: [
        'Whisk barley flour into cold water until lump-free.',
        'Place on medium heat and stir continuously.',
        'Cook for 10–15 minutes until porridge thickens.',
        'Remove from heat; allow to cool slightly.',
        'Drizzle honey on top — never add honey to boiling liquid.',
        'Serve warm.',
      ],
      nutrition: {
        calories: '~180 kcal per serving',
        protein: '5g',
        carbs: '38g',
        fat: '1g',
        fibre: '4g',
      },
      allergens: ['Gluten (barley)', 'Honey (not for children under 1 year)'],
      country: 'Arabia / Pakistan',
      islamicReference: {
        hadithRef: 'Sahih Bukhari, Book of Medicine, Hadith 5417; Sunan Ibn Majah 3445',
        note: 'Aishah (RA) reported that the Prophet (ﷺ) used to eat talbina and recommended it for the sick and grieving.',
      },
      disclaimer: 'Talbina is a wholesome food. It is not a medicine and does not cure diseases.',
    },
    {
      id: 2,
      name: 'Talbina with Dates',
      urduName: 'کھجور والا تلبینہ',
      category: 'Talbina Preparations',
      isModernInspired: true,
      difficulty: 'Easy',
      prepTimeMinutes: 5,
      cookTimeMinutes: 15,
      servings: 2,
      ingredients: [
        { item: 'Barley flour', quantity: '4 tablespoons' },
        { item: 'Water', quantity: '2 cups' },
        { item: 'Ajwa or Medjool dates, pitted and chopped', quantity: '4 dates' },
        { item: 'Cinnamon powder', quantity: '¼ teaspoon' },
      ],
      instructions: [
        'Cook talbina as above (steps 1–3).',
        'Stir in chopped dates during the last 3 minutes of cooking.',
        'Add cinnamon and serve warm.',
      ],
      allergens: ['Gluten (barley)'],
      country: 'Pakistan',
      disclaimer: 'Modern recipe inspired by sunnah foods. Not an authenticated prophetic preparation.',
    },

    // ───────────────────────────────── DATES ─────────────────────────────────
    {
      id: 3,
      name: 'Ajwa Date Paste',
      urduName: 'عجوہ کھجور کا پیسٹ',
      category: 'Dates Recipes',
      isModernInspired: false,
      difficulty: 'Easy',
      prepTimeMinutes: 10,
      cookTimeMinutes: 0,
      servings: 6,
      ingredients: [
        { item: 'Ajwa dates, pitted', quantity: '250g' },
        { item: 'Warm water', quantity: '2–3 tablespoons' },
        { item: 'Cardamom powder (elaichi)', quantity: '¼ teaspoon (optional)' },
      ],
      instructions: [
        'Soak pitted Ajwa dates in warm water for 10 minutes to soften.',
        'Blend or mash with a fork into a smooth paste.',
        'Add cardamom if desired.',
        'Store in an airtight jar in the refrigerator for up to 5 days.',
        'Use as a natural sweetener in porridge, smoothies or spread on whole-wheat bread.',
      ],
      nutrition: { calories: '~90 kcal per tablespoon', carbs: '24g', fibre: '2g' },
      allergens: [],
      country: 'Saudi Arabia / Pakistan',
      islamicReference: {
        hadithRef: 'Sahih Bukhari 5445; Sahih Muslim 2047',
        note: 'The Prophet (ﷺ) mentioned that whoever eats seven Ajwa dates in the morning will not be harmed by poison or magic that day.',
      },
      disclaimer: 'Ajwa dates are a nutritious fruit. This is not a medical treatment or prophylactic.',
    },
    {
      id: 4,
      name: 'Date Energy Balls',
      urduName: 'کھجور انرجی بالز',
      category: 'Dates Recipes',
      isModernInspired: true,
      difficulty: 'Easy',
      prepTimeMinutes: 20,
      cookTimeMinutes: 0,
      servings: 12,
      ingredients: [
        { item: 'Medjool or Ajwa dates, pitted', quantity: '200g' },
        { item: 'Rolled oats', quantity: '½ cup' },
        { item: 'Almond butter or ground almonds', quantity: '3 tablespoons' },
        { item: 'Desiccated coconut', quantity: '3 tablespoons' },
        { item: 'Chia seeds', quantity: '1 tablespoon' },
        { item: 'Cardamom powder', quantity: '¼ teaspoon' },
      ],
      instructions: [
        'Blend dates in food processor until a sticky paste forms.',
        'Mix in oats, almond butter, coconut, chia seeds and cardamom.',
        'Roll tablespoon-sized portions into balls.',
        'Refrigerate for 1 hour before serving. Store up to 1 week refrigerated.',
      ],
      nutrition: { calories: '~95 kcal each', fibre: '2g', carbs: '16g', protein: '2g', fat: '3g' },
      allergens: ['Tree nuts (almond)', 'Oats (gluten trace risk)'],
      country: 'Pakistan',
      disclaimer: 'Modern healthy snack inspired by sunnah foods.',
    },
    {
      id: 5,
      name: 'Date Milkshake',
      urduName: 'کھجور ملک شیک',
      category: 'Dates Recipes',
      isModernInspired: true,
      difficulty: 'Easy',
      prepTimeMinutes: 5,
      cookTimeMinutes: 0,
      servings: 2,
      ingredients: [
        { item: 'Dates, pitted', quantity: '6' },
        { item: 'Milk (dairy or oat milk)', quantity: '2 cups' },
        { item: 'Cardamom powder', quantity: '¼ teaspoon' },
        { item: 'Ice cubes', quantity: '4–6' },
      ],
      instructions: [
        'Soak dates in warm water for 10 minutes to soften.',
        'Blend all ingredients until smooth.',
        'Adjust sweetness by adding more dates if needed.',
        'Serve immediately.',
      ],
      allergens: ['Dairy (if using milk)'],
      country: 'Pakistan',
      disclaimer: 'Modern drink inspired by sunnah foods.',
    },

    // ───────────────────────────────── HONEY ─────────────────────────────────
    {
      id: 6,
      name: 'Warm Honey Lemon Drink',
      urduName: 'گرم شہد لیموں مشروب',
      category: 'Honey Preparations',
      isModernInspired: true,
      difficulty: 'Easy',
      prepTimeMinutes: 5,
      cookTimeMinutes: 0,
      servings: 1,
      ingredients: [
        { item: 'Warm water (not boiling)', quantity: '1 cup' },
        { item: 'Natural honey (شہد)', quantity: '1 teaspoon' },
        { item: 'Fresh lemon juice', quantity: '1 tablespoon' },
        { item: 'Ginger (optional)', quantity: 'small slice' },
      ],
      instructions: [
        'Heat water to warm — do not boil (boiling destroys honey nutrients).',
        'Add lemon juice and ginger.',
        'Once warm (not hot), stir in honey.',
        'Serve immediately.',
      ],
      allergens: ['Honey (not for children under 1 year)'],
      country: 'Pakistan',
      islamicReference: {
        quranRef: 'Surah An-Nahl (16:69)',
        note: 'The Quran mentions honey as a healing (shifa) for people.',
      },
      disclaimer:
        'Honey is a wholesome natural food. This drink does not treat, cure or prevent any disease. The Quranic verse refers broadly to honey as a blessed provision.',
    },

    // ───────────────────────────────── PUMPKIN ───────────────────────────────
    {
      id: 7,
      name: 'Pumpkin Curry (Kaddu Ki Sabzi)',
      urduName: 'کدو کی سبزی',
      category: 'Pumpkin Dishes',
      isModernInspired: false,
      difficulty: 'Easy',
      prepTimeMinutes: 10,
      cookTimeMinutes: 25,
      servings: 4,
      ingredients: [
        { item: 'Pumpkin, peeled and cubed (کدو)', quantity: '500g' },
        { item: 'Onion, sliced', quantity: '1 medium' },
        { item: 'Tomatoes, chopped', quantity: '2' },
        { item: 'Ginger garlic paste', quantity: '1 teaspoon' },
        { item: 'Olive oil or any halal oil', quantity: '2 tablespoons' },
        { item: 'Cumin seeds (zeera)', quantity: '1 teaspoon' },
        { item: 'Coriander powder', quantity: '1 teaspoon' },
        { item: 'Red chilli powder', quantity: '½ teaspoon' },
        { item: 'Turmeric powder', quantity: '¼ teaspoon' },
        { item: 'Salt', quantity: 'to taste' },
        { item: 'Fresh coriander for garnish', quantity: 'handful' },
      ],
      instructions: [
        'Heat oil in a pan. Add cumin seeds; fry until they splutter.',
        'Add onion; cook until golden.',
        'Add ginger garlic paste; fry for 1 minute.',
        'Add tomatoes and all spices; cook until oil separates.',
        'Add pumpkin; mix well.',
        'Cover and cook on low heat for 15–20 minutes until pumpkin is tender.',
        'Garnish with fresh coriander. Serve with whole-wheat roti.',
      ],
      nutrition: { calories: '~130 kcal per serving', carbs: '18g', fibre: '3g', protein: '3g', fat: '5g' },
      allergens: [],
      country: 'Pakistan',
      islamicReference: {
        hadithRef: 'Sahih Bukhari 5379; Sahih Muslim 2041',
        note: 'Anas ibn Malik (RA) narrated that the Prophet (ﷺ) liked pumpkin (al-dubba) and would pick it from his plate.',
      },
      disclaimer: 'Pumpkin is a nutritious vegetable. It is not a medicine.',
    },
    {
      id: 8,
      name: 'Healthy Pumpkin Halwa',
      urduName: 'صحت بخش کدو کا حلوہ',
      category: 'Pumpkin Dishes',
      isModernInspired: true,
      difficulty: 'Medium',
      prepTimeMinutes: 15,
      cookTimeMinutes: 30,
      servings: 6,
      ingredients: [
        { item: 'Pumpkin, grated', quantity: '500g' },
        { item: 'Full-fat milk or coconut milk', quantity: '1 cup' },
        { item: 'Jaggery powder or honey', quantity: '3–4 tablespoons' },
        { item: 'Ghee or coconut oil', quantity: '2 tablespoons' },
        { item: 'Cardamom powder', quantity: '½ teaspoon' },
        { item: 'Mixed nuts (almonds, pistachios)', quantity: '2 tablespoons (chopped)' },
      ],
      instructions: [
        'Heat ghee in a heavy pan. Add grated pumpkin.',
        'Sauté on medium heat for 10 minutes until moisture evaporates.',
        'Add milk; cook stirring until absorbed (~15 minutes).',
        'Add jaggery/honey and cardamom; mix well.',
        'Cook another 5 minutes until halwa leaves the sides of the pan.',
        'Garnish with nuts. Serve warm.',
      ],
      allergens: ['Dairy (if using milk)', 'Tree nuts'],
      country: 'Pakistan',
      disclaimer: 'Modern healthy dessert inspired by sunnah foods.',
    },

    // ───────────────────────────────── OLIVE ─────────────────────────────────
    {
      id: 9,
      name: 'Olive and Vegetable Salad',
      urduName: 'زیتون سبزی سلاد',
      category: 'Olive Based',
      isModernInspired: true,
      difficulty: 'Easy',
      prepTimeMinutes: 10,
      cookTimeMinutes: 0,
      servings: 4,
      ingredients: [
        { item: 'Green or mixed olives, sliced', quantity: '100g' },
        { item: 'Cucumber, diced', quantity: '1 large' },
        { item: 'Tomatoes, diced', quantity: '2' },
        { item: 'Red onion, thinly sliced', quantity: '½' },
        { item: 'Fresh mint leaves', quantity: '2 tablespoons' },
        { item: 'Extra-virgin olive oil', quantity: '2 tablespoons' },
        { item: 'Lemon juice', quantity: '1 tablespoon' },
        { item: 'Salt and black pepper', quantity: 'to taste' },
      ],
      instructions: [
        'Combine cucumber, tomatoes, red onion and olives in a bowl.',
        'Drizzle with olive oil and lemon juice.',
        'Season and toss gently.',
        'Garnish with fresh mint. Serve chilled.',
      ],
      nutrition: { calories: '~90 kcal per serving', fat: '8g', fibre: '2g', carbs: '5g' },
      allergens: [],
      country: 'Mediterranean / Pakistan',
      islamicReference: {
        quranRef: 'Surah Al-Muʾminun (23:20); Surah At-Tin (95:1)',
        note: 'The Quran mentions the olive tree as a blessed tree.',
      },
      disclaimer: 'Modern salad inspired by sunnah foods. The Quranic references describe the olive tree; this recipe has no authenticated prophetic prescription.',
    },

    // ───────────────────────────────── BARLEY ────────────────────────────────
    {
      id: 10,
      name: 'Barley Soup (Shorbat Al-Shaeer)',
      urduName: 'جَو کا شوربہ',
      category: 'Barley Dishes',
      isModernInspired: false,
      difficulty: 'Medium',
      prepTimeMinutes: 10,
      cookTimeMinutes: 45,
      servings: 4,
      ingredients: [
        { item: 'Whole barley grains, soaked overnight', quantity: '½ cup' },
        { item: 'Chicken or vegetable stock', quantity: '4 cups' },
        { item: 'Onion, diced', quantity: '1' },
        { item: 'Carrot, diced', quantity: '1' },
        { item: 'Celery stalk', quantity: '1' },
        { item: 'Garlic cloves, minced', quantity: '2' },
        { item: 'Olive oil', quantity: '1 tablespoon' },
        { item: 'Cumin powder', quantity: '½ teaspoon' },
        { item: 'Salt and pepper', quantity: 'to taste' },
        { item: 'Fresh parsley', quantity: 'to garnish' },
      ],
      instructions: [
        'Sauté onion, carrot, celery in olive oil until softened (~5 minutes).',
        'Add garlic and cumin; cook 1 minute.',
        'Add soaked barley and stock. Bring to boil.',
        'Reduce heat; simmer covered for 40 minutes until barley is tender.',
        'Season with salt and pepper. Garnish with parsley.',
      ],
      nutrition: { calories: '~180 kcal per serving', protein: '6g', carbs: '32g', fibre: '7g', fat: '4g' },
      allergens: ['Gluten (barley)'],
      country: 'Arabia / Pakistan',
      islamicReference: {
        hadithRef: 'Sunan Ibn Majah 3444; Tirmidhi 2039',
        note: 'Barley (shaeer) is mentioned in several ahadith as beneficial nourishment.',
      },
      disclaimer: 'Barley is a nutritious grain. This soup is a food — not a medical treatment.',
    },
    {
      id: 11,
      name: 'Whole-Wheat Barley Roti',
      urduName: 'گندم جَو کی روٹی',
      category: 'Barley Dishes',
      isModernInspired: true,
      difficulty: 'Medium',
      prepTimeMinutes: 20,
      cookTimeMinutes: 20,
      servings: 6,
      ingredients: [
        { item: 'Whole-wheat atta', quantity: '1 cup' },
        { item: 'Barley flour', quantity: '½ cup' },
        { item: 'Salt', quantity: '½ teaspoon' },
        { item: 'Warm water', quantity: 'as needed (~¾ cup)' },
        { item: 'Oil or ghee', quantity: '1 teaspoon' },
      ],
      instructions: [
        'Mix both flours and salt together.',
        'Add warm water gradually; knead into a soft, smooth dough.',
        'Rest dough covered for 15 minutes.',
        'Divide into 6 balls; roll each into thin discs.',
        'Cook on a hot dry tawa (griddle) for 1–2 minutes per side until brown spots appear.',
        'Brush lightly with ghee if desired. Serve hot.',
      ],
      allergens: ['Gluten'],
      country: 'Pakistan',
      disclaimer: 'Modern whole-grain flatbread inspired by sunnah foods.',
    },
  ];

  readonly filteredRecipes = computed(() => {
    const q = this._search().toLowerCase().trim();
    const cat = this._selectedCategory();
    return this.recipes.filter((r) => {
      const matchCat = cat === 'All' || r.category === cat;
      const matchQ =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.urduName.includes(q) ||
        r.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  });

  readonly categories: Array<SunnahCategory | 'All'> = [
    'All',
    'Talbina Preparations',
    'Dates Recipes',
    'Honey Preparations',
    'Pumpkin Dishes',
    'Olive Based',
    'Barley Dishes',
    'Modern Inspired',
  ];

  setSearch(val: string): void { this._search.set(val); }
  setCategory(cat: SunnahCategory | 'All'): void { this._selectedCategory.set(cat); }
}
