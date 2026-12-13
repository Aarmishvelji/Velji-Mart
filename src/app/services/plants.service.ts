import { Injectable, inject } from '@angular/core';
import { CartService } from './cart.service';
import { ProductService } from './product.service';

export type PlantCategory =
  | 'Indoor Plants'
  | 'Outdoor Plants'
  | 'Edible Plants'
  | 'Fruit Trees'
  | 'Herbs & Medicinal'
  | 'Cacti & Succulents'
  | 'Flowering Plants'
  | 'Seeds & Bulbs'
  | 'Growing Supplies';

export type PlantDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type LightRequirement = 'Full Sun' | 'Partial Sun' | 'Shade' | 'Indirect Light';
export type WaterRequirement = 'Low' | 'Moderate' | 'High';

export interface Plant {
  id: string;
  name: string;
  urduName?: string;
  botanicalName?: string;
  category: PlantCategory;
  image: string;
  imageAlt: string;
  description: string;
  price: number;
  priceUnit: string;         // e.g., 'per plant', 'per packet', 'per kg'
  inStock: boolean;
  stockCount: number;
  difficulty: PlantDifficulty;
  light: LightRequirement;
  water: WaterRequirement;
  matureHeight?: string;
  growthRate?: string;
  floweringSeason?: string;
  benefits: string[];
  careInstructions: string[];
  tags: string[];
  isEdible: boolean;
  productId?: number;        // links to main product catalog if applicable
}

@Injectable({ providedIn: 'root' })
export class PlantsService {
  private readonly cartService = inject(CartService);
  private readonly productService = inject(ProductService);

  private readonly plants: Plant[] = [

    // ── INDOOR PLANTS ──────────────────────────────────────────────────────────
    {
      id: 'plt-001', name: 'Money Plant', urduName: 'منی پلانٹ', botanicalName: 'Epipremnum aureum',
      category: 'Indoor Plants', price: 350, priceUnit: 'per plant', inStock: true, stockCount: 50,
      image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&q=80',
      imageAlt: 'Money plant with heart-shaped green leaves in a pot',
      description: 'One of the most popular indoor plants in Pakistan. Extremely easy to grow, purifies air, and thrives in low light conditions.',
      difficulty: 'Beginner', light: 'Indirect Light', water: 'Low',
      matureHeight: '1–3 m (trailing)', growthRate: 'Fast',
      benefits: ['Air purifier', 'Low maintenance', 'Thrives in low light', 'Improves indoor humidity'],
      careInstructions: ['Water once every 7–10 days', 'Keep away from direct sunlight', 'Wipe leaves with damp cloth monthly', 'Repot every 2 years'],
      tags: ['indoor', 'low-light', 'air-purifier', 'easy', 'popular'],
      isEdible: false,
    },
    {
      id: 'plt-002', name: 'Peace Lily', botanicalName: 'Spathiphyllum',
      category: 'Indoor Plants', price: 550, priceUnit: 'per plant', inStock: true, stockCount: 30,
      image: 'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?w=400&q=80',
      imageAlt: 'Peace lily with white flowers in a ceramic pot',
      description: 'Elegant white-flowering indoor plant. Known for exceptional air-purifying abilities and tolerance for low light.',
      difficulty: 'Beginner', light: 'Indirect Light', water: 'Moderate',
      matureHeight: '45–65 cm', growthRate: 'Moderate',
      benefits: ['Removes toxins (benzene, formaldehyde)', 'Beautiful white blooms', 'Boosts humidity'],
      careInstructions: ['Water when top soil is dry', 'Mist leaves in dry weather', 'Feed monthly in growing season', 'Keep away from cold drafts'],
      tags: ['indoor', 'flowering', 'air-purifier', 'low-light'],
      isEdible: false,
    },
    {
      id: 'plt-003', name: 'Snake Plant', botanicalName: 'Sansevieria trifasciata',
      category: 'Indoor Plants', price: 450, priceUnit: 'per plant', inStock: true, stockCount: 40,
      image: 'https://images.unsplash.com/photo-1593691512429-cf71e96f38af?w=400&q=80',
      imageAlt: 'Snake plant with tall upright striped leaves',
      description: 'Virtually indestructible indoor plant. Produces oxygen at night — ideal for bedrooms. Excellent air purifier.',
      difficulty: 'Beginner', light: 'Indirect Light', water: 'Low',
      matureHeight: '70–90 cm', growthRate: 'Slow',
      benefits: ['Oxygenates at night', 'Tolerates neglect', 'Removes formaldehyde & benzene', 'Very low water needs'],
      careInstructions: ['Water once every 2–3 weeks', 'Allow soil to dry completely', 'Avoid overwatering (root rot risk)', 'Tolerates low light'],
      tags: ['indoor', 'beginner', 'bedroom', 'low-water', 'air-purifier'],
      isEdible: false,
    },
    {
      id: 'plt-004', name: 'Aloe Vera', urduName: 'ایلو ویرا / کوار گندل', botanicalName: 'Aloe barbadensis miller',
      category: 'Indoor Plants', price: 300, priceUnit: 'per plant', inStock: true, stockCount: 60,
      image: 'https://images.unsplash.com/photo-1596547609652-9cf5d8c76ea7?w=400&q=80',
      imageAlt: 'Aloe vera plant with thick succulent leaves in terracotta pot',
      description: 'Multi-purpose succulent with medicinal gel inside leaves. Used for sunburn, skin care and digestive health.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Low',
      matureHeight: '30–60 cm', growthRate: 'Moderate',
      benefits: ['Gel soothes burns & cuts', 'Skin moisturiser', 'Digestive support (aloe juice)', 'Air purifier'],
      careInstructions: ['Water deeply but infrequently (every 2–3 weeks)', 'Full sun or bright indirect light', 'Well-draining sandy soil', 'Never let roots sit in water'],
      tags: ['medicinal', 'succulent', 'skin-care', 'beginner', 'indoor'],
      isEdible: false,
    },

    // ── HERBS & MEDICINAL ──────────────────────────────────────────────────────
    {
      id: 'plt-005', name: 'Mint', urduName: 'پودینہ', botanicalName: 'Mentha spicata',
      category: 'Herbs & Medicinal', price: 150, priceUnit: 'per plant', inStock: true, stockCount: 100,
      image: 'https://images.unsplash.com/photo-1628684651260-b56540c58e69?w=400&q=80',
      imageAlt: 'Fresh mint plant with bright green leaves',
      description: 'Fresh aromatic herb used in chutney, raita, drinks and teas. Grows rapidly — great for kitchen gardens.',
      difficulty: 'Beginner', light: 'Partial Sun', water: 'Moderate',
      matureHeight: '30–90 cm', growthRate: 'Very Fast', floweringSeason: 'Summer',
      benefits: ['Digestive aid', 'Freshens breath', 'Repels insects', 'Used in cooking & drinks'],
      careInstructions: ['Keep soil moist', 'Partial sun preferred', 'Harvest regularly to prevent flowering', 'Contains roots — plant in pots to prevent spreading'],
      tags: ['herb', 'edible', 'kitchen-garden', 'fragrant', 'easy'],
      isEdible: true,
    },
    {
      id: 'plt-006', name: 'Tulsi', urduName: 'تلسی', botanicalName: 'Ocimum tenuiflorum',
      category: 'Herbs & Medicinal', price: 180, priceUnit: 'per plant', inStock: true, stockCount: 80,
      image: 'https://images.unsplash.com/photo-1587334274328-64186a80aeee?w=400&q=80',
      imageAlt: 'Holy basil (tulsi) plant with deep green leaves',
      description: 'Sacred and medicinal herb widely used across South Asia. Rich in antioxidants. Used in herbal teas and cooking.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Moderate',
      matureHeight: '30–60 cm', growthRate: 'Fast', floweringSeason: 'Late Summer',
      benefits: ['Adaptogen — reduces stress', 'Anti-inflammatory', 'Boosts immunity', 'Repels mosquitoes'],
      careInstructions: ['6+ hours of sun daily', 'Water regularly but do not overwater', 'Pinch flower buds to extend leaf harvest', 'Avoid cold — bring indoors in winter'],
      tags: ['herb', 'medicinal', 'sacred', 'edible', 'tea'],
      isEdible: true,
    },
    {
      id: 'plt-007', name: 'Curry Leaf', urduName: 'کری پتہ', botanicalName: 'Murraya koenigii',
      category: 'Herbs & Medicinal', price: 400, priceUnit: 'per plant', inStock: true, stockCount: 35,
      image: 'https://images.unsplash.com/photo-1626200922372-2cd4f3c33b49?w=400&q=80',
      imageAlt: 'Curry leaf plant with fragrant pinnate leaves',
      description: 'Essential ingredient in Pakistani and Indian cooking. Fresh curry leaves add irreplaceable aroma to curries and dals.',
      difficulty: 'Intermediate', light: 'Full Sun', water: 'Moderate',
      matureHeight: '1–2 m', growthRate: 'Moderate',
      benefits: ['Essential cooking herb', 'Rich in antioxidants', 'Anti-diabetic properties (traditional use)', 'Hair growth (traditional use)'],
      careInstructions: ['Full sun essential', 'Water 2–3 times per week', 'Well-draining soil', 'Protect from frost'],
      tags: ['herb', 'cooking', 'Pakistani', 'Indian', 'edible'],
      isEdible: true,
    },
    {
      id: 'plt-008', name: 'Moringa', urduName: 'سہانجنا', botanicalName: 'Moringa oleifera',
      category: 'Herbs & Medicinal', price: 500, priceUnit: 'per plant', inStock: true, stockCount: 25,
      image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&q=80',
      imageAlt: 'Moringa tree with delicate compound leaves',
      description: 'Called the "miracle tree" — leaves, pods and seeds are all edible and highly nutritious. Drought-tolerant.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Low',
      matureHeight: '3–12 m', growthRate: 'Very Fast',
      benefits: ['Extremely high in vitamins A, C, iron', 'Complete protein source', 'Anti-inflammatory', 'All parts edible'],
      careInstructions: ['Needs full sun', 'Drought-tolerant — water sparingly', 'Sandy or loamy well-draining soil', 'Prune regularly to keep manageable height'],
      tags: ['superfood', 'edible', 'medicinal', 'drought-tolerant', 'nutrition'],
      isEdible: true,
    },

    // ── EDIBLE PLANTS ──────────────────────────────────────────────────────────
    {
      id: 'plt-009', name: 'Green Chilli', urduName: 'ہری مرچ', botanicalName: 'Capsicum annuum',
      category: 'Edible Plants', price: 120, priceUnit: 'per plant', inStock: true, stockCount: 150,
      image: 'https://images.unsplash.com/photo-1593253244845-ab56ed195b98?w=400&q=80',
      imageAlt: 'Green chilli plant with small green peppers',
      description: 'Essential in Pakistani cooking. Grows well in pots on balconies. Produces heavily throughout summer.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Moderate',
      matureHeight: '45–75 cm', growthRate: 'Moderate', floweringSeason: 'Spring–Summer',
      benefits: ['Essential cooking ingredient', 'High in Vitamin C', 'Capsaicin — metabolism booster', 'Continuous harvest'],
      careInstructions: ['6–8 hours of sun daily', 'Water regularly — do not let dry out', 'Feed with balanced fertiliser monthly', 'Support with stake when fruiting'],
      tags: ['vegetable', 'edible', 'kitchen-garden', 'balcony', 'Pakistani'],
      isEdible: true,
    },
    {
      id: 'plt-010', name: 'Tomato', urduName: 'ٹماٹر', botanicalName: 'Solanum lycopersicum',
      category: 'Edible Plants', price: 100, priceUnit: 'per plant', inStock: true, stockCount: 120,
      image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&q=80',
      imageAlt: 'Tomato plant with clusters of red ripe tomatoes',
      description: 'Fresh homegrown tomatoes taste incomparably better than store-bought. Grows well in large pots or garden beds.',
      difficulty: 'Intermediate', light: 'Full Sun', water: 'High',
      matureHeight: '60 cm–2 m', growthRate: 'Fast', floweringSeason: 'Spring',
      benefits: ['High in lycopene (antioxidant)', 'Fresh organic produce', 'Rich in Vitamin C & K', 'No pesticides when grown at home'],
      careInstructions: ['Needs 8+ hours of sun', 'Water deeply every 1–2 days', 'Stake plant when tall', 'Remove suckers for bigger fruits'],
      tags: ['vegetable', 'edible', 'kitchen-garden', 'popular'],
      isEdible: true,
    },

    // ── FRUIT TREES ────────────────────────────────────────────────────────────
    {
      id: 'plt-011', name: 'Lemon Tree', urduName: 'لیموں', botanicalName: 'Citrus limon',
      category: 'Fruit Trees', price: 1200, priceUnit: 'per plant', inStock: true, stockCount: 15,
      image: 'https://images.unsplash.com/photo-1546630392-db5b1f04874a?w=400&q=80',
      imageAlt: 'Lemon tree with yellow lemons and glossy green leaves',
      description: 'Dwarf lemon tree suitable for large pots. Provides year-round fragrance and regular lemon harvest.',
      difficulty: 'Intermediate', light: 'Full Sun', water: 'Moderate',
      matureHeight: '1–2 m (dwarf)', growthRate: 'Slow', floweringSeason: 'Spring & Autumn',
      benefits: ['Year-round lemon supply', 'Fragrant flowers', 'High Vitamin C fruit', 'Suitable for pots'],
      careInstructions: ['6–8 hours direct sun', 'Water when top 2cm of soil is dry', 'Citrus-specific fertiliser monthly', 'Protect from frost below 5°C'],
      tags: ['fruit', 'citrus', 'pot-friendly', 'fragrant'],
      isEdible: true,
    },
    {
      id: 'plt-012', name: 'Guava Tree', urduName: 'امرود', botanicalName: 'Psidium guajava',
      category: 'Fruit Trees', price: 800, priceUnit: 'per plant', inStock: true, stockCount: 20,
      image: 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=400&q=80',
      imageAlt: 'Guava tree with green and yellow guava fruits',
      description: 'Pakistan\'s beloved fruit tree. Rich in Vitamin C — 4x more than oranges. Fast-growing and very productive.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Low',
      matureHeight: '3–8 m', growthRate: 'Fast', floweringSeason: 'Spring',
      benefits: ['Extremely rich in Vitamin C', 'High fibre fruit', 'Leaves used in herbal tea', 'Drought-tolerant'],
      careInstructions: ['Full sun', 'Drought-tolerant but water regularly for fruit', 'Prune after fruiting', 'Fertilise twice a year'],
      tags: ['fruit', 'Pakistani', 'vitamin-c', 'drought-tolerant'],
      isEdible: true,
    },

    // ── CACTI & SUCCULENTS ─────────────────────────────────────────────────────
    {
      id: 'plt-013', name: 'Cactus Mix', botanicalName: 'Various Cactaceae',
      category: 'Cacti & Succulents', price: 250, priceUnit: 'per plant', inStock: true, stockCount: 70,
      image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400&q=80',
      imageAlt: 'Assorted small cacti in terracotta pots',
      description: 'Assorted mini cacti — perfect for desks, windowsills and gift giving. Virtually zero maintenance.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Low',
      matureHeight: '5–20 cm', growthRate: 'Very Slow',
      benefits: ['Zero maintenance', 'Unique sculptural look', 'Long-lived (decades)', 'Perfect desk plant'],
      careInstructions: ['Bright direct sun', 'Water once every 3–4 weeks', 'Cactus/sandy soil essential', 'Never let roots stay wet'],
      tags: ['cactus', 'succulent', 'low-maintenance', 'desktop', 'gift'],
      isEdible: false,
    },
    {
      id: 'plt-014', name: 'Jade Plant', botanicalName: 'Crassula ovata',
      category: 'Cacti & Succulents', price: 400, priceUnit: 'per plant', inStock: true, stockCount: 40,
      image: 'https://images.unsplash.com/photo-1620127807580-990ec3b6c223?w=400&q=80',
      imageAlt: 'Jade plant with thick glossy green leaves in a pot',
      description: 'Long-lived succulent believed to bring good fortune. Develops a beautiful tree-like trunk with age.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Low',
      matureHeight: '90 cm–2 m', growthRate: 'Slow',
      benefits: ['Very long-lived (50+ years)', 'Improves humidity', 'Feng shui lucky plant', 'Drought-tolerant'],
      careInstructions: ['Bright light or direct sun', 'Water every 2–3 weeks', 'Allow to dry between watering', 'Well-draining soil'],
      tags: ['succulent', 'lucky', 'long-lived', 'low-water'],
      isEdible: false,
    },

    // ── FLOWERING PLANTS ──────────────────────────────────────────────────────
    {
      id: 'plt-015', name: 'Rose', urduName: 'گلاب', botanicalName: 'Rosa',
      category: 'Flowering Plants', price: 650, priceUnit: 'per plant', inStock: true, stockCount: 45,
      image: 'https://images.unsplash.com/photo-1490750967868-88df5691166e?w=400&q=80',
      imageAlt: 'Red rose bush with blooming flowers in a garden',
      description: 'The queen of flowers. Available in red, pink, yellow and white. Fragrant blooms throughout spring and autumn.',
      difficulty: 'Intermediate', light: 'Full Sun', water: 'Moderate',
      matureHeight: '60 cm–2 m', growthRate: 'Moderate', floweringSeason: 'Spring & Autumn',
      benefits: ['Beautiful fragrant blooms', 'Rose petals edible (gulkand, rose water)', 'Rose hip — rich in Vitamin C', 'Improves garden aesthetics'],
      careInstructions: ['6+ hours direct sun', 'Water at base — avoid wet foliage', 'Prune after each flowering cycle', 'Monthly rose fertiliser'],
      tags: ['flowering', 'fragrant', 'garden', 'classic', 'Pakistani'],
      isEdible: false,
    },

    // ── SEEDS & BULBS ─────────────────────────────────────────────────────────
    {
      id: 'plt-016', name: 'Vegetable Seed Pack', urduName: 'سبزی کے بیج',
      category: 'Seeds & Bulbs', price: 200, priceUnit: 'per pack', inStock: true, stockCount: 200,
      image: 'https://upload.wikimedia.org/wikipedia/commons/9/9b/Vegetable_Seed_Packets.jpg',
      imageAlt: 'Assorted vegetable seed packets on wooden table',
      description: 'Mixed vegetable seed pack. Contains: spinach, coriander, fenugreek (methi), radish and green onion seeds.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Moderate',
      matureHeight: '20–50 cm', growthRate: 'Fast',
      benefits: ['Grow 5 vegetables at home', 'Organic food', 'Cost-effective', 'Educate children about gardening'],
      careInstructions: ['Sow in prepared seed tray', 'Keep moist until germination (5–10 days)', 'Thin seedlings to 10 cm spacing', 'Transplant after 3–4 weeks'],
      tags: ['seeds', 'vegetables', 'beginner', 'kitchen-garden', 'affordable'],
      isEdible: true,
    },

    // ── GROWING SUPPLIES ──────────────────────────────────────────────────────
    {
      id: 'plt-017', name: 'Organic Compost', urduName: 'قدرتی کھاد',
      category: 'Growing Supplies', price: 350, priceUnit: 'per 5 kg', inStock: true, stockCount: 100,
      image: 'https://upload.wikimedia.org/wikipedia/commons/1/12/Close_up_view_of_compost.jpg',
      imageAlt: 'Dark rich organic compost in garden bed',
      description: 'Premium organic compost for enriching soil. Improves water retention and feeds plants naturally. No chemicals.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Low',
      benefits: ['Enriches soil with natural nutrients', 'Improves water retention', 'No synthetic chemicals', 'Improves soil structure'],
      careInstructions: ['Mix into soil at 20–30% ratio', 'Apply as top dressing monthly', 'Keep in cool dry place when stored', 'Suitable for all plants'],
      tags: ['soil', 'organic', 'fertiliser', 'gardening-supply'],
      isEdible: false,
    },
    {
      id: 'plt-018', name: 'Terracotta Pots Set (3)', urduName: 'مٹی کے گملے',
      category: 'Growing Supplies', price: 500, priceUnit: 'per set', inStock: true, stockCount: 60,
      image: 'https://upload.wikimedia.org/wikipedia/commons/d/d6/Stack_of_three_flowerpot.JPG',
      imageAlt: 'Set of terracotta clay pots of different sizes',
      description: 'Traditional terracotta clay pots in 3 sizes (10cm, 15cm, 20cm). Allow roots to breathe and prevent overwatering.',
      difficulty: 'Beginner', light: 'Full Sun', water: 'Low',
      benefits: ['Natural clay material', 'Breathable — prevents root rot', 'Traditional aesthetic', 'Three sizes for different plants'],
      careInstructions: ['Soak in water before first use', 'Place drainage saucer underneath', 'Clean annually with diluted vinegar', 'Store indoors in winter'],
      tags: ['pot', 'terracotta', 'gardening-supply', 'gift'],
      isEdible: false,
    },
  ];

  getAll(): Plant[] { return this.plants; }

  getByCategory(cat: PlantCategory): Plant[] {
    return this.plants.filter(p => p.category === cat);
  }

  search(query: string): Plant[] {
    const q = query.toLowerCase();
    return this.plants.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.urduName || '').includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some(t => t.includes(q)) ||
      (p.botanicalName || '').toLowerCase().includes(q)
    );
  }

  getEdible(): Plant[] { return this.plants.filter(p => p.isEdible); }

  getByDifficulty(diff: PlantDifficulty): Plant[] {
    return this.plants.filter(p => p.difficulty === diff);
  }

  getStats() {
    return {
      total:    this.plants.length,
      inStock:  this.plants.filter(p => p.inStock).length,
      edible:   this.plants.filter(p => p.isEdible).length,
      beginner: this.plants.filter(p => p.difficulty === 'Beginner').length,
    };
  }

  addToCart(plant: Plant, qty = 1): boolean {
    if (!plant.inStock || plant.stockCount < qty) return false;
    if (plant.productId === undefined) return false;

    const product = this.productService.getProductById(plant.productId);
    if (!product) return false;

    const result = this.cartService.addToCart(product, qty);
    return result === 'Added to cart' || result === 'Updated cart';
  }

  readonly categories: PlantCategory[] = [
    'Indoor Plants', 'Outdoor Plants', 'Edible Plants', 'Fruit Trees',
    'Herbs & Medicinal', 'Cacti & Succulents', 'Flowering Plants',
    'Seeds & Bulbs', 'Growing Supplies',
  ];

  readonly categoryIcons: Record<PlantCategory, string> = {
    'Indoor Plants':     '🪴',
    'Outdoor Plants':    '🌳',
    'Edible Plants':     '🥬',
    'Fruit Trees':       '🍋',
    'Herbs & Medicinal': '🌿',
    'Cacti & Succulents':'🌵',
    'Flowering Plants':  '🌸',
    'Seeds & Bulbs':     '🌱',
    'Growing Supplies':  '🧺',
  };
}
