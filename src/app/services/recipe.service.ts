import { Injectable, inject } from '@angular/core';
import { CartService } from './cart.service';
import { ProductService, StoreProduct } from './product.service';

export interface RecipeIngredient {
  name: string;
  quantityText: string;
  baseAmount: number;
  unit: string;
  productId?: number;
}

export interface Recipe {
  id: string;
  title: string;
  urduTitle?: string;
  slug: string;
  category: string; // 'Daal and Pulses' | 'Vegetables' | 'Breakfast' | 'Grains and Atta' | 'Dairy and Paneer' | 'Fruits and Seeds' | 'Healthy Snacks' | 'Drinks'
  mealType?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks' | 'Drink';
  primaryIngredient: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  description: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  dietary?: string[]; // 'Vegetarian' | 'Dairy-Free' | 'High-Protein' | 'Budget-Friendly' | 'Quick' | 'Lactose-Free'
  allergens?: string[];
  estimatedCostPkr?: number;
  cookingTips?: string;
  alternatives?: string;
  nutrition?: {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fiberGrams: number;
    fatsGrams: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class RecipeService {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);

  private readonly recipes: Recipe[] = [
    // =========================================================================
    // GROUP A: DAAL AND PULSES
    // =========================================================================
    {
      id: 'masoor-ki-daal',
      title: 'Masoor Ki Daal',
      urduTitle: 'مسور کی دال',
      slug: 'masoor-ki-daal',
      category: 'Daal and Pulses',
      mealType: 'Lunch',
      primaryIngredient: 'Red Lentils (Masoor Dal)',
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'A comforting, everyday Pakistani red lentil soup gently tempered with roasted cumin, fresh garlic, and desi ghee.',
      dietary: ['Vegetarian', 'High-Protein', 'Budget-Friendly', 'Quick'],
      allergens: [],
      estimatedCostPkr: 95,
      cookingTips: 'Wash lentils until water runs clear. Add garlic tadka right before serving for maximum aroma.',
      alternatives: 'Can substitute desi ghee with mustard oil for a dairy-free version.',
      ingredients: [
        { name: 'Red Lentils (Masoor Dal)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 21 },
        { name: 'Onion (Sliced)', quantityText: '1 medium', baseAmount: 80, unit: 'g', productId: 12 },
        { name: 'Tomato (Chopped)', quantityText: '1 medium', baseAmount: 90, unit: 'g', productId: 10 },
        { name: 'Fresh Desi Garlic (Minced)', quantityText: '4 cloves', baseAmount: 15, unit: 'g', productId: 131 },
        { name: 'Pure Desi Ghee', quantityText: '1.5 tbsp', baseAmount: 20, unit: 'g', productId: 31 },
        
        { name: 'Himalayan Pink Salt', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Rinse red lentils and boil in 3.5 cups of water with salt and turmeric until completely tender (about 15 minutes).',
        'In a small fry pan, heat desi ghee. Add sliced garlic and cumin seeds; sizzle until golden brown.',
        'Add chopped onions and fry until translucent, then stir in tomatoes and Desi Daal Masala.',
        'Pour hot sizzling tarka over the simmering lentils. Cover immediately with a lid for 2 minutes to trap aroma.',
        'Garnish with fresh coriander leaves and serve warm with boiled brown rice or whole-wheat roti.'
      ],
      nutrition: { calories: 180, proteinGrams: 11, carbsGrams: 26, fiberGrams: 6, fatsGrams: 3.5 }
    },
    {
      id: 'moong-ki-daal',
      title: 'Moong Ki Daal',
      urduTitle: 'مونگ کی دال',
      slug: 'moong-ki-daal',
      category: 'Daal and Pulses',
      mealType: 'Dinner',
      primaryIngredient: 'Green Mung Beans (Moong Dal)',
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'Light, easy-to-digest yellow split mung dal simmered with fragrant spices and finished with a golden zeera tadka.',
      dietary: ['Vegetarian', 'High-Protein', 'Budget-Friendly'],
      allergens: [],
      estimatedCostPkr: 85,
      cookingTips: 'Excellent light meal for soothing digestion and recovery.',
      alternatives: 'Can be cooked dry (bhuni moong) or soupy (patli daal).',
      ingredients: [
        { name: 'Green Mung Beans (Moong Dal)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 20 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 47 },
        { name: 'Haldi Powder (Pure Turmeric)', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 167 },
        { name: 'Pure Desi Ghee', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 31 },
        { name: 'Pink Himalayan Salt', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Soak split moong dal in water for 15 minutes, then drain.',
        'Add 3 cups of fresh water, turmeric powder, and salt. Simmer gently until dal is soft and creamy.',
        'In a ladle or small pan, warm desi ghee and toss in cumin seeds until fragrant and crackling.',
        'Pour sizzling tadka over the dal and stir gently before serving.'
      ],
      nutrition: { calories: 165, proteinGrams: 10, carbsGrams: 24, fiberGrams: 5.5, fatsGrams: 3 }
    },
    {
      id: 'chana-daal',
      title: 'Chana Daal',
      urduTitle: 'چنا دال فرائی',
      slug: 'chana-daal',
      category: 'Daal and Pulses',
      mealType: 'Lunch',
      primaryIngredient: 'Chickpeas / Split Bengal Gram',
      prepTimeMinutes: 15,
      cookTimeMinutes: 30,
      servings: 4,
      description: 'Hearty, nutty split chickpea dal cooked with ginger, garlic, tomatoes, and aromatic whole spices.',
      dietary: ['Vegetarian', 'High-Protein', 'High-Fiber'],
      allergens: [],
      estimatedCostPkr: 110,
      cookingTips: 'Soak chana dal for at least 30 minutes to reduce cooking time and improve texture.',
      alternatives: 'Pair with fresh farm spinach for a classic Palak Chana Daal.',
      ingredients: [
        { name: 'Chickpeas (Kabuli Chana / Split)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 19 },
        { name: 'Onion', quantityText: '1 medium', baseAmount: 80, unit: 'g', productId: 12 },
        { name: 'Tomato', quantityText: '2 medium', baseAmount: 140, unit: 'g', productId: 10 },
        { name: 'Fresh Ginger', quantityText: '1 inch (10g)', baseAmount: 10, unit: 'g', productId: 58 },
        { name: 'Fresh Desi Garlic', quantityText: '4 cloves', baseAmount: 15, unit: 'g', productId: 131 },
        { name: 'Garam Masala', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 172 },
        { name: 'Pure Desi Ghee', quantityText: '1.5 tbsp', baseAmount: 20, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Boil soaked chana dal in salted water with turmeric until tender yet retaining its grain shape.',
        'In a handi, heat desi ghee, sauté onions till golden, then add crushed ginger and garlic paste.',
        'Add chopped tomatoes and Garam Masala; cook on medium heat until ghee releases from masala.',
        'Fold in the boiled chana dal along with its cooking stock. Simmer for 8 minutes on low heat.',
        'Garnish with julienned ginger and fresh coriander leaves.'
      ],
      nutrition: { calories: 210, proteinGrams: 12, carbsGrams: 28, fiberGrams: 7, fatsGrams: 5 }
    },
    {
      id: 'mixed-daal',
      title: 'Mixed Daal (Panchmel Dal)',
      urduTitle: 'مکس دال تڑکا',
      slug: 'mixed-daal',
      category: 'Daal and Pulses',
      mealType: 'Dinner',
      primaryIngredient: 'Assorted Natural Lentils',
      prepTimeMinutes: 15,
      cookTimeMinutes: 25,
      servings: 5,
      description: 'A wholesome protein-rich blend of red lentils, green moong, chana dal, and pigeon peas slowly simmered and finished with a smoky baghar.',
      dietary: ['Vegetarian', 'High-Protein'],
      allergens: [],
      estimatedCostPkr: 120,
      ingredients: [
        { name: 'Red Lentils (Masoor Dal)', quantityText: '1/3 cup (70g)', baseAmount: 70, unit: 'g', productId: 21 },
        { name: 'Green Mung Beans (Moong Dal)', quantityText: '1/3 cup (70g)', baseAmount: 70, unit: 'g', productId: 20 },
        { name: 'Split Pigeon Peas (Arhar Dal)', quantityText: '1/3 cup (70g)', baseAmount: 70, unit: 'g', productId: 108 },
              { name: 'Pure Desi Ghee', quantityText: '2 tbsp', baseAmount: 25, unit: 'g', productId: 31 },
        { name: 'Fresh Desi Garlic', quantityText: '4 cloves', baseAmount: 15, unit: 'g', productId: 131 }
      ],
      instructions: [
        'Combine all dals, rinse well, and cook in 4 cups of water with pink salt and turmeric until soft.',
        'Whisk gently with a wooden mathani to achieve a rich, homogeneous texture.',
        'Heat desi ghee in a tadka pan, fry sliced garlic, dry red chillies, and cumin seeds until aromatic.',
        'Add Desi Daal Masala and immediately pour into the dal. Stir well and serve hot.'
      ],
      nutrition: { calories: 195, proteinGrams: 13, carbsGrams: 27, fiberGrams: 6.8, fatsGrams: 4 }
    },
    {
      id: 'sabut-moong',
      title: 'Sabut Moong (Whole Green Gram Curry)',
      urduTitle: 'ثابت ہری مونگ دال',
      slug: 'sabut-moong',
      category: 'Daal and Pulses',
      mealType: 'Dinner',
      primaryIngredient: 'Whole Green Mung Beans',
      prepTimeMinutes: 15,
      cookTimeMinutes: 30,
      servings: 4,
      description: 'Nutrient-packed whole green gram cooked rustic-style with skins intact for maximum natural dietary fiber and minerals.',
      dietary: ['Vegetarian', 'High-Fiber', 'High-Protein'],
      allergens: [],
      estimatedCostPkr: 90,
      ingredients: [
        { name: 'Whole Green Mung Beans (Sabut Moong)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 107 },
        { name: 'Fresh Ginger', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 58 },
        { name: 'Fresh Desi Garlic', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 131 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 47 },
        { name: 'Organic green Chili', quantityText: '2 pieces', baseAmount: 10, unit: 'g', productId: 84 },
        { name: 'Pure Desi Ghee', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Soak whole green moong for 2 hours. Pressure cook with water and salt until soft and yielding.',
        'Prepare baghar with desi ghee, cumin seeds, garlic, and chopped green chilies.',
        'Pour into the cooked beans and simmer for 5 minutes until thick and savory.'
      ],
      nutrition: { calories: 205, proteinGrams: 13, carbsGrams: 30, fiberGrams: 8.5, fatsGrams: 3 }
    },
    {
      id: 'kala-chana-curry',
      title: 'Kala Chana Curry',
      urduTitle: 'کالا چنا شوربہ',
      slug: 'kala-chana-curry',
      category: 'Daal and Pulses',
      mealType: 'Lunch',
      primaryIngredient: 'Black Chickpeas (Kala Chana)',
      prepTimeMinutes: 15,
      cookTimeMinutes: 35,
      servings: 4,
      description: 'Traditional desi black chickpea curry in a light, nourishing spiced gravy, renowned for stamina and sustained energy.',
      dietary: ['Vegetarian', 'High-Protein', 'High-Fiber'],
      allergens: [],
      estimatedCostPkr: 105,
      ingredients: [
        { name: 'Black Chickpeas (Kala Chana)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 22 },
        { name: 'Onion', quantityText: '1 large', baseAmount: 100, unit: 'g', productId: 12 },
        { name: 'Tomato', quantityText: '2 medium', baseAmount: 140, unit: 'g', productId: 10 },
        { name: 'Organic green Chili', quantityText: '2 pieces', baseAmount: 10, unit: 'g', productId: 84 },
        
      ],
      instructions: [
        'Soak black chickpeas overnight. Boil in 4 cups of water until completely tender.',
        'Sauté onions, tomatoes, and spices to form a rich bhuna masala.',
        'Add the boiled kala chana along with its mineral-rich dark broth.',
        'Simmer for 15 minutes on medium-low heat until the gravy thickens and flavors amalgamate.'
      ],
      nutrition: { calories: 230, proteinGrams: 14, carbsGrams: 34, fiberGrams: 9, fatsGrams: 4 }
    },
    {
      id: 'white-chana-curry',
      title: 'White Chana Curry (Lahori Cholay)',
      urduTitle: 'لاہوری سفید چنے',
      slug: 'white-chana-curry',
      category: 'Daal and Pulses',
      mealType: 'Breakfast',
      primaryIngredient: 'Kabuli Chickpeas',
      prepTimeMinutes: 15,
      cookTimeMinutes: 35,
      servings: 4,
      description: 'Authentic aromatic white chickpeas slow-simmered in a robust cumin, black pepper, and ginger gravy.',
      dietary: ['Vegetarian', 'High-Protein'],
      allergens: [],
      estimatedCostPkr: 115,
      ingredients: [
        { name: 'Chickpeas (Kabuli Chana)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 19 },
        { name: 'Onion', quantityText: '1 medium', baseAmount: 80, unit: 'g', productId: 12 },
        { name: 'Fresh Ginger', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 58 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 47 },
        
      ],
      instructions: [
        'Soak chickpeas overnight. Boil until tender with a pinch of baking soda and pink salt.',
        'Mash a small handful of chickpeas to give the gravy its authentic velvety thickness.',
        'In a cooking pot, sauté onion, ginger, and spices; add chickpeas and simmer for 15 minutes.'
      ],
      nutrition: { calories: 245, proteinGrams: 13.5, carbsGrams: 36, fiberGrams: 8, fatsGrams: 4.5 }
    },
    {
      id: 'daal-khichri',
      title: 'Daal Khichri',
      urduTitle: 'مونگ دال کھچڑی',
      slug: 'daal-khichri',
      category: 'Daal and Pulses',
      mealType: 'Dinner',
      primaryIngredient: 'Moong Dal & Basmati Rice',
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'The definitive wholesome Ayurvedic one-pot comfort food made with yellow split moong dal, basmati rice, and pure desi ghee.',
      dietary: ['Vegetarian', 'Easy-to-Digest', 'Budget-Friendly'],
      allergens: [],
      estimatedCostPkr: 100,
      ingredients: [
        { name: 'Green Mung Beans (Moong Dal)', quantityText: '1/2 cup (100g)', baseAmount: 100, unit: 'g', productId: 20 },
        { name: 'Super Kernel White Basmati Rice', quantityText: '1/2 cup (100g)', baseAmount: 100, unit: 'g', productId: 106 },
        { name: 'Pure Desi Ghee', quantityText: '2 tbsp', baseAmount: 25, unit: 'g', productId: 31 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 47 },
        { name: 'Himalayan Pink Salt', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Wash moong dal and basmati rice together until water runs clear; soak for 15 minutes.',
        'In a pot, melt desi ghee, temper with cumin seeds until fragrant.',
        'Add drained dal and rice, stir gently for 1 minute, then add 3.5 cups of water and pink salt.',
        'Bring to boil, cover tightly, and cook on low dum heat for 15 minutes until soft and creamy.'
      ],
      nutrition: { calories: 235, proteinGrams: 8, carbsGrams: 38, fiberGrams: 3.5, fatsGrams: 6 }
    },

    // =========================================================================
    // GROUP B: VEGETABLES
    // =========================================================================
    {
      id: 'aloo-gobi',
      title: 'Aloo Gobi',
      urduTitle: 'آلو گوبھی مصالحہ دار',
      slug: 'aloo-gobi',
      category: 'Vegetables',
      mealType: 'Lunch',
      primaryIngredient: 'Fresh Cauliflower & Farm Potatoes',
      prepTimeMinutes: 15,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'Classic dry Pakistani homestyle potato and cauliflower stir-fry spiced with golden turmeric, cumin, and fresh green chilies.',
      dietary: ['Vegetarian', 'Dairy-Free', 'Budget-Friendly'],
      allergens: [],
      estimatedCostPkr: 85,
      ingredients: [
        { name: 'Fresh Cauliflower (Phool Gobhi)', quantityText: '1 medium head (400g)', baseAmount: 400, unit: 'g', productId: 83 },
        { name: 'Potato', quantityText: '2 medium (200g)', baseAmount: 200, unit: 'g', productId: 11 },
        { name: 'Haldi Powder (Pure Turmeric)', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 167 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 47 },
        { name: 'Fresh Coriander (Dhania)', quantityText: '1/2 bunch', baseAmount: 30, unit: 'g', productId: 14 },
        { name: 'Organic green Chili', quantityText: '2 pieces', baseAmount: 10, unit: 'g', productId: 84 }
      ],
      instructions: [
        'Cut cauliflower into medium florets and potatoes into small cubes.',
        'Heat 2 tbsp mustard or vegetable oil in a kadai, crackle cumin seeds, then add turmeric.',
        'Add potatoes and cauliflower. Sauté on medium-high for 4 minutes to seal flavor.',
        'Cover with tight lid and steam on low heat for 12 minutes without adding extra water.',
        'Sprinkle fresh coriander and sliced green chilies before serving with hot roti.'
      ],
      nutrition: { calories: 145, proteinGrams: 4, carbsGrams: 22, fiberGrams: 4.8, fatsGrams: 4.5 }
    },
    {
      id: 'palak-sabzi',
      title: 'Palak Sabzi (Garlic Saag)',
      urduTitle: 'لہسن والی پالک کی سبزی',
      slug: 'palak-sabzi',
      category: 'Vegetables',
      mealType: 'Dinner',
      primaryIngredient: 'Farm Fresh Spinach',
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      servings: 3,
      description: 'Tender Malir farm spinach leaves flash-sautéed with golden desi garlic slices and roasted cumin in cold-pressed mustard oil.',
      dietary: ['Vegetarian', 'Dairy-Free', 'High-Iron', 'Quick'],
      allergens: [],
      estimatedCostPkr: 70,
      ingredients: [
        { name: 'Spinach', quantityText: '1 large bunch (350g)', baseAmount: 350, unit: 'g', productId: 7 },
        { name: 'Fresh Desi Garlic', quantityText: '6 cloves sliced', baseAmount: 20, unit: 'g', productId: 131 },
        { name: 'Cold Pressed Pure Mustard Oil', quantityText: '1.5 tbsp', baseAmount: 20, unit: 'ml', productId: 122 },
        { name: 'Organic green Chili', quantityText: '2 pieces', baseAmount: 10, unit: 'g', productId: 84 },
        { name: 'Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Wash spinach leaves thoroughly in running water, drain, and roughly chop.',
        'Heat mustard oil in a pan until smoking gently. Drop in sliced garlic and fry until fragrant.',
        'Add chopped spinach and green chilies. Sauté on high heat for 3 minutes until wilted.',
        'Cover and cook on low heat for 6 minutes until all natural juices reduce. Serve hot.'
      ],
      nutrition: { calories: 95, proteinGrams: 3.5, carbsGrams: 5, fiberGrams: 3.2, fatsGrams: 6 }
    },
    {
      id: 'bhindi-sabzi',
      title: 'Bhindi Sabzi (Crispy Okra)',
      urduTitle: 'بھنڈی کی سبزی',
      slug: 'bhindi-sabzi',
      category: 'Vegetables',
      mealType: 'Lunch',
      primaryIngredient: 'Tender Okra (Ladyfinger)',
      prepTimeMinutes: 15,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'Crisp-tender ladyfingers stir-fried with sliced sweet onions, diced tomatoes, and tangy chaat masala.',
      dietary: ['Vegetarian', 'Dairy-Free', 'High-Fiber'],
      allergens: [],
      estimatedCostPkr: 90,
      ingredients: [
        { name: 'Tender Okra (Ladyfinger / Bhindi)', quantityText: '400g trimmed & sliced', baseAmount: 400, unit: 'g', productId: 89 },
        { name: 'Onion (Sliced)', quantityText: '2 medium (150g)', baseAmount: 150, unit: 'g', productId: 12 },
        { name: 'Tomato (Chopped)', quantityText: '1 medium', baseAmount: 90, unit: 'g', productId: 10 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 47 },
        { name: 'Lal Mirch Powder', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 168 }
      ],
      instructions: [
        'Wash and thoroughly dry okra with a kitchen towel before slicing into 1/2 inch rounds.',
        'Heat oil in a wide pan and fry okra on medium heat until moisture evaporates and edges are slightly crisp.',
        'Add sliced onions, tomatoes, cumin, and red chili powder. Toss well without over-stirring.',
        'Cook on low heat for 8 minutes until onions are soft and caramelized.'
      ],
      nutrition: { calories: 125, proteinGrams: 3.2, carbsGrams: 16, fiberGrams: 5, fatsGrams: 5 }
    },
    {
      id: 'lauki-ki-sabzi',
      title: 'Lauki Ki Sabzi',
      urduTitle: 'لوکی کی سبزی',
      slug: 'lauki-ki-sabzi',
      category: 'Vegetables',
      mealType: 'Dinner',
      primaryIngredient: 'Bottle Gourd (Lauki)',
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      servings: 3,
      description: 'Light, cooling bottle gourd stewed gently with tomatoes, cumin, and mild spices for easy evening digestion.',
      dietary: ['Vegetarian', 'Low-Calorie', 'Hydrating'],
      allergens: [],
      estimatedCostPkr: 60,
      ingredients: [
        { name: 'Bottle Gourd (Lauki)', quantityText: '1 small (350g) diced', baseAmount: 350, unit: 'g', productId: 13 },
        { name: 'Tomato', quantityText: '1 medium', baseAmount: 90, unit: 'g', productId: 10 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 47 },
        { name: 'Pure Desi Ghee', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 31 },
        { name: 'Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Peel and cut lauki into bite-sized cubes.',
        'Heat desi ghee, add cumin seeds, and let them sizzle.',
        'Add diced tomatoes and lauki cubes with salt and turmeric.',
        'Cover and simmer on low flame for 15 minutes; lauki will cook tenderly in its own natural juices.'
      ],
      nutrition: { calories: 85, proteinGrams: 1.8, carbsGrams: 8, fiberGrams: 3, fatsGrams: 4.5 }
    },
    {
      id: 'baingan-bharta',
      title: 'Baingan Bharta',
      urduTitle: 'بیگن کا بھرتہ',
      slug: 'baingan-bharta',
      category: 'Vegetables',
      mealType: 'Dinner',
      primaryIngredient: 'Fire-Roasted Eggplant',
      prepTimeMinutes: 15,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'Smoky fire-roasted eggplant mashed and sautéed with caramelized onions, tangy tomatoes, and crushed garlic.',
      dietary: ['Vegetarian', 'Dairy-Free'],
      allergens: [],
      estimatedCostPkr: 80,
      ingredients: [
        { name: 'Fresh Eggplant (Baingan / Brinjal)', quantityText: '1 large (400g)', baseAmount: 400, unit: 'g', productId: 88 },
        { name: 'Onion', quantityText: '1 large diced', baseAmount: 100, unit: 'g', productId: 12 },
        { name: 'Tomato', quantityText: '2 medium chopped', baseAmount: 140, unit: 'g', productId: 10 },
        { name: 'Fresh Desi Garlic', quantityText: '4 cloves', baseAmount: 15, unit: 'g', productId: 131 },
        { name: 'Fresh Coriander (Dhania)', quantityText: 'Handful', baseAmount: 20, unit: 'g', productId: 14 }
      ],
      instructions: [
        'Roast whole eggplant directly on open stovetop flame until skin is charred black and flesh is silky soft.',
        'Cool, peel off the charred skin, and mash the smoky pulp thoroughly with a fork.',
        'In a pan, cook onions and garlic in oil until golden brown; add chopped tomatoes and spices.',
        'Stir in mashed roasted eggplant and cook on medium heat for 6 minutes.',
        'Garnish with coriander and serve with tandoori roti.'
      ],
      nutrition: { calories: 120, proteinGrams: 2.8, carbsGrams: 14, fiberGrams: 5.5, fatsGrams: 5 }
    },
    {
      id: 'mixed-vegetable-curry',
      title: 'Mixed Vegetable Curry',
      urduTitle: 'مکس سبزی مصالحہ',
      slug: 'mixed-vegetable-curry',
      category: 'Vegetables',
      mealType: 'Lunch',
      primaryIngredient: 'Garden Fresh Vegetables',
      prepTimeMinutes: 15,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'Colorful medley of sweet carrots, tender green peas, potatoes, and capsicum simmered in a fragrant homestyle curry sauce.',
      dietary: ['Vegetarian', 'Dairy-Free', 'Vitamin-Rich'],
      allergens: [],
      estimatedCostPkr: 95,
      ingredients: [
        { name: 'Carrot', quantityText: '2 medium (150g)', baseAmount: 150, unit: 'g', productId: 8 },
        { name: 'Fresh Green Peas (Matar Dana)', quantityText: '1 cup (120g)', baseAmount: 120, unit: 'g', productId: 94 },
        { name: 'Potato', quantityText: '1 large (150g)', baseAmount: 150, unit: 'g', productId: 11 },
        { name: 'Green Capsicum (Shimla Mirch)', quantityText: '1 medium', baseAmount: 90, unit: 'g', productId: 87 },
        
      ],
      instructions: [
        'Dice all vegetables evenly.',
        'Heat 2 tbsp oil, add onions, and sauté until golden; stir in ginger, garlic, and Sabzi Masala.',
        'Add diced carrots, potatoes, and peas with 1/2 cup water. Cover and steam for 12 minutes.',
        'Add capsicum in the last 4 minutes to keep its vibrant color and fresh crunch.',
        'Serve with hot whole-wheat roti.'
      ],
      nutrition: { calories: 160, proteinGrams: 4.5, carbsGrams: 26, fiberGrams: 6, fatsGrams: 4 }
    },
    {
      id: 'vegetable-soup',
      title: 'Vegetable Soup',
      urduTitle: 'تازہ سبزیوں کا سوپ',
      slug: 'vegetable-soup',
      category: 'Vegetables',
      mealType: 'Dinner',
      primaryIngredient: 'Carrots, Spinach & Cabbage',
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      servings: 3,
      description: 'Clear, revitalizing immune-supporting vegetable broth enriched with garden carrots, fresh spinach, and ground black pepper.',
      dietary: ['Vegetarian', 'Dairy-Free', 'Low-Calorie', 'Quick'],
      allergens: [],
      estimatedCostPkr: 55,
      ingredients: [
        { name: 'Carrot', quantityText: '1 large sliced', baseAmount: 100, unit: 'g', productId: 8 },
        { name: 'Spinach', quantityText: '1 cup chopped', baseAmount: 80, unit: 'g', productId: 7 },
        { name: 'Fresh Green Cabbage (Band Gobhi)', quantityText: '1 cup shredded', baseAmount: 80, unit: 'g', productId: 85 },
        { name: 'Kali Mirch Powder', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 171 },
        { name: 'Cold Pressed Extra Virgin Olive Oil', quantityText: '1 tsp', baseAmount: 5, unit: 'ml', productId: 121 }
      ],
      instructions: [
        'Lightly sauté sliced carrots and cabbage in olive oil for 2 minutes.',
        'Add 4 cups of water and pink salt. Bring to a rolling boil and simmer for 8 minutes.',
        'Add fresh spinach leaves and freshly cracked black pepper in the last 2 minutes.',
        'Serve warm with a squeeze of fresh lemon juice.'
      ],
      nutrition: { calories: 65, proteinGrams: 2.2, carbsGrams: 9, fiberGrams: 3, fatsGrams: 2 }
    },
    {
      id: 'vegetable-khichri',
      title: 'Vegetable Khichri',
      urduTitle: 'سبزیوں والی غذائی کھچڑی',
      slug: 'vegetable-khichri',
      category: 'Vegetables',
      mealType: 'Dinner',
      primaryIngredient: 'Brown Rice, Moong Dal & Veggies',
      prepTimeMinutes: 15,
      cookTimeMinutes: 25,
      servings: 4,
      description: 'Nutrient-dense one-pot meal prepared with whole-grain brown rice, split moong dal, tender peas, and sweet carrots.',
      dietary: ['Vegetarian', 'High-Fiber'],
      allergens: [],
      estimatedCostPkr: 115,
      ingredients: [
        { name: 'Whole Grain Brown Rice', quantityText: '1/2 cup (100g)', baseAmount: 100, unit: 'g', productId: 25 },
        { name: 'Green Mung Beans (Moong Dal)', quantityText: '1/2 cup (100g)', baseAmount: 100, unit: 'g', productId: 20 },
        { name: 'Fresh Green Peas (Matar Dana)', quantityText: '1/2 cup (60g)', baseAmount: 60, unit: 'g', productId: 94 },
        { name: 'Carrot', quantityText: '1 medium diced', baseAmount: 70, unit: 'g', productId: 8 },
        { name: 'Pure Desi Ghee', quantityText: '1.5 tbsp', baseAmount: 20, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Soak brown rice and moong dal for 30 minutes; drain.',
        'Heat desi ghee, add cumin and diced vegetables, and stir for 2 minutes.',
        'Add rice, dal, salt, and 4 cups of water. Cover and simmer on low heat for 20 minutes until tender.',
        'Serve with fresh plain dahi or pickle.'
      ],
      nutrition: { calories: 250, proteinGrams: 9.5, carbsGrams: 42, fiberGrams: 6, fatsGrams: 5 }
    },

    // =========================================================================
    // GROUP C: BREAKFAST
    // =========================================================================
    {
      id: 'oats-porridge',
      title: 'Oats Porridge',
      urduTitle: 'جو کا دلیا (اوٹس)',
      slug: 'oats-porridge',
      category: 'Breakfast',
      mealType: 'Breakfast',
      primaryIngredient: 'Rolled Oats & Farm Milk',
      prepTimeMinutes: 5,
      cookTimeMinutes: 8,
      servings: 2,
      description: 'Heart-healthy rolled oats slow-simmered in farm milk, sweetened with pure forest honey, and topped with crunchy almonds.',
      dietary: ['Vegetarian', 'Heart-Healthy', 'Quick'],
      allergens: ['Dairy', 'Tree Nuts'],
      estimatedCostPkr: 85,
      ingredients: [
        { name: 'Rolled Oats', quantityText: '1 cup (80g)', baseAmount: 80, unit: 'g', productId: 28 },
        { name: 'Fresh Farm Milk', quantityText: '2 cups (500ml)', baseAmount: 500, unit: 'ml', productId: 38 },
        { name: 'Raw Forest Honey', quantityText: '1.5 tbsp', baseAmount: 25, unit: 'g', productId: 57 },
        { name: 'California Almonds (Badam)', quantityText: '10 sliced', baseAmount: 15, unit: 'g', productId: 48 }
      ],
      instructions: [
        'Bring farm milk to a gentle simmer in a saucepan.',
        'Add rolled oats and reduce heat to low.',
        'Cook for 5-6 minutes, stirring frequently until creamy and smooth.',
        'Remove from heat, swirl in raw honey, and top with sliced almonds.'
      ],
      nutrition: { calories: 270, proteinGrams: 10, carbsGrams: 38, fiberGrams: 5, fatsGrams: 7 }
    },
    {
      id: 'daliya',
      title: 'Sweet Wheat Daliya',
      urduTitle: 'گندم کا میٹھا دلیہ',
      slug: 'wheat-daliya',
      category: 'Breakfast',
      mealType: 'Breakfast',
      primaryIngredient: 'Broken Whole Wheat Grain',
      prepTimeMinutes: 5,
      cookTimeMinutes: 15,
      servings: 3,
      description: 'Wholesome stone-cracked wheat daliya roasted in desi ghee, simmered with whole farm milk and fragrant green cardamom.',
      dietary: ['Vegetarian', 'High-Fiber'],
      allergens: ['Dairy'],
      estimatedCostPkr: 80,
      ingredients: [
        { name: 'Whole Wheat Grain', quantityText: '3/4 cup (100g)', baseAmount: 100, unit: 'g', productId: 27 },
        { name: 'Fresh Farm Milk', quantityText: '2 cups (500ml)', baseAmount: 500, unit: 'ml', productId: 38 },
        { name: 'Traditional Jaggery Blocks (Desi Gur)', quantityText: '2 tbsp (35g)', baseAmount: 35, unit: 'g', productId: 144 },
        { name: 'Aromatic Green Cardamom', quantityText: '2 pods crushed', baseAmount: 2, unit: 'g', productId: 128 },
        { name: 'Pure Desi Ghee', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Roast wheat daliya in desi ghee over medium heat until golden and nutty.',
        'Add 2 cups of hot water, cover, and cook until wheat softens.',
        'Pour in fresh milk, crushed cardamom, and crushed desi gur. Simmer for 6 minutes.'
      ],
      nutrition: { calories: 240, proteinGrams: 7.5, carbsGrams: 42, fiberGrams: 4.8, fatsGrams: 5 }
    },
    {
      id: 'vegetable-oats',
      title: 'Vegetable Oats (Savory Masala Oats)',
      urduTitle: 'نمکین سبزی والے اوٹس',
      slug: 'vegetable-oats',
      category: 'Breakfast',
      mealType: 'Breakfast',
      primaryIngredient: 'Rolled Oats & Mixed Veggies',
      prepTimeMinutes: 8,
      cookTimeMinutes: 10,
      servings: 2,
      description: 'Zesty savory rolled oats cooked with diced carrots, sweet green peas, cumin seeds, and a hint of turmeric.',
      dietary: ['Vegetarian', 'Dairy-Free', 'Quick', 'Budget-Friendly'],
      allergens: [],
      estimatedCostPkr: 60,
      ingredients: [
        { name: 'Rolled Oats', quantityText: '1 cup (80g)', baseAmount: 80, unit: 'g', productId: 28 },
        { name: 'Carrot', quantityText: '1/2 medium diced', baseAmount: 50, unit: 'g', productId: 8 },
        { name: 'Fresh Green Peas (Matar Dana)', quantityText: '1/4 cup', baseAmount: 40, unit: 'g', productId: 94 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 47 },
        { name: 'Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Heat 1 tsp oil in a pan, crackle cumin seeds, then sauté diced carrots and peas for 2 minutes.',
        'Add 2 cups of water, turmeric, and pink salt; bring to a boil.',
        'Stir in rolled oats and cook on medium flame for 4 minutes until thickened into a warm porridge.'
      ],
      nutrition: { calories: 185, proteinGrams: 6.5, carbsGrams: 31, fiberGrams: 5.5, fatsGrams: 3.5 }
    },
    {
      id: 'besan-chilla',
      title: 'Besan Chilla (Savory Gram Crepe)',
      urduTitle: 'بیسن کا نمکین چیلا',
      slug: 'besan-chilla',
      category: 'Breakfast',
      mealType: 'Breakfast',
      primaryIngredient: 'Pure Gram Flour (Besan)',
      prepTimeMinutes: 8,
      cookTimeMinutes: 10,
      servings: 2,
      description: 'High-protein savory chickpea flour pancake studded with crisp onions, fragrant carom seeds, and fresh green herbs.',
      dietary: ['Vegetarian', 'Gluten-Free', 'High-Protein', 'Quick'],
      allergens: [],
      estimatedCostPkr: 45,
      ingredients: [
        { name: 'Pure Gram Flour (Chana Besan)', quantityText: '1 cup (120g)', baseAmount: 120, unit: 'g', productId: 137 },
        { name: 'Onion', quantityText: '1 small finely chopped', baseAmount: 50, unit: 'g', productId: 12 },
        { name: 'Pure Ajwain Seeds (Carom Seeds)', quantityText: '1/2 tsp', baseAmount: 2, unit: 'g', productId: 113 },
        { name: 'Organic green Chili', quantityText: '1 piece minced', baseAmount: 5, unit: 'g', productId: 84 },
        { name: 'Pure Desi Ghee', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Whisk besan with ajwain, salt, and 3/4 cup water into a smooth, pourable batter.',
        'Fold in finely chopped onions, green chilies, and fresh coriander.',
        'Pour a ladle of batter onto a hot tawa brushed with desi ghee; spread in circular motion.',
        'Cook on medium heat until golden brown on both sides. Serve with mint chutney.'
      ],
      nutrition: { calories: 195, proteinGrams: 9, carbsGrams: 22, fiberGrams: 4.8, fatsGrams: 7 }
    },
    {
      id: 'moong-daal-chilla',
      title: 'Moong Daal Chilla',
      urduTitle: 'مونگ دال کا چیلا',
      slug: 'moong-daal-chilla',
      category: 'Breakfast',
      mealType: 'Breakfast',
      primaryIngredient: 'Split Mung Dal Batter',
      prepTimeMinutes: 15,
      cookTimeMinutes: 12,
      servings: 2,
      description: 'Crispy, protein-packed yellow moong lentil crepe blended with ginger and cumin, light on the stomach.',
      dietary: ['Vegetarian', 'Gluten-Free', 'High-Protein'],
      allergens: [],
      estimatedCostPkr: 50,
      ingredients: [
        { name: 'Green Mung Beans (Moong Dal)', quantityText: '1 cup soaked', baseAmount: 150, unit: 'g', productId: 20 },
        { name: 'Fresh Ginger', quantityText: '1/2 inch', baseAmount: 5, unit: 'g', productId: 58 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 47 },
        { name: 'Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Blend soaked moong dal with ginger, cumin, and salt into a smooth, thick crepe batter.',
        'Spread thinly onto a preheated iron tawa and cook with a touch of ghee until crisp and golden.'
      ],
      nutrition: { calories: 180, proteinGrams: 10, carbsGrams: 24, fiberGrams: 4.5, fatsGrams: 4 }
    },
    {
      id: 'fruit-and-nut-bowl',
      title: 'Fruit and Nut Bowl',
      urduTitle: 'پھل اور میوہ جات کا پیالہ',
      slug: 'fruit-and-nut-bowl',
      category: 'Breakfast',
      mealType: 'Breakfast',
      primaryIngredient: 'Fresh Fruits & Premium Nuts',
      prepTimeMinutes: 8,
      cookTimeMinutes: 0,
      servings: 2,
      description: 'Energizing fresh breakfast bowl combining crisp apples, ripe bananas, raw forest honey, and crunchy dry fruits.',
      dietary: ['Vegetarian', 'Raw Food', 'Energy-Boosting', 'Quick'],
      allergens: ['Tree Nuts'],
      estimatedCostPkr: 130,
      ingredients: [
        { name: 'Red Apple', quantityText: '1 crisp apple diced', baseAmount: 120, unit: 'g', productId: 1 },
        { name: 'Banana', quantityText: '1 banana sliced', baseAmount: 100, unit: 'g', productId: 2 },
        { name: 'California Almonds (Badam)', quantityText: '8 whole nuts', baseAmount: 12, unit: 'g', productId: 48 },
        { name: 'Walnut Kernels (Akhrot Giri)', quantityText: '4 halves', baseAmount: 10, unit: 'g', productId: 49 },
        { name: 'Raw Forest Honey', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 57 }
      ],
      instructions: [
        'Chop fresh apples and slice ripe bananas into a breakfast bowl.',
        'Scatter chopped almonds and walnut kernels over the fruit.',
        'Drizzle pure raw forest honey over the top and enjoy immediately.'
      ],
      nutrition: { calories: 260, proteinGrams: 4.5, carbsGrams: 46, fiberGrams: 5.5, fatsGrams: 8 }
    },
    {
      id: 'barley-porridge',
      title: 'Barley Porridge (Talbina)',
      urduTitle: 'تلبینہ (جو کا دلیہ)',
      slug: 'barley-talbina-porridge',
      category: 'Breakfast',
      mealType: 'Breakfast',
      primaryIngredient: 'Whole Barley Flour',
      prepTimeMinutes: 5,
      cookTimeMinutes: 15,
      servings: 2,
      description: 'The ancient Sunnah porridge prepared by simmering whole stone-ground barley flour in milk and sweetening with Aseel dates.',
      dietary: ['Vegetarian', 'Gentle-Digestion'],
      allergens: ['Dairy'],
      estimatedCostPkr: 75,
      ingredients: [
        { name: 'Barley Flour (Jau Ka Atta)', quantityText: '3 tbsp (45g)', baseAmount: 45, unit: 'g', productId: 134 },
        { name: 'Fresh Farm Milk', quantityText: '2 cups (500ml)', baseAmount: 500, unit: 'ml', productId: 38 },
        { name: 'Aseel Dates (Khajoor)', quantityText: '4 dates chopped', baseAmount: 30, unit: 'g', productId: 53 },
        { name: 'Raw Forest Honey', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 57 }
      ],
      instructions: [
        'Whisk barley flour in 1/2 cup cold milk until lump-free.',
        'Heat remaining milk in a pot, pour in barley mixture, and simmer on low for 12 minutes.',
        'Add chopped dates and honey; serve warm.'
      ],
      nutrition: { calories: 255, proteinGrams: 8.5, carbsGrams: 40, fiberGrams: 4.5, fatsGrams: 6.5 }
    },

    // =========================================================================
    // GROUP D: GRAINS AND ATTA
    // =========================================================================
    {
      id: 'whole-wheat-roti',
      title: 'Whole-Wheat Roti (Chakki Phulka)',
      urduTitle: 'گندم کی پھلکا روٹی',
      slug: 'whole-wheat-roti',
      category: 'Grains and Atta',
      mealType: 'Lunch',
      primaryIngredient: 'Stone-Ground Chakki Atta',
      prepTimeMinutes: 15,
      cookTimeMinutes: 10,
      servings: 4,
      description: 'Puffing, ultra-soft Pakistani flatbread hand-kneaded with 100% natural whole-wheat chakki flour and cooked over iron tawa.',
      dietary: ['Vegetarian', 'Dairy-Free', 'High-Fiber'],
      allergens: [],
      estimatedCostPkr: 35,
      ingredients: [
        { name: 'Whole Wheat Atta (Chakki Gandum)', quantityText: '2 cups (250g)', baseAmount: 250, unit: 'g', productId: 132 },
        { name: 'Pure Desi Ghee', quantityText: '1 tsp brushed', baseAmount: 5, unit: 'g', productId: 31 },
        { name: 'Pink Himalayan Salt', quantityText: '1/4 tsp', baseAmount: 2, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Knead chakki atta with lukewarm water into a smooth, elastic dough. Rest 15 minutes.',
        'Roll into thin discs and bake on hot tawa until bubbles form, then puff over direct flame.'
      ],
      nutrition: { calories: 125, proteinGrams: 4.2, carbsGrams: 25, fiberGrams: 3.8, fatsGrams: 1.2 }
    },
    {
      id: 'barley-roti',
      title: 'Barley Roti (Jau Ki Roti)',
      urduTitle: 'جو کی روٹی',
      slug: 'barley-roti',
      category: 'Grains and Atta',
      mealType: 'Lunch',
      primaryIngredient: 'Barley Flour (Jau Ka Atta)',
      prepTimeMinutes: 10,
      cookTimeMinutes: 12,
      servings: 3,
      description: 'Traditional wholesome barley flatbread, low on the glycemic index and highly prized for slow-burning glucose energy.',
      dietary: ['Vegetarian', 'Diabetic-Friendly', 'High-Fiber'],
      allergens: [],
      estimatedCostPkr: 40,
      ingredients: [
        { name: 'Barley Flour (Jau Ka Atta)', quantityText: '2 cups (200g)', baseAmount: 200, unit: 'g', productId: 134 },
        { name: 'Pure Desi Ghee', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Knead barley flour with warm water; roll gently and cook on medium iron tawa until lightly toasted.'
      ],
      nutrition: { calories: 140, proteinGrams: 4, carbsGrams: 28, fiberGrams: 5, fatsGrams: 1.5 }
    },
    {
      id: 'multigrain-roti',
      title: 'Multigrain Roti',
      urduTitle: 'ملٹی گرین غذائی روٹی',
      slug: 'multigrain-roti',
      category: 'Grains and Atta',
      mealType: 'Dinner',
      primaryIngredient: 'Wheat, Barley, Jowar & Bajra',
      prepTimeMinutes: 15,
      cookTimeMinutes: 12,
      servings: 4,
      description: 'Powerhouse ancient grain flatbread combining whole wheat, barley, pearl millet, and sorghum with golden flaxseeds.',
      dietary: ['Vegetarian', 'Superfood', 'High-Fiber'],
      allergens: [],
      estimatedCostPkr: 55,
      ingredients: [
        { name: 'Whole Wheat Atta (Chakki Gandum)', quantityText: '1 cup (125g)', baseAmount: 125, unit: 'g', productId: 132 },
        { name: 'Barley Flour (Jau Ka Atta)', quantityText: '1/3 cup (40g)', baseAmount: 40, unit: 'g', productId: 134 },
        { name: 'Sorghum Flour (Jowar Ka Atta)', quantityText: '1/3 cup (40g)', baseAmount: 40, unit: 'g', productId: 136 },
        { name: 'Pearl Millet Flour (Bajra Ka Atta)', quantityText: '1/3 cup (40g)', baseAmount: 40, unit: 'g', productId: 135 },
        { name: 'Flaxseeds (Alsi)', quantityText: '1 tbsp ground', baseAmount: 10, unit: 'g', productId: 41 }
      ],
      instructions: [
        'Mix all four flours and ground flaxseeds. Knead with hot water until pliable.',
        'Roll out carefully and roast on medium tawa until aromatic brown specks appear.'
      ],
      nutrition: { calories: 150, proteinGrams: 5, carbsGrams: 28, fiberGrams: 5.5, fatsGrams: 2 }
    },
    {
      id: 'vegetable-pulao',
      title: 'Vegetable Pulao',
      urduTitle: 'خوشبودار سبزی پلاؤ',
      slug: 'vegetable-pulao',
      category: 'Grains and Atta',
      mealType: 'Lunch',
      primaryIngredient: 'Basmati Rice & Farm Veggies',
      prepTimeMinutes: 15,
      cookTimeMinutes: 25,
      servings: 4,
      description: 'Fragrant aged long-grain basmati rice cooked in whole spice yakhni with sweet peas, tender carrots, and potatoes.',
      dietary: ['Vegetarian', 'Gluten-Free'],
      allergens: [],
      estimatedCostPkr: 135,
      ingredients: [
        { name: 'Super Kernel White Basmati Rice', quantityText: '2 cups (360g)', baseAmount: 360, unit: 'g', productId: 106 },
        { name: 'Fresh Green Peas (Matar Dana)', quantityText: '1/2 cup', baseAmount: 60, unit: 'g', productId: 94 },
        { name: 'Carrot', quantityText: '1 large sliced', baseAmount: 80, unit: 'g', productId: 8 },
        { name: 'Potato', quantityText: '1 large diced', baseAmount: 100, unit: 'g', productId: 11 },
        
        { name: 'Pure Desi Ghee', quantityText: '2 tbsp', baseAmount: 25, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Soak basmati rice for 30 minutes.',
        'In a heavy pot, melt desi ghee, fry sliced onions until golden, then add Pulao Masala and veggies.',
        'Add 3.5 cups of water and salt. Bring to a boil, stir in drained rice.',
        'Cook on high until water is absorbed, then cover tightly and put on dum for 15 minutes.'
      ],
      nutrition: { calories: 290, proteinGrams: 6.5, carbsGrams: 54, fiberGrams: 3.5, fatsGrams: 5 }
    },
    {
      id: 'brown-rice',
      title: 'Simple Brown Rice',
      urduTitle: 'براؤن رائس',
      slug: 'steamed-brown-rice',
      category: 'Grains and Atta',
      mealType: 'Lunch',
      primaryIngredient: 'Whole Grain Brown Rice',
      prepTimeMinutes: 10,
      cookTimeMinutes: 30,
      servings: 3,
      description: 'Nutty, unpolished whole-grain brown rice steamed with a touch of roasted cumin and desi ghee.',
      dietary: ['Vegetarian', 'High-Fiber', 'Gluten-Free'],
      allergens: [],
      estimatedCostPkr: 75,
      ingredients: [
        { name: 'Whole Grain Brown Rice', quantityText: '1.5 cups (250g)', baseAmount: 250, unit: 'g', productId: 25 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 47 },
        { name: 'Pure Desi Ghee', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Rinse brown rice and soak for 45 minutes.',
        'Boil in 3 cups of water with cumin and salt; simmer covered on low heat for 25 minutes until tender.'
      ],
      nutrition: { calories: 215, proteinGrams: 4.8, carbsGrams: 45, fiberGrams: 3.5, fatsGrams: 2 }
    },
    {
      id: 'daal-and-rice',
      title: 'Daal and Rice (Daal Chawal)',
      urduTitle: 'دال چاول',
      slug: 'classic-daal-chawal',
      category: 'Grains and Atta',
      mealType: 'Lunch',
      primaryIngredient: 'Basmati Rice & Masoor Dal',
      prepTimeMinutes: 15,
      cookTimeMinutes: 25,
      servings: 4,
      description: 'The beloved everyday staple: steaming fragrant white basmati rice topped with spicy tempered red lentil gravy.',
      dietary: ['Vegetarian', 'Complete-Protein'],
      allergens: [],
      estimatedCostPkr: 140,
      ingredients: [
        { name: 'Red Lentils (Masoor Dal)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 21 },
        { name: 'Super Kernel White Basmati Rice', quantityText: '1.5 cups (250g)', baseAmount: 250, unit: 'g', productId: 106 },
        { name: 'Pure Desi Ghee', quantityText: '2 tbsp', baseAmount: 25, unit: 'g', productId: 31 },
        
      ],
      instructions: [
        'Cook basmati rice and masoor daal simultaneously in separate pots.',
        'Plate steaming rice, ladle hot daal over top, and spoon fragrant ghee tadka.'
      ],
      nutrition: { calories: 340, proteinGrams: 14, carbsGrams: 62, fiberGrams: 6, fatsGrams: 5 }
    },

    // =========================================================================
    // GROUP E: DAIRY AND PANEER
    // =========================================================================
    {
      id: 'homemade-paneer',
      title: 'Homemade Paneer',
      urduTitle: 'گھر کا بنا تازہ پنیر',
      slug: 'homemade-paneer',
      category: 'Dairy and Paneer',
      mealType: 'Lunch',
      primaryIngredient: 'Pure Farm Milk & Lemon',
      prepTimeMinutes: 5,
      cookTimeMinutes: 15,
      servings: 4,
      description: 'Soft, fresh artisanal cottage cheese curdled naturally from whole cream farm milk using freshly squeezed desi lemon juice.',
      dietary: ['Vegetarian', 'High-Protein', 'Gluten-Free'],
      allergens: ['Dairy'],
      estimatedCostPkr: 190,
      ingredients: [
        { name: 'Fresh Farm Milk', quantityText: '1 liter', baseAmount: 1000, unit: 'ml', productId: 38 },
        { name: 'Fresh Desi Lemon', quantityText: '2 lemons juiced', baseAmount: 30, unit: 'ml', productId: 71 }
      ],
      instructions: [
        'Bring fresh farm milk to a gentle boil in a heavy pot.',
        'Turn off heat and stir in lemon juice gradually until curds separate from greenish whey.',
        'Strain through clean muslin cloth, press with a heavy weight for 25 minutes, then cut into cubes.'
      ],
      nutrition: { calories: 175, proteinGrams: 12, carbsGrams: 2, fiberGrams: 0, fatsGrams: 13 }
    },
    {
      id: 'palak-paneer',
      title: 'Palak Paneer',
      urduTitle: 'پالک پنیر',
      slug: 'palak-paneer',
      category: 'Dairy and Paneer',
      mealType: 'Dinner',
      primaryIngredient: 'Fresh Farm Spinach & Pure Paneer',
      prepTimeMinutes: 15,
      cookTimeMinutes: 20,
      servings: 4,
      description: 'Soft paneer cubes simmered in a velvety garlic-scented spinach puree seasoned with roasted cumin and desi ghee.',
      dietary: ['Vegetarian', 'High-Protein', 'Keto-Friendly'],
      allergens: ['Dairy'],
      estimatedCostPkr: 165,
      ingredients: [
        { name: 'Spinach', quantityText: '2 bunches (500g)', baseAmount: 500, unit: 'g', productId: 7 },
        { name: 'Fresh Paneer', quantityText: '200g cubed', baseAmount: 200, unit: 'g', productId: 32 },
        { name: 'Fresh Desi Garlic', quantityText: '5 cloves minced', baseAmount: 20, unit: 'g', productId: 131 },
        { name: 'Pure Desi Ghee', quantityText: '2 tbsp', baseAmount: 25, unit: 'g', productId: 31 },
        { name: 'Garam Masala', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 172 }
      ],
      instructions: [
        'Blanch spinach in boiling water for 2 minutes, then plunge into cold water to retain emerald color. Puree smooth.',
        'In a pan, warm desi ghee, fry minced garlic and green chilies until fragrant.',
        'Add spinach puree, Garam Masala, and salt. Cook on low heat for 5 minutes.',
        'Fold in fresh paneer cubes gently and simmer for 3 minutes before serving.'
      ],
      nutrition: { calories: 230, proteinGrams: 14, carbsGrams: 6, fiberGrams: 4, fatsGrams: 17 }
    },
    {
      id: 'paneer-bhurji',
      title: 'Paneer Bhurji (Scrambled Paneer)',
      urduTitle: 'پنیر بھورجی',
      slug: 'paneer-bhurji',
      category: 'Dairy and Paneer',
      mealType: 'Breakfast',
      primaryIngredient: 'Crumbled Fresh Paneer',
      prepTimeMinutes: 10,
      cookTimeMinutes: 12,
      servings: 3,
      description: 'Quick scrambled cottage cheese cooked with chopped onions, juicy tomatoes, fresh green chilies, and aromatic spices.',
      dietary: ['Vegetarian', 'High-Protein', 'Quick'],
      allergens: ['Dairy'],
      estimatedCostPkr: 135,
      ingredients: [
        { name: 'Fresh Paneer', quantityText: '200g crumbled', baseAmount: 200, unit: 'g', productId: 32 },
        { name: 'Onion', quantityText: '1 medium finely diced', baseAmount: 70, unit: 'g', productId: 12 },
        { name: 'Tomato', quantityText: '1 medium chopped', baseAmount: 80, unit: 'g', productId: 10 },
        { name: 'Organic green Chili', quantityText: '1 piece minced', baseAmount: 5, unit: 'g', productId: 84 },
        { name: 'Haldi Powder (Pure Turmeric)', quantityText: '1/3 tsp', baseAmount: 2, unit: 'g', productId: 167 },
        { name: 'Pure Desi Ghee', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 31 }
      ],
      instructions: [
        'Heat desi ghee, sauté onions and green chilies until lightly translucent.',
        'Add chopped tomatoes and turmeric; cook until soft.',
        'Toss in crumbled paneer and salt. Stir-fry for 3-4 minutes on medium heat. Garnish with coriander.'
      ],
      nutrition: { calories: 215, proteinGrams: 13.5, carbsGrams: 5, fiberGrams: 1.5, fatsGrams: 16 }
    },
    {
      id: 'homemade-plain-yogurt',
      title: 'Homemade Plain Yogurt (Fresh Dahi)',
      urduTitle: 'گھر کا میٹھا دہی',
      slug: 'homemade-plain-yogurt',
      category: 'Dairy and Paneer',
      mealType: 'Breakfast',
      primaryIngredient: 'Pure Farm Milk',
      prepTimeMinutes: 5,
      cookTimeMinutes: 10,
      servings: 6,
      description: 'Thick, creamy probiotic-rich whole-milk curd naturally cultured in earthen clay pots.',
      dietary: ['Vegetarian', 'Probiotic'],
      allergens: ['Dairy'],
      estimatedCostPkr: 95,
      ingredients: [
        { name: 'Fresh Farm Milk', quantityText: '1 liter', baseAmount: 1000, unit: 'ml', productId: 38 },
        { name: 'Plain Yogurt (Dahi)', quantityText: '1 tbsp starter culture', baseAmount: 20, unit: 'g', productId: 33 }
      ],
      instructions: [
        'Boil fresh milk and let cool until lukewarm (approx 42°C).',
        'Whisk in 1 tbsp live dahi starter. Pour into an earthen pot, cover, and keep in warm place for 6 hours.'
      ],
      nutrition: { calories: 130, proteinGrams: 7.5, carbsGrams: 9, fiberGrams: 0, fatsGrams: 8 }
    },
    {
      id: 'homemade-ghee',
      title: 'Homemade Desi Ghee',
      urduTitle: 'خالص دیسی گھی',
      slug: 'homemade-desi-ghee',
      category: 'Dairy and Paneer',
      mealType: 'Snacks',
      primaryIngredient: 'Dairy Thick Cream (Malai)',
      prepTimeMinutes: 5,
      cookTimeMinutes: 25,
      servings: 10,
      description: 'Aromatic, golden clarified butter slow-cooked from cultured cream until milk solids caramelize to sweet nutty perfection.',
      dietary: ['Vegetarian', 'Lactose-Free', 'Keto-Friendly'],
      allergens: ['Dairy'],
      estimatedCostPkr: 220,
      ingredients: [
        { name: 'Fresh Dairy Thick Cream (Malai)', quantityText: '500g', baseAmount: 500, unit: 'g', productId: 120 }
      ],
      instructions: [
        'Melt cream in heavy stainless steel pan over medium flame.',
        'Cook on low heat as liquid evaporates and milk solids separate and brown.',
        'Strain golden liquid through fine mesh into clean glass jar.'
      ],
      nutrition: { calories: 120, proteinGrams: 0, carbsGrams: 0, fiberGrams: 0, fatsGrams: 14 }
    },
    {
      id: 'paneer-salad',
      title: 'Paneer Salad',
      urduTitle: 'پنیر سلاد',
      slug: 'paneer-salad',
      category: 'Dairy and Paneer',
      mealType: 'Lunch',
      primaryIngredient: 'Fresh Paneer & Crisp Salad',
      prepTimeMinutes: 10,
      cookTimeMinutes: 0,
      servings: 2,
      description: 'Fresh light Mediterranean-Pakistani salad with cubed cottage cheese, garden cucumbers, juicy tomatoes, and extra virgin olive oil.',
      dietary: ['Vegetarian', 'Gluten-Free', 'Low-Carb'],
      allergens: ['Dairy'],
      estimatedCostPkr: 110,
      ingredients: [
        { name: 'Fresh Paneer', quantityText: '150g cubed', baseAmount: 150, unit: 'g', productId: 32 },
        { name: 'Cucumber', quantityText: '1 diced', baseAmount: 120, unit: 'g', productId: 9 },
        { name: 'Tomato', quantityText: '1 diced', baseAmount: 90, unit: 'g', productId: 10 },
        { name: 'Cold Pressed Extra Virgin Olive Oil', quantityText: '1 tbsp', baseAmount: 15, unit: 'ml', productId: 121 },
        { name: 'Chaat Masala', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 173 }
      ],
      instructions: [
        'Combine diced cucumbers, tomatoes, and paneer cubes in a salad bowl.',
        'Drizzle extra virgin olive oil and season with chaat masala and lemon juice. Toss gently.'
      ],
      nutrition: { calories: 210, proteinGrams: 11, carbsGrams: 6, fiberGrams: 2, fatsGrams: 16 }
    },

    // =========================================================================
    // GROUP F: FRUITS, SEEDS AND DRY FRUITS
    // =========================================================================
    {
      id: 'seasonal-fruit-salad',
      title: 'Seasonal Fruit Salad (Karachi Fruit Chaat)',
      urduTitle: 'فروٹ چاٹ',
      slug: 'seasonal-fruit-salad',
      category: 'Fruits and Seeds',
      mealType: 'Snacks',
      primaryIngredient: 'Assorted Seasonal Farm Fruits',
      prepTimeMinutes: 10,
      cookTimeMinutes: 0,
      servings: 4,
      description: 'Refreshing colorful medley of apples, oranges, guavas, and ruby pomegranate seeds tossed with tangy street-style chaat masala.',
      dietary: ['Vegetarian', 'Dairy-Free', 'Raw Food'],
      allergens: [],
      estimatedCostPkr: 110,
      ingredients: [
        { name: 'Red Apple', quantityText: '1 diced', baseAmount: 120, unit: 'g', productId: 1 },
        { name: 'Orange', quantityText: '1 peeled & segmented', baseAmount: 130, unit: 'g', productId: 3 },
        { name: 'Guava', quantityText: '1 diced', baseAmount: 100, unit: 'g', productId: 4 },
        { name: 'Pomegranate', quantityText: '1/2 cup arils', baseAmount: 70, unit: 'g', productId: 5 },
        { name: 'Chaat Masala', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 173 },
        { name: 'Fresh Desi Lemon', quantityText: '1/2 lemon juiced', baseAmount: 10, unit: 'ml', productId: 71 }
      ],
      instructions: [
        'Chop all fresh fruits into bite-sized pieces and transfer to a large glass bowl.',
        'Sprinkle Karachi Chaat Masala and squeeze fresh lemon juice over the fruits.',
        'Toss gently and serve chilled.'
      ],
      nutrition: { calories: 95, proteinGrams: 1.5, carbsGrams: 23, fiberGrams: 4.5, fatsGrams: 0.5 }
    },
    {
      id: 'apple-and-oats-bowl',
      title: 'Apple and Oats Bowl',
      urduTitle: 'سیب اور اوٹس کا ناشتہ',
      slug: 'apple-and-oats-bowl',
      category: 'Fruits and Seeds',
      mealType: 'Breakfast',
      primaryIngredient: 'Crisp Apple & Rolled Oats',
      prepTimeMinutes: 5,
      cookTimeMinutes: 6,
      servings: 2,
      description: 'Warm comfort bowl with spiced stewed apple slices, whole rolled oats, Ceylon cinnamon, and toasted walnut halves.',
      dietary: ['Vegetarian', 'Heart-Healthy'],
      allergens: ['Dairy', 'Tree Nuts'],
      estimatedCostPkr: 95,
      ingredients: [
        { name: 'Red Apple', quantityText: '1 grated/sliced', baseAmount: 120, unit: 'g', productId: 1 },
        { name: 'Rolled Oats', quantityText: '1 cup', baseAmount: 80, unit: 'g', productId: 28 },
        { name: 'Pure Ceylon Cinnamon Sticks', quantityText: '1/2 tsp ground', baseAmount: 2, unit: 'g', productId: 127 },
        { name: 'Fresh Farm Milk', quantityText: '1.5 cups', baseAmount: 375, unit: 'ml', productId: 38 },
        { name: 'Walnut Kernels (Akhrot Giri)', quantityText: '4 halves', baseAmount: 10, unit: 'g', productId: 49 }
      ],
      instructions: [
        'Cook rolled oats in milk with cinnamon and grated apple for 5 minutes until thick.',
        'Top with walnut pieces and honey.'
      ],
      nutrition: { calories: 250, proteinGrams: 8.5, carbsGrams: 39, fiberGrams: 5, fatsGrams: 7 }
    },
    {
      id: 'banana-and-oats-bowl',
      title: 'Banana and Oats Bowl',
      urduTitle: 'کیلا اور اوٹس کا پیالہ',
      slug: 'banana-and-oats-bowl',
      category: 'Fruits and Seeds',
      mealType: 'Breakfast',
      primaryIngredient: 'Sweet Banana & Rolled Oats',
      prepTimeMinutes: 5,
      cookTimeMinutes: 5,
      servings: 2,
      description: 'Creamy oats cooked with ripe mashed bananas, chia seeds, and raw honey for high-potassium morning fuel.',
      dietary: ['Vegetarian', 'Energy-Boosting'],
      allergens: ['Dairy'],
      estimatedCostPkr: 80,
      ingredients: [
        { name: 'Banana', quantityText: '1 mashed + 1 sliced', baseAmount: 180, unit: 'g', productId: 2 },
        { name: 'Rolled Oats', quantityText: '1 cup', baseAmount: 80, unit: 'g', productId: 28 },
        { name: 'Chia Seeds', quantityText: '1 tbsp', baseAmount: 12, unit: 'g', productId: 42 },
        { name: 'Fresh Farm Milk', quantityText: '1.5 cups', baseAmount: 375, unit: 'ml', productId: 38 }
      ],
      instructions: [
        'Simmer oats in milk with mashed banana for 5 minutes.',
        'Stir in chia seeds, top with sliced banana, and rest 2 minutes before serving.'
      ],
      nutrition: { calories: 280, proteinGrams: 9, carbsGrams: 48, fiberGrams: 6, fatsGrams: 6 }
    },
    {
      id: 'homemade-nut-mix',
      title: 'Homemade Nut Mix',
      urduTitle: 'مکس میوہ جات (ڈرائی فروٹ)',
      slug: 'homemade-nut-mix',
      category: 'Fruits and Seeds',
      mealType: 'Snacks',
      primaryIngredient: 'Premium Pakistani & Imported Nuts',
      prepTimeMinutes: 5,
      cookTimeMinutes: 5,
      servings: 6,
      description: 'Custom roasted blend of California almonds, Swat walnuts, creamy cashews, and golden raisins with a hint of pink salt.',
      dietary: ['Vegetarian', 'Gluten-Free', 'Keto-Friendly'],
      allergens: ['Tree Nuts'],
      estimatedCostPkr: 160,
      ingredients: [
        { name: 'California Almonds (Badam)', quantityText: '50g', baseAmount: 50, unit: 'g', productId: 48 },
        { name: 'Walnut Kernels (Akhrot Giri)', quantityText: '50g', baseAmount: 50, unit: 'g', productId: 49 },
        { name: 'Whole Cashews (Kaju)', quantityText: '50g', baseAmount: 50, unit: 'g', productId: 50 },
        { name: 'Golden Raisins (Kishmish)', quantityText: '30g', baseAmount: 30, unit: 'g', productId: 52 },
        { name: 'Pink Himalayan Salt', quantityText: '1/4 tsp', baseAmount: 2, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Dry roast almonds, walnuts, and cashews on a heavy pan for 4 minutes until fragrant.',
        'Toss with a pinch of pink salt, allow to cool, and mix in golden raisins. Store airtight.'
      ],
      nutrition: { calories: 170, proteinGrams: 5, carbsGrams: 10, fiberGrams: 2.5, fatsGrams: 13 }
    },
    {
      id: 'sesame-seed-ladoo',
      title: 'Sesame Seed Ladoo (Til Ke Laddu)',
      urduTitle: 'تل اور گڑ کے لڈو',
      slug: 'sesame-seed-ladoo',
      category: 'Fruits and Seeds',
      mealType: 'Snacks',
      primaryIngredient: 'White Sesame Seeds & Desi Gur',
      prepTimeMinutes: 10,
      cookTimeMinutes: 10,
      servings: 8,
      description: 'Traditional winter energy sweet made by roasting natural white sesame seeds and binding with melted artisanal jaggery.',
      dietary: ['Vegetarian', 'Iron-Rich', 'Calcium-Rich'],
      allergens: ['Sesame'],
      estimatedCostPkr: 70,
      ingredients: [
        { name: 'Sesame Seeds (Til)', quantityText: '1 cup (150g)', baseAmount: 150, unit: 'g', productId: 39 },
        { name: 'Traditional Jaggery Blocks (Desi Gur)', quantityText: '3/4 cup (120g) crushed', baseAmount: 120, unit: 'g', productId: 144 },
        { name: 'Pure Desi Ghee', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 31 },
        { name: 'Aromatic Green Cardamom', quantityText: '2 pods crushed', baseAmount: 2, unit: 'g', productId: 128 }
      ],
      instructions: [
        'Dry roast sesame seeds in a pan until lightly popping and fragrant; set aside.',
        'Melt desi ghee and crushed jaggery on low heat with 1 tbsp water until bubbly soft ball consistency.',
        'Stir in roasted sesame seeds and cardamom. Remove from heat.',
        'While warm, apply ghee on palms and shape into round balls.'
      ],
      nutrition: { calories: 145, proteinGrams: 3.5, carbsGrams: 15, fiberGrams: 2, fatsGrams: 8 }
    },
    {
      id: 'flaxseed-and-oats-bowl',
      title: 'Flaxseed and Oats Bowl',
      urduTitle: 'السی اور اوٹس کا باؤل',
      slug: 'flaxseed-and-oats-bowl',
      category: 'Fruits and Seeds',
      mealType: 'Breakfast',
      primaryIngredient: 'Roasted Flaxseeds & Rolled Oats',
      prepTimeMinutes: 5,
      cookTimeMinutes: 6,
      servings: 2,
      description: 'Omega-3 rich heart bowl prepared with fresh ground flaxseed powder, slow-cooked rolled oats, and raw Sidr honey.',
      dietary: ['Vegetarian', 'Omega-3-Rich'],
      allergens: ['Dairy'],
      estimatedCostPkr: 65,
      ingredients: [
        { name: 'Flaxseeds (Alsi)', quantityText: '2 tbsp ground', baseAmount: 20, unit: 'g', productId: 41 },
        { name: 'Rolled Oats', quantityText: '1 cup', baseAmount: 80, unit: 'g', productId: 28 },
        { name: 'Raw Forest Honey', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 57 },
        { name: 'Fresh Farm Milk', quantityText: '1.5 cups', baseAmount: 375, unit: 'ml', productId: 38 }
      ],
      instructions: [
        'Cook oats in milk for 5 minutes.',
        'Stir in freshly ground flaxseed powder off the heat; sweeten with raw honey.'
      ],
      nutrition: { calories: 260, proteinGrams: 9.5, carbsGrams: 36, fiberGrams: 6, fatsGrams: 8.5 }
    },
    {
      id: 'pumpkin-seed-snack',
      title: 'Pumpkin Seed Snack',
      urduTitle: 'بھنے ہوئے کدو کے بیج',
      slug: 'roasted-pumpkin-seeds',
      category: 'Fruits and Seeds',
      mealType: 'Snacks',
      primaryIngredient: 'Roasted Pumpkin Seeds',
      prepTimeMinutes: 2,
      cookTimeMinutes: 5,
      servings: 4,
      description: 'Crunchy zinc-dense roasted pumpkin seeds seasoned with fine Himalayan pink salt and freshly ground black pepper.',
      dietary: ['Vegetarian', 'Gluten-Free', 'Keto-Friendly'],
      allergens: [],
      estimatedCostPkr: 80,
      ingredients: [
        { name: 'Roasted Pumpkin Seeds', quantityText: '1 cup (120g)', baseAmount: 120, unit: 'g', productId: 40 },
        { name: 'Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 },
        { name: 'Cold Pressed Extra Virgin Olive Oil', quantityText: '1 tsp', baseAmount: 5, unit: 'ml', productId: 121 },
        { name: 'Kali Mirch Powder', quantityText: '1/4 tsp', baseAmount: 2, unit: 'g', productId: 171 }
      ],
      instructions: [
        'Toss pumpkin seeds in olive oil, pink salt, and black pepper.',
        'Toast on medium pan for 3 minutes until warm and extra crisp.'
      ],
      nutrition: { calories: 160, proteinGrams: 8, carbsGrams: 4, fiberGrams: 2, fatsGrams: 13 }
    },
    {
      id: 'date-and-nut-balls',
      title: 'Date and Nut Balls (Energy Truffles)',
      urduTitle: 'کھجور اور بادام کے لڈو',
      slug: 'date-and-nut-energy-balls',
      category: 'Fruits and Seeds',
      mealType: 'Snacks',
      primaryIngredient: 'Aseel Dates, Almonds & Walnuts',
      prepTimeMinutes: 15,
      cookTimeMinutes: 0,
      servings: 10,
      description: 'Zero-sugar natural energy bites prepared by blending soft Sukkur Aseel dates with crushed almonds and rolling in dry coconut.',
      dietary: ['Vegetarian', 'Vegan', 'No-Added-Sugar', 'Gluten-Free'],
      allergens: ['Tree Nuts'],
      estimatedCostPkr: 140,
      ingredients: [
        { name: 'Aseel Dates (Khajoor)', quantityText: '200g pitted', baseAmount: 200, unit: 'g', productId: 53 },
        { name: 'California Almonds (Badam)', quantityText: '50g', baseAmount: 50, unit: 'g', productId: 48 },
        { name: 'Walnut Kernels (Akhrot Giri)', quantityText: '40g', baseAmount: 40, unit: 'g', productId: 49 },
        { name: 'Desiccated Dried Coconut (Khopra Crushed)', quantityText: '30g for rolling', baseAmount: 30, unit: 'g', productId: 117 }
      ],
      instructions: [
        'Pulse almonds and walnuts in a grinder to coarse crumbs.',
        'Add pitted dates and pulse until a sticky dough forms.',
        'Roll into bite-sized balls and coat in desiccated coconut.'
      ],
      nutrition: { calories: 120, proteinGrams: 2.5, carbsGrams: 18, fiberGrams: 2.8, fatsGrams: 5 }
    },

    // =========================================================================
    // GROUP G: HEALTHY SNACKS
    // =========================================================================
    {
      id: 'roasted-chana',
      title: 'Roasted Chana (Chaat Masala Chana)',
      urduTitle: 'بھنا ہوا نمکین چنا',
      slug: 'roasted-chana',
      category: 'Healthy Snacks',
      mealType: 'Snacks',
      primaryIngredient: 'Roasted Chickpeas',
      prepTimeMinutes: 2,
      cookTimeMinutes: 3,
      servings: 4,
      description: 'Crisp high-protein roasted Bengal gram tossed in cold-pressed mustard oil, Himalayan pink salt, and Karachi chaat masala.',
      dietary: ['Vegetarian', 'High-Protein', 'Low-Calorie', 'Quick'],
      allergens: [],
      estimatedCostPkr: 55,
      ingredients: [
        { name: 'Chickpeas (Kabuli Chana)', quantityText: '1.5 cups roasted (200g)', baseAmount: 200, unit: 'g', productId: 19 },
        { name: 'Chaat Masala', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 173 },
        { name: 'Cold Pressed Pure Mustard Oil', quantityText: '1 tsp', baseAmount: 5, unit: 'ml', productId: 122 },
        { name: 'Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Warm mustard oil in a pan, toss in roasted chickpeas for 2 minutes, then season with chaat masala.'
      ],
      nutrition: { calories: 175, proteinGrams: 9.5, carbsGrams: 26, fiberGrams: 6, fatsGrams: 3.5 }
    },
    {
      id: 'homemade-oats-biscuits',
      title: 'Homemade Oats Biscuits',
      urduTitle: 'اوٹس اور گڑ کے بسکٹ',
      slug: 'homemade-oats-biscuits',
      category: 'Healthy Snacks',
      mealType: 'Snacks',
      primaryIngredient: 'Rolled Oats & Chakki Atta',
      prepTimeMinutes: 15,
      cookTimeMinutes: 18,
      servings: 8,
      description: 'Crisp rustic biscuits baked with stone-ground wheat flour, rolled oats, butter, and natural unrefined desi gur.',
      dietary: ['Vegetarian', 'Whole-Grain'],
      allergens: ['Dairy'],
      estimatedCostPkr: 95,
      ingredients: [
        { name: 'Rolled Oats', quantityText: '1 cup (80g)', baseAmount: 80, unit: 'g', productId: 28 },
        { name: 'Whole Wheat Atta (Chakki Gandum)', quantityText: '1/2 cup (60g)', baseAmount: 60, unit: 'g', productId: 132 },
        { name: 'Traditional Jaggery Blocks (Desi Gur)', quantityText: '1/2 cup crushed (80g)', baseAmount: 80, unit: 'g', productId: 144 },
        { name: 'Unsalted Butter', quantityText: '50g melted', baseAmount: 50, unit: 'g', productId: 36 }
      ],
      instructions: [
        'Mix oats, whole wheat flour, crushed gur, and melted butter into a stiff dough.',
        'Shape into round cookies and bake on tawa or oven at 170°C for 16 minutes until golden.'
      ],
      nutrition: { calories: 135, proteinGrams: 2.8, carbsGrams: 19, fiberGrams: 2.2, fatsGrams: 5.5 }
    },
    {
      id: 'whole-wheat-biscuits',
      title: 'Whole-Wheat Biscuits (Atta Cookies)',
      urduTitle: 'آٹا نان خطائی',
      slug: 'whole-wheat-biscuits',
      category: 'Healthy Snacks',
      mealType: 'Snacks',
      primaryIngredient: 'Chakki Atta & Desi Ghee',
      prepTimeMinutes: 15,
      cookTimeMinutes: 18,
      servings: 8,
      description: 'Traditional Pakistani crumbly bakery-style naan khatai made with pure chakki atta, desi ghee, and brown sugar.',
      dietary: ['Vegetarian'],
      allergens: ['Dairy'],
      estimatedCostPkr: 85,
      ingredients: [
        { name: 'Whole Wheat Atta (Chakki Gandum)', quantityText: '1.5 cups (180g)', baseAmount: 180, unit: 'g', productId: 132 },
        { name: 'Pure Desi Ghee', quantityText: '1/2 cup (100g)', baseAmount: 100, unit: 'g', productId: 31 },
        { name: 'Desi Brown Sugar (Gur Ki Shakkar)', quantityText: '1/2 cup (80g)', baseAmount: 80, unit: 'g', productId: 143 },
        { name: 'Aromatic Green Cardamom', quantityText: '1/2 tsp ground', baseAmount: 2, unit: 'g', productId: 128 }
      ],
      instructions: [
        'Cream desi ghee and brown sugar until pale and fluffy. Fold in wheat flour and cardamom.',
        'Form small discs, press an almond in the center, and bake until edges are light golden.'
      ],
      nutrition: { calories: 165, proteinGrams: 2.5, carbsGrams: 18, fiberGrams: 1.8, fatsGrams: 9 }
    },
    {
      id: 'vegetable-cutlets',
      title: 'Vegetable Cutlets',
      urduTitle: 'سبزیوں کے کٹلس',
      slug: 'vegetable-cutlets',
      category: 'Healthy Snacks',
      mealType: 'Snacks',
      primaryIngredient: 'Potatoes, Peas & Carrots',
      prepTimeMinutes: 15,
      cookTimeMinutes: 12,
      servings: 4,
      description: 'Crispy shallow-fried veggie patties made with boiled potatoes, green peas, carrots, and besan binder.',
      dietary: ['Vegetarian', 'Dairy-Free'],
      allergens: [],
      estimatedCostPkr: 80,
      ingredients: [
        { name: 'Potato', quantityText: '2 large boiled (300g)', baseAmount: 300, unit: 'g', productId: 11 },
        { name: 'Fresh Green Peas (Matar Dana)', quantityText: '1/2 cup boiled', baseAmount: 60, unit: 'g', productId: 94 },
        { name: 'Carrot', quantityText: '1 grated', baseAmount: 70, unit: 'g', productId: 8 },
        { name: 'Pure Gram Flour (Chana Besan)', quantityText: '2 tbsp', baseAmount: 25, unit: 'g', productId: 137 },
        { name: 'Chaat Masala', quantityText: '1 tsp', baseAmount: 5, unit: 'g', productId: 173 }
      ],
      instructions: [
        'Mash potatoes with boiled peas, grated carrots, chaat masala, and besan.',
        'Shape into round patties and pan-sear in 1 tbsp oil until golden crisp on both sides.'
      ],
      nutrition: { calories: 140, proteinGrams: 3.8, carbsGrams: 24, fiberGrams: 3.8, fatsGrams: 3 }
    },
    {
      id: 'homemade-vegetable-chips',
      title: 'Homemade Vegetable Chips',
      urduTitle: 'سبزیوں کے قدرتی چپس',
      slug: 'homemade-vegetable-chips',
      category: 'Healthy Snacks',
      mealType: 'Snacks',
      primaryIngredient: 'Sweet Potato & Beetroot',
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      servings: 3,
      description: 'Thinly sliced sweet potatoes and farm beetroots baked until crisp with cold-pressed olive oil and Lahori rock salt.',
      dietary: ['Vegetarian', 'Dairy-Free', 'Gluten-Free'],
      allergens: [],
      estimatedCostPkr: 70,
      ingredients: [
        { name: 'Sweet Potato (Shakarkandi)', quantityText: '1 large sliced thin', baseAmount: 200, unit: 'g', productId: 97 },
        { name: 'Fresh Organic Beetroot (Chukandar)', quantityText: '1 large sliced thin', baseAmount: 180, unit: 'g', productId: 98 },
        { name: 'Cold Pressed Extra Virgin Olive Oil', quantityText: '1.5 tbsp', baseAmount: 20, unit: 'ml', productId: 121 },
        { name: 'Pure Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Slice vegetables wafer-thin with a mandoline; toss in olive oil and pink salt.',
        'Spread on baking tray and bake at 160°C for 18-20 minutes until crisp.'
      ],
      nutrition: { calories: 120, proteinGrams: 1.8, carbsGrams: 18, fiberGrams: 3.5, fatsGrams: 4.8 }
    },

    // =========================================================================
    // GROUP H: DRINKS
    // =========================================================================
    {
      id: 'saunf-water',
      title: 'Saunf Water (Fennel Digestive Tea)',
      urduTitle: 'سونف کا قہوہ / پانی',
      slug: 'saunf-water',
      category: 'Drinks',
      mealType: 'Drink',
      primaryIngredient: 'Fennel Seeds (Saunf)',
      prepTimeMinutes: 2,
      cookTimeMinutes: 5,
      servings: 2,
      description: 'Traditional cooling herbal infusion made by steeping fragrant fennel seeds in water with raw honey for post-meal digestion.',
      dietary: ['Vegetarian', 'Digestive', 'Caffeine-Free', 'Quick'],
      allergens: [],
      estimatedCostPkr: 20,
      ingredients: [
        { name: 'Fennel Seeds (Saunf)', quantityText: '1 tbsp', baseAmount: 12, unit: 'g', productId: 45 },
        { name: 'Raw Forest Honey', quantityText: '1 tsp optional', baseAmount: 8, unit: 'g', productId: 57 }
      ],
      instructions: [
        'Boil 2 cups of water with 1 tbsp fennel seeds for 4 minutes until golden-tinted and fragrant.',
        'Strain into a cup and sip warm or chilled after meals.'
      ],
      nutrition: { calories: 25, proteinGrams: 0.5, carbsGrams: 6, fiberGrams: 1, fatsGrams: 0 }
    },
    {
      id: 'lemon-water',
      title: 'Lemon Honey Water',
      urduTitle: 'لیموں اور شہد کا پانی',
      slug: 'lemon-honey-water',
      category: 'Drinks',
      mealType: 'Drink',
      primaryIngredient: 'Fresh Desi Lemon & Raw Honey',
      prepTimeMinutes: 3,
      cookTimeMinutes: 0,
      servings: 1,
      description: 'Invigorating morning detox tonic prepared with freshly squeezed Pakistani lemon juice, raw forest honey, and a pinch of pink salt.',
      dietary: ['Vegetarian', 'Immunity-Boosting', 'Quick'],
      allergens: [],
      estimatedCostPkr: 25,
      ingredients: [
        { name: 'Fresh Desi Lemon', quantityText: '1 lemon juiced', baseAmount: 20, unit: 'ml', productId: 71 },
        { name: 'Raw Forest Honey', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 57 },
        { name: 'Pure Pink Himalayan Salt', quantityText: '1 pinch', baseAmount: 1, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Squeeze fresh lemon into a glass of lukewarm water; stir in raw honey and a pinch of pink salt.'
      ],
      nutrition: { calories: 45, proteinGrams: 0.2, carbsGrams: 12, fiberGrams: 0.2, fatsGrams: 0 }
    },
    {
      id: 'mint-water',
      title: 'Mint Cooler Water',
      urduTitle: 'پودینہ اور کھیرے کا ڈیٹاکس پانی',
      slug: 'mint-cucumber-water',
      category: 'Drinks',
      mealType: 'Drink',
      primaryIngredient: 'Fresh Mint & Crisp Cucumber',
      prepTimeMinutes: 5,
      cookTimeMinutes: 0,
      servings: 4,
      description: 'Refreshing summer hydration pitcher infused with bruised garden mint leaves, sliced cucumbers, and lemon.',
      dietary: ['Vegetarian', 'Raw Food', 'Hydrating'],
      allergens: [],
      estimatedCostPkr: 35,
      ingredients: [
        { name: 'Fresh Mint (Podina)', quantityText: '1/2 bunch leaves', baseAmount: 25, unit: 'g', productId: 15 },
        { name: 'Cucumber', quantityText: '1 sliced', baseAmount: 120, unit: 'g', productId: 9 },
        { name: 'Fresh Desi Lemon', quantityText: '1 sliced into rounds', baseAmount: 30, unit: 'g', productId: 71 }
      ],
      instructions: [
        'Place bruised mint leaves, cucumber ribbons, and lemon slices in a 1-liter jug of cold water. Chill 30 minutes.'
      ],
      nutrition: { calories: 20, proteinGrams: 0.8, carbsGrams: 4, fiberGrams: 1, fatsGrams: 0 }
    },
    {
      id: 'homemade-barley-water',
      title: 'Homemade Barley Water',
      urduTitle: 'جو کا ٹھنڈا پانی',
      slug: 'homemade-barley-water',
      category: 'Drinks',
      mealType: 'Drink',
      primaryIngredient: 'Whole Barley Grain',
      prepTimeMinutes: 5,
      cookTimeMinutes: 20,
      servings: 3,
      description: 'Renowned summer cooler and kidney tonic made by boiling whole barley grains, strained and seasoned with lemon and honey.',
      dietary: ['Vegetarian', 'Cooling', 'Kidney-Friendly'],
      allergens: [],
      estimatedCostPkr: 35,
      ingredients: [
        { name: 'Whole Barley (Jau)', quantityText: '1/4 cup (50g)', baseAmount: 50, unit: 'g', productId: 24 },
        { name: 'Fresh Desi Lemon', quantityText: '1 lemon juiced', baseAmount: 20, unit: 'ml', productId: 71 },
        { name: 'Raw Forest Honey', quantityText: '1 tbsp', baseAmount: 15, unit: 'g', productId: 57 }
      ],
      instructions: [
        'Simmer whole barley in 4 cups of water for 20 minutes until water turns milky. Strain, cool, and stir in lemon juice and honey.'
      ],
      nutrition: { calories: 55, proteinGrams: 1, carbsGrams: 14, fiberGrams: 1.2, fatsGrams: 0 }
    },
    {
      id: 'seasonal-fruit-smoothie',
      title: 'Seasonal Fruit Smoothie',
      urduTitle: 'آم اور کیلے کی قدرتی اسموتھی',
      slug: 'seasonal-fruit-smoothie',
      category: 'Drinks',
      mealType: 'Drink',
      primaryIngredient: 'Fresh Mango, Banana & Farm Yogurt',
      prepTimeMinutes: 5,
      cookTimeMinutes: 0,
      servings: 2,
      description: 'Thick, creamy tropical smoothie blended with seasonal mangoes, bananas, plain farm dahi, and soaked chia seeds.',
      dietary: ['Vegetarian', 'High-Protein', 'Probiotic'],
      allergens: ['Dairy'],
      estimatedCostPkr: 95,
      ingredients: [
        { name: 'Seasonal Mango', quantityText: '1 cup pulp (150g)', baseAmount: 150, unit: 'g', productId: 6 },
        { name: 'Banana', quantityText: '1 ripe banana', baseAmount: 100, unit: 'g', productId: 2 },
        { name: 'Plain Yogurt (Dahi)', quantityText: '1 cup (200g)', baseAmount: 200, unit: 'g', productId: 33 },
        { name: 'Chia Seeds', quantityText: '1 tbsp soaked', baseAmount: 12, unit: 'g', productId: 42 }
      ],
      instructions: [
        'Add mango pulp, banana, dahi, and ice cubes into blender. Blend until thick and velvety.',
        'Pour into tall glasses and stir in soaked chia seeds.'
      ],
      nutrition: { calories: 210, proteinGrams: 7, carbsGrams: 38, fiberGrams: 4, fatsGrams: 4 }
    },
    {
      id: 'plain-buttermilk',
      title: 'Plain Buttermilk (Namkeen Chaas)',
      urduTitle: 'نمکین مصالحہ دار چھاچھ',
      slug: 'plain-namkeen-buttermilk',
      category: 'Drinks',
      mealType: 'Drink',
      primaryIngredient: 'Traditional Chaas / Dahi',
      prepTimeMinutes: 5,
      cookTimeMinutes: 0,
      servings: 3,
      description: 'Refreshing savory Pakistani buttermilk whisked with roasted cumin seeds, crushed mint, and mineral-rich Lahori salt.',
      dietary: ['Vegetarian', 'Cooling', 'Probiotic'],
      allergens: ['Dairy'],
      estimatedCostPkr: 35,
      ingredients: [
        { name: 'Fresh Traditional Buttermilk (Chaas)', quantityText: '2 cups (500ml)', baseAmount: 500, unit: 'ml', productId: 119 },
        { name: 'Cumin Seeds (Zeera)', quantityText: '1/2 tsp roasted & crushed', baseAmount: 3, unit: 'g', productId: 47 },
        { name: 'Fresh Mint (Podina)', quantityText: '6 leaves crushed', baseAmount: 5, unit: 'g', productId: 15 },
        { name: 'Pure Pink Himalayan Salt', quantityText: '1/2 tsp', baseAmount: 3, unit: 'g', productId: 125 }
      ],
      instructions: [
        'Whisk cold buttermilk with roasted cumin powder, crushed mint, and pink salt until frothy.',
        'Serve ice-cold with lunch.'
      ],
      nutrition: { calories: 50, proteinGrams: 3.5, carbsGrams: 5, fiberGrams: 0.5, fatsGrams: 1.8 }
    }
  ];

  getAllRecipes(): Recipe[] {
    return [...this.recipes];
  }

  getRecipeById(id: string): Recipe | undefined {
    return this.recipes.find((r) => r.id === id || r.slug === id);
  }

  getLiveIngredientProduct(productId?: number): StoreProduct | undefined {
    if (!productId) return undefined;
    return this.productService.getProductById(productId);
  }

  isIngredientAvailable(productId?: number): boolean {
    if (!productId) return false;
    const p = this.productService.getProductById(productId);
    return !!p && p.stock > 0;
  }

  /**
   * Search recipes by query text, category, maximum preparation time, and dietary filter
   */
  searchRecipes(
    query = '',
    category = 'All',
    maxTime = 60,
    dietary = 'All'
  ): Recipe[] {
    const q = query.trim().toLowerCase();
    return this.recipes.filter((r) => {
      // Category filter
      if (category !== 'All' && r.category !== category && r.mealType !== category) {
        return false;
      }

      // Max total time filter (prep + cook)
      if (r.prepTimeMinutes + r.cookTimeMinutes > maxTime) {
        return false;
      }

      // Dietary filter
      if (dietary !== 'All' && (!r.dietary || !r.dietary.some((d) => d.toLowerCase() === dietary.toLowerCase()))) {
        return false;
      }

      // Query text match
      if (!q) return true;

      const titleMatch = r.title.toLowerCase().includes(q) || (r.urduTitle && r.urduTitle.includes(q));
      const descMatch = r.description.toLowerCase().includes(q);
      const ingredientMatch = r.ingredients.some((ing) => ing.name.toLowerCase().includes(q));
      const primaryMatch = r.primaryIngredient.toLowerCase().includes(q);

      return titleMatch || descMatch || ingredientMatch || primaryMatch;
    });
  }

  /**
   * Find recipes matching a list of ingredients
   */
  getRecipesByIngredients(ingredientKeywords: string[]): {
    recipe: Recipe;
    matchedCount: number;
    matchedIngredients: string[];
    missingIngredients: RecipeIngredient[];
  }[] {
    const cleanedKeywords = ingredientKeywords
      .map((k) => k.trim().toLowerCase())
      .filter((k) => k.length > 1);

    if (cleanedKeywords.length === 0) return [];

    const results: {
      recipe: Recipe;
      matchedCount: number;
      matchedIngredients: string[];
      missingIngredients: RecipeIngredient[];
    }[] = [];

    for (const recipe of this.recipes) {
      const matchedIngs: string[] = [];
      const missingIngs: RecipeIngredient[] = [];

      for (const ing of recipe.ingredients) {
        const ingName = ing.name.toLowerCase();
        const matched = cleanedKeywords.some((k) => ingName.includes(k) || k.includes(ingName.split(' ')[0]));
        if (matched) {
          matchedIngs.push(ing.name);
        } else {
          missingIngs.push(ing);
        }
      }

      if (matchedIngs.length > 0) {
        results.push({
          recipe,
          matchedCount: matchedIngs.length,
          matchedIngredients: matchedIngs,
          missingIngredients: missingIngs,
        });
      }
    }

    // Sort by most matched ingredients first
    return results.sort((a, b) => b.matchedCount - a.matchedCount);
  }

  /**
   * Find recipes by budget constraint
   */
  getRecipesByBudget(maxCostPkr: number, servings = 4): Recipe[] {
    return this.recipes.filter((r) => {
      const cost = r.estimatedCostPkr ?? 100;
      const adjustedCost = (cost / r.servings) * servings;
      return adjustedCost <= maxCostPkr;
    });
  }

  /**
   * Calculate exact ingredient cost vs full store package purchasing cost
   */
  getRecipeCost(recipe: Recipe): {
    estimatedUsedCost: number;
    fullPacksCost: number;
    matchedProductsCount: number;
  } {
    let usedCost = recipe.estimatedCostPkr ?? 0;
    let fullPacksCost = 0;
    let matchedCount = 0;

    for (const ing of recipe.ingredients) {
      if (ing.productId) {
        const prod = this.productService.getProductById(ing.productId);
        if (prod) {
          fullPacksCost += prod.price;
          matchedCount++;
        }
      }
    }

    return {
      estimatedUsedCost: usedCost,
      fullPacksCost,
      matchedProductsCount: matchedCount,
    };
  }

  addRecipeIngredientsToCart(
    ingredients: RecipeIngredient[],
    selectedOnly = false,
    selectedIds: number[] = []
  ): { addedCount: number; unavailableCount: number; addedNames: string[] } {
    let addedCount = 0;
    let unavailableCount = 0;
    const addedNames: string[] = [];

    for (const ing of ingredients) {
      if (!ing.productId) {
        continue;
      }
      if (selectedOnly && !selectedIds.includes(ing.productId)) {
        continue;
      }

      const product = this.productService.getProductById(ing.productId);
      if (product && product.stock > 0) {
        const result = this.cartService.addToCart(product, 1);
        if (result === 'Added to cart' || result === 'Updated cart') {
          addedCount++;
          addedNames.push(product.name);
        } else {
          unavailableCount++;
        }
      } else {
        unavailableCount++;
      }
    }

    return { addedCount, unavailableCount, addedNames };
  }
}
