import { Injectable, signal, computed } from '@angular/core';

export type DessertType = 'Traditional' | 'Dairy-Free' | 'Reduced-Sugar';

export interface DessertVariant {
  type: DessertType;
  milkSubstitute?: string;    // e.g. 'coconut milk', 'almond milk'
  sugarSubstitute?: string;   // e.g. 'dates paste', 'jaggery'
  ingredients: { item: string; quantity: string }[];
  instructions: string[];
  notes?: string;
}

export interface PakistaniDessert {
  id: number;
  name: string;
  urduName: string;
  category: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  variants: DessertVariant[];
  nutrition?: { calories?: string; carbs?: string; protein?: string; fat?: string };
  allergens: string[];
  tips?: string[];
}

@Injectable({ providedIn: 'root' })
export class PakistaniDessertsService {
  private readonly _filter = signal<DessertType | 'All'>('All');
  private readonly _search = signal('');

  readonly filter = this._filter.asReadonly();
  readonly search = this._search.asReadonly();

  readonly desserts: PakistaniDessert[] = [

    // ── 1. Healthy Kheer ────────────────────────────────────────────────────
    {
      id: 1,
      name: 'Healthy Kheer',
      urduName: 'صحت بخش کھیر',
      category: 'Rice Puddings',
      description: 'Traditional Pakistani rice pudding made healthier with less sugar and optional dairy-free version using coconut milk.',
      prepTimeMinutes: 10,
      cookTimeMinutes: 45,
      servings: 6,
      difficulty: 'Medium',
      allergens: ['Dairy (traditional)', 'Nuts (optional)'],
      tips: ['Rinse rice well before cooking.', 'Stir continuously on low heat to prevent burning.'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Full-fat milk', quantity: '1 litre' },
            { item: 'Basmati rice (rinsed)', quantity: '3 tablespoons' },
            { item: 'Sugar', quantity: '4 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
            { item: 'Rose water', quantity: '1 teaspoon' },
            { item: 'Pistachios and almonds (sliced)', quantity: '2 tablespoons' },
          ],
          instructions: [
            'Bring milk to a boil in a heavy-bottomed pot.',
            'Add rinsed rice. Reduce heat to low.',
            'Stir every 3–4 minutes; cook 35–40 minutes until rice is soft and milk thickens.',
            'Add sugar and cardamom; stir 5 more minutes.',
            'Remove from heat. Add rose water.',
            'Garnish with nuts. Serve warm or chilled.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Unsweetened coconut milk',
          ingredients: [
            { item: 'Unsweetened full-fat coconut milk', quantity: '400ml tin + 600ml water' },
            { item: 'Basmati rice', quantity: '3 tablespoons' },
            { item: 'Date paste or jaggery', quantity: '3 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
            { item: 'Desiccated coconut (toasted)', quantity: '1 tablespoon' },
          ],
          instructions: [
            'Mix coconut milk and water in a pot; bring to a gentle boil.',
            'Add rice; cook on low heat 35–40 minutes stirring often.',
            'Once thickened, add sweetener and cardamom.',
            'Garnish with toasted coconut. Serve warm or cold.',
          ],
          notes: 'This version is 100% dairy-free. It has a natural coconut flavour.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Date paste',
          ingredients: [
            { item: 'Full-fat milk', quantity: '1 litre' },
            { item: 'Basmati rice', quantity: '3 tablespoons' },
            { item: 'Date paste', quantity: '2–3 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
          ],
          instructions: [
            'Follow Traditional method but replace sugar with date paste.',
            'Stir in date paste at the end once heat is off to preserve natural sugars.',
          ],
          notes: 'Lower glycaemic index than white sugar.',
        },
      ],
    },

    // ── 2. Healthy Shahi Tukray ─────────────────────────────────────────────
    {
      id: 2,
      name: 'Healthy Shahi Tukray',
      urduName: 'صحت بخش شاہی ٹکڑے',
      category: 'Bread Desserts',
      description: 'Royal bread pudding — made with whole-wheat bread and reduced dairy or plant-based alternatives.',
      prepTimeMinutes: 20,
      cookTimeMinutes: 30,
      servings: 6,
      difficulty: 'Medium',
      allergens: ['Gluten (bread)', 'Dairy (traditional)', 'Nuts'],
      tips: ['Use day-old whole-wheat bread for best results.', 'Air-fry bread instead of deep-frying for a low-oil version.'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Whole-wheat bread slices', quantity: '6 thick slices' },
            { item: 'Full-fat milk', quantity: '500ml' },
            { item: 'Sugar', quantity: '3 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
            { item: 'Rose water', quantity: '1 teaspoon' },
            { item: 'Ghee or oil for pan-frying', quantity: '2 tablespoons' },
            { item: 'Pistachios and almonds (chopped)', quantity: '2 tablespoons' },
          ],
          instructions: [
            'Pan-fry or air-fry bread slices until golden on each side.',
            'Boil milk; add sugar and cardamom. Simmer 10 minutes until slightly reduced.',
            'Arrange bread in a serving dish.',
            'Pour warm milk mixture over bread; allow to soak for 15 minutes.',
            'Garnish with nuts. Drizzle rose water. Serve warm or chilled.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Unsweetened almond milk',
          ingredients: [
            { item: 'Whole-wheat bread slices', quantity: '6 slices' },
            { item: 'Unsweetened almond milk', quantity: '500ml' },
            { item: 'Date paste or coconut sugar', quantity: '3 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
            { item: 'Rose water', quantity: '1 teaspoon' },
          ],
          instructions: [
            'Air-fry bread slices at 180°C for 8 minutes until crispy.',
            'Warm almond milk; stir in date paste and cardamom.',
            'Soak bread in almond milk mixture for 15 minutes.',
            'Serve at room temperature or chilled.',
          ],
          notes: 'Completely dairy-free. Almond milk gives a subtle nutty taste.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Honey drizzle',
          ingredients: [
            { item: 'Whole-wheat bread slices', quantity: '6 slices' },
            { item: 'Full-fat milk', quantity: '500ml' },
            { item: 'Natural honey (added after cooking)', quantity: '2 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
          ],
          instructions: [
            'Follow Traditional method but omit added sugar.',
            'Drizzle honey at serving — never add honey to boiling liquid.',
          ],
        },
      ],
    },

    // ── 3. Healthy Sawaiyan (Vermicelli) ────────────────────────────────────
    {
      id: 3,
      name: 'Healthy Sawaiyan',
      urduName: 'صحت بخش سویاں',
      category: 'Vermicelli Desserts',
      description: 'Pakistani roasted vermicelli dessert — lighter, with less ghee and optional dairy-free version.',
      prepTimeMinutes: 5,
      cookTimeMinutes: 20,
      servings: 4,
      difficulty: 'Easy',
      allergens: ['Gluten', 'Dairy (traditional)', 'Nuts (optional)'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Fine vermicelli (sawaiyan)', quantity: '100g' },
            { item: 'Ghee', quantity: '1 teaspoon' },
            { item: 'Full-fat milk', quantity: '500ml' },
            { item: 'Sugar', quantity: '2–3 tablespoons' },
            { item: 'Cardamom pods', quantity: '3' },
            { item: 'Raisins and pistachios', quantity: '1 tablespoon each' },
          ],
          instructions: [
            'Dry-roast or lightly ghee-roast vermicelli until golden.',
            'Heat milk with cardamom pods until warm.',
            'Add roasted vermicelli to milk; cook 10 minutes stirring.',
            'Add sugar; cook 5 more minutes until desired consistency.',
            'Garnish with raisins and pistachios.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Unsweetened oat milk or coconut milk',
          ingredients: [
            { item: 'Fine vermicelli', quantity: '100g' },
            { item: 'Coconut oil', quantity: '1 teaspoon' },
            { item: 'Unsweetened oat milk', quantity: '500ml' },
            { item: 'Date paste', quantity: '2 tablespoons' },
            { item: 'Cardamom powder', quantity: '¼ teaspoon' },
          ],
          instructions: [
            'Roast vermicelli in coconut oil until golden.',
            'Add warm oat milk; cook 10 minutes.',
            'Stir in date paste and cardamom. Serve warm.',
          ],
          notes: 'Naturally dairy-free. Oat milk gives a mild creamy consistency.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Date paste or jaggery',
          ingredients: [
            { item: 'Vermicelli', quantity: '100g' },
            { item: 'Full-fat milk', quantity: '500ml' },
            { item: 'Jaggery powder', quantity: '2 tablespoons' },
            { item: 'Cardamom pods', quantity: '3' },
          ],
          instructions: [
            'Follow Traditional method replacing sugar with jaggery.',
            'Jaggery adds a caramel note; adjust to taste.',
          ],
        },
      ],
    },

    // ── 4. Date Pudding ─────────────────────────────────────────────────────
    {
      id: 4,
      name: 'Date Pudding',
      urduName: 'کھجور پڈنگ',
      category: 'Puddings',
      description: 'Rich, naturally sweet pudding made with dates as the primary sweetener — no added white sugar.',
      prepTimeMinutes: 15,
      cookTimeMinutes: 35,
      servings: 6,
      difficulty: 'Medium',
      allergens: ['Gluten', 'Dairy', 'Eggs'],
      tips: ['Medjool dates give the richest flavour.'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Pitted dates (Medjool or Ajwa)', quantity: '200g' },
            { item: 'Hot water', quantity: '200ml' },
            { item: 'Whole-wheat flour (atta)', quantity: '1 cup' },
            { item: 'Bicarbonate of soda', quantity: '1 teaspoon' },
            { item: 'Eggs', quantity: '2' },
            { item: 'Butter or ghee', quantity: '50g' },
            { item: 'Cardamom and vanilla', quantity: '¼ teaspoon each' },
          ],
          instructions: [
            'Preheat oven to 175°C.',
            'Pour hot water over dates; soak 10 minutes then mash.',
            'Beat butter with eggs; fold in flour, bicarb, spices.',
            'Stir in date mixture. Pour into greased baking dish.',
            'Bake 30–35 minutes. Test with skewer.',
            'Serve warm with a small drizzle of natural honey.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Coconut oil instead of butter',
          ingredients: [
            { item: 'Pitted dates', quantity: '200g' },
            { item: 'Hot water', quantity: '200ml' },
            { item: 'Whole-wheat flour', quantity: '1 cup' },
            { item: 'Bicarbonate of soda', quantity: '1 teaspoon' },
            { item: 'Flax egg (1 tbsp ground flax + 3 tbsp water)', quantity: '2 flax eggs' },
            { item: 'Coconut oil', quantity: '50g' },
          ],
          instructions: [
            'Prepare flax eggs and let stand 5 minutes.',
            'Follow Traditional method substituting butter → coconut oil and eggs → flax eggs.',
          ],
          notes: 'Vegan-friendly. Coconut oil adds a subtle flavour.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Dates only — no additional sweetener',
          ingredients: [
            { item: 'Pitted dates', quantity: '250g (extra for more sweetness)' },
            { item: 'Hot water', quantity: '200ml' },
            { item: 'Whole-wheat flour', quantity: '1 cup' },
            { item: 'Bicarbonate of soda', quantity: '1 teaspoon' },
            { item: 'Eggs', quantity: '2' },
            { item: 'Coconut oil', quantity: '40g' },
          ],
          instructions: [
            'Follow the Traditional method using 250g dates as the only sweetener.',
          ],
        },
      ],
    },

    // ── 5. Barley Pudding ───────────────────────────────────────────────────
    {
      id: 5,
      name: 'Barley Pudding',
      urduName: 'جَو کی کھیر',
      category: 'Puddings',
      description: 'Nutritious barley-based pudding — a modern take inspired by talbina tradition.',
      prepTimeMinutes: 5,
      cookTimeMinutes: 30,
      servings: 4,
      difficulty: 'Easy',
      allergens: ['Gluten (barley)', 'Dairy (traditional)'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Pearl barley', quantity: '½ cup' },
            { item: 'Full-fat milk', quantity: '600ml' },
            { item: 'Water', quantity: '200ml' },
            { item: 'Sugar or jaggery', quantity: '3 tablespoons' },
            { item: 'Cardamom powder', quantity: '¼ teaspoon' },
          ],
          instructions: [
            'Rinse barley; simmer in water 20 minutes until soft.',
            'Add milk; cook on medium-low 10 more minutes stirring.',
            'Add sweetener and cardamom. Serve warm or chilled.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Oat milk',
          ingredients: [
            { item: 'Pearl barley', quantity: '½ cup' },
            { item: 'Unsweetened oat milk', quantity: '600ml' },
            { item: 'Water', quantity: '200ml' },
            { item: 'Date paste', quantity: '2 tablespoons' },
            { item: 'Cardamom powder', quantity: '¼ teaspoon' },
          ],
          instructions: [
            'Follow Traditional method replacing milk → oat milk and sugar → date paste.',
          ],
          notes: 'All dairy-free. Oat milk complements barley naturally.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Natural honey',
          ingredients: [
            { item: 'Pearl barley', quantity: '½ cup' },
            { item: 'Full-fat milk', quantity: '600ml' },
            { item: 'Water', quantity: '200ml' },
            { item: 'Natural honey', quantity: '1–2 teaspoons (added off heat)' },
            { item: 'Cardamom powder', quantity: '¼ teaspoon' },
          ],
          instructions: [
            'Cook as Traditional method omitting sugar.',
            'Once removed from heat, drizzle honey to taste.',
          ],
        },
      ],
    },

    // ── 6. Atta Halwa ───────────────────────────────────────────────────────
    {
      id: 6,
      name: 'Atta Halwa',
      urduName: 'آٹے کا حلوہ',
      category: 'Halwa',
      description: 'Classic Pakistani roasted whole-wheat halwa — naturally wholesome, reduced in ghee and sugar.',
      prepTimeMinutes: 5,
      cookTimeMinutes: 20,
      servings: 6,
      difficulty: 'Easy',
      allergens: ['Gluten', 'Dairy (ghee)', 'Nuts (optional)'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Whole-wheat flour (atta)', quantity: '1 cup' },
            { item: 'Ghee or butter', quantity: '4 tablespoons' },
            { item: 'Sugar', quantity: '¾ cup' },
            { item: 'Water', quantity: '2 cups' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
            { item: 'Chopped almonds and raisins', quantity: '2 tablespoons' },
          ],
          instructions: [
            'Heat ghee in a heavy pan on medium heat.',
            'Add atta; roast stirring continuously for 10–12 minutes until deep golden brown and fragrant.',
            'Meanwhile, boil water and dissolve sugar in it.',
            'Carefully pour hot sugar syrup into roasted flour — it will bubble.',
            'Stir vigorously on medium heat until liquid is absorbed and halwa leaves sides.',
            'Add cardamom and nuts. Serve warm.',
          ],
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Jaggery',
          ingredients: [
            { item: 'Whole-wheat flour', quantity: '1 cup' },
            { item: 'Ghee', quantity: '3 tablespoons' },
            { item: 'Jaggery powder', quantity: '½ cup' },
            { item: 'Water', quantity: '2 cups' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
          ],
          instructions: [
            'Follow Traditional method replacing sugar → jaggery for a richer caramel flavour.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Coconut oil instead of ghee',
          ingredients: [
            { item: 'Whole-wheat flour', quantity: '1 cup' },
            { item: 'Coconut oil', quantity: '3 tablespoons' },
            { item: 'Date paste', quantity: '½ cup (dissolved in 2 cups water)' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
          ],
          instructions: [
            'Roast atta in coconut oil until golden.',
            'Pour warm date water slowly; stir until absorbed.',
            'Cook until halwa firms up. Serve warm.',
          ],
          notes: 'Naturally dairy-free using coconut oil.',
        },
      ],
    },

    // ── 7. Carrot Halwa (Gajar Halwa) ───────────────────────────────────────
    {
      id: 7,
      name: 'Healthy Carrot Halwa',
      urduName: 'صحت بخش گاجر کا حلوہ',
      category: 'Halwa',
      description: 'Traditional carrot halwa with reduced sugar and dairy-free option.',
      prepTimeMinutes: 15,
      cookTimeMinutes: 45,
      servings: 8,
      difficulty: 'Medium',
      allergens: ['Dairy (traditional)', 'Nuts (optional)'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Carrots, peeled and grated', quantity: '500g' },
            { item: 'Full-fat milk', quantity: '1 litre' },
            { item: 'Ghee', quantity: '2 tablespoons' },
            { item: 'Sugar', quantity: '4–5 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
            { item: 'Mixed nuts and raisins', quantity: '3 tablespoons' },
          ],
          instructions: [
            'Cook grated carrots in milk on medium heat stirring occasionally (~35 minutes) until milk is absorbed.',
            'Add ghee; sauté 5 minutes.',
            'Add sugar and cardamom; cook until dry halwa consistency forms.',
            'Garnish with nuts. Serve warm or cold.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Full-fat coconut milk',
          ingredients: [
            { item: 'Carrots, grated', quantity: '500g' },
            { item: 'Full-fat coconut milk', quantity: '400ml tin + 400ml water' },
            { item: 'Coconut oil', quantity: '2 tablespoons' },
            { item: 'Date paste', quantity: '3 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
          ],
          instructions: [
            'Cook carrots in coconut milk mixture until liquid is absorbed (~35 minutes).',
            'Add coconut oil; sauté 5 minutes.',
            'Stir in date paste and cardamom. Serve warm.',
          ],
          notes: 'Completely dairy-free. Coconut milk adds richness.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Date paste or jaggery',
          ingredients: [
            { item: 'Carrots, grated', quantity: '500g' },
            { item: 'Full-fat milk', quantity: '800ml' },
            { item: 'Ghee', quantity: '1 tablespoon' },
            { item: 'Date paste', quantity: '2 tablespoons' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
          ],
          instructions: [
            'Follow Traditional method but replace sugar with date paste added at the end off-heat.',
          ],
        },
      ],
    },

    // ── 8. Pumpkin Dessert (Meetha Kaddu) ───────────────────────────────────
    {
      id: 8,
      name: 'Sweet Pumpkin Dessert',
      urduName: 'میٹھا کدو',
      category: 'Halwa',
      description: 'Simple, wholesome pumpkin sweet using natural sweeteners.',
      prepTimeMinutes: 10,
      cookTimeMinutes: 25,
      servings: 4,
      difficulty: 'Easy',
      allergens: [],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Pumpkin, peeled and grated (کدو)', quantity: '400g' },
            { item: 'Ghee or oil', quantity: '2 tablespoons' },
            { item: 'Jaggery or brown sugar', quantity: '3 tablespoons' },
            { item: 'Cardamom powder', quantity: '¼ teaspoon' },
            { item: 'Desiccated coconut (optional)', quantity: '1 tablespoon' },
          ],
          instructions: [
            'Sauté grated pumpkin in ghee on medium heat for 5 minutes.',
            'Cover and cook on low heat 10–12 minutes until soft.',
            'Add jaggery and cardamom; cook uncovered 5 minutes until sweet and glossy.',
            'Garnish with coconut. Serve warm.',
          ],
        },
        {
          type: 'Dairy-Free',
          ingredients: [
            { item: 'Pumpkin, grated', quantity: '400g' },
            { item: 'Coconut oil', quantity: '2 tablespoons' },
            { item: 'Date paste', quantity: '2 tablespoons' },
            { item: 'Cardamom powder', quantity: '¼ teaspoon' },
          ],
          instructions: [
            'Follow Traditional method with coconut oil and date paste.',
          ],
          notes: 'Completely vegan and dairy-free.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Natural honey',
          ingredients: [
            { item: 'Pumpkin, grated', quantity: '400g' },
            { item: 'Ghee', quantity: '1 tablespoon' },
            { item: 'Natural honey', quantity: '1 tablespoon (added off heat)' },
            { item: 'Cardamom powder', quantity: '¼ teaspoon' },
          ],
          instructions: [
            'Cook pumpkin in ghee until soft. Remove from heat.',
            'Drizzle honey and add cardamom. Stir and serve.',
          ],
        },
      ],
    },

    // ── 9. Healthy Lab-e-Shireen ────────────────────────────────────────────
    {
      id: 9,
      name: 'Healthy Lab-e-Shireen',
      urduName: 'صحت بخش لبِ شیریں',
      category: 'Fruit & Custard Desserts',
      description: 'Festive Pakistani layered dessert of whole-wheat vermicelli, creamy custard, fresh seasonal fruits, and plant-based agar jelly.',
      prepTimeMinutes: 20,
      cookTimeMinutes: 20,
      servings: 6,
      difficulty: 'Medium',
      allergens: ['Dairy (traditional)', 'Gluten (vermicelli)', 'Tree nuts'],
      tips: ['Chill custard thoroughly before folding in fresh fruit so it stays silky.'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Full-fat milk', quantity: '1 litre' },
            { item: 'Cornflour (for custard base)', quantity: '3 tablespoons' },
            { item: 'Whole-wheat vermicelli (atta sawaiyan)', quantity: '½ cup' },
            { item: 'Raw sugar or jaggery', quantity: '4 tablespoons' },
            { item: 'Mixed diced fruit (apple, banana, pomegranate)', quantity: '1.5 cups' },
            { item: 'Homemade agar-agar fruit jelly cubes', quantity: '½ cup' },
            { item: 'Sliced almonds and pistachios', quantity: '2 tablespoons' },
          ],
          instructions: [
            'Whisk cornflour with ½ cup cold milk.',
            'Boil remaining milk with vermicelli for 5 minutes; add sugar.',
            'Pour cornflour slurry while whisking; simmer 4 minutes until smooth.',
            'Cool completely, fold in fresh fruit and jelly cubes, garnish with nuts and chill.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Unsweetened almond milk + coconut cream',
          ingredients: [
            { item: 'Unsweetened almond milk', quantity: '750 ml' },
            { item: 'Light coconut milk', quantity: '250 ml' },
            { item: 'Cornflour', quantity: '3.5 tablespoons' },
            { item: 'Whole-wheat vermicelli', quantity: '½ cup' },
            { item: 'Date syrup or coconut sugar', quantity: '3 tablespoons' },
            { item: 'Mixed fresh fruits & agar jelly cubes', quantity: '2 cups' },
          ],
          instructions: [
            'Simmer almond milk, coconut milk, and vermicelli for 5 minutes.',
            'Whisk in cornflour slurry and date syrup until thickened.',
            'Cool completely, fold in fruits and plant-based agar jelly cubes, and chill.',
          ],
          notes: '100% dairy-free using almond and coconut milk with plant-based agar jelly.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Ripe mashed banana + 1 tbsp honey',
          ingredients: [
            { item: 'Low-fat milk', quantity: '1 litre' },
            { item: 'Cornflour', quantity: '3 tablespoons' },
            { item: 'Whole-wheat vermicelli', quantity: '½ cup' },
            { item: 'Natural honey (added off heat)', quantity: '1.5 tablespoons' },
            { item: 'Sweet seasonal fruits & nuts', quantity: '2 cups' },
          ],
          instructions: [
            'Prepare custard with milk, vermicelli and cornflour without refined sugar.',
            'Cool slightly, stir in honey, chill and fold in naturally sweet fruits.',
          ],
        },
      ],
    },

    // ── 10. Healthy Custard Pudding ─────────────────────────────────────────
    {
      id: 10,
      name: 'Healthy Custard Pudding',
      urduName: 'صحت بخش کسٹرڈ پڈنگ',
      category: 'Fruit & Custard Desserts',
      description: 'Silky homemade vanilla custard pudding made with real vanilla extract and fresh fruit instead of artificial custard powders.',
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      servings: 4,
      difficulty: 'Easy',
      allergens: ['Dairy (traditional)'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Full-fat milk', quantity: '500 ml' },
            { item: 'Cornflour', quantity: '2.5 tablespoons' },
            { item: 'Pure vanilla extract', quantity: '1 teaspoon' },
            { item: 'Raw sugar or jaggery', quantity: '3 tablespoons' },
            { item: 'Pinch of turmeric (for natural golden colour)', quantity: '1 pinch' },
          ],
          instructions: [
            'Mix cornflour with 4 tablespoons cold milk.',
            'Heat remaining milk with sweetener and turmeric pinch.',
            'Whisk in slurry and cook 3–4 minutes until thick and glossy.',
            'Remove from heat, stir in vanilla extract, and chill in bowls.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Unsweetened coconut milk + almond milk',
          ingredients: [
            { item: 'Unsweetened almond milk', quantity: '350 ml' },
            { item: 'Full-fat coconut milk', quantity: '150 ml' },
            { item: 'Cornflour', quantity: '3 tablespoons' },
            { item: 'Date paste or maple/coconut sugar', quantity: '2.5 tablespoons' },
            { item: 'Pure vanilla extract', quantity: '1 teaspoon' },
          ],
          instructions: [
            'Whisk cornflour into ¼ cup cold almond milk.',
            'Heat remaining almond and coconut milk with sweetener.',
            'Whisk in slurry, simmer 4 minutes until creamy, add vanilla off heat, and chill.',
          ],
          notes: '100% dairy-free custard using almond and coconut milk.',
        },
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Date syrup',
          ingredients: [
            { item: 'Milk or almond milk', quantity: '500 ml' },
            { item: 'Cornflour', quantity: '2.5 tablespoons' },
            { item: 'Date syrup', quantity: '1.5 tablespoons' },
            { item: 'Vanilla extract & cardamom', quantity: '1 tsp + ¼ tsp' },
          ],
          instructions: [
            'Prepare custard base as above using reduced date syrup and top with sliced banana.',
          ],
        },
      ],
    },

    // ── 11. Dates and Nuts Dessert ──────────────────────────────────────────
    {
      id: 11,
      name: 'Dates and Nuts Dessert (Khajoor Barfi)',
      urduName: 'کھجور اور میوہ جات کی برفی',
      category: 'Date & Nut Sweets',
      description: 'No-sugar-added Pakistani dry-fruit sweet bar made with soft pitted dates, toasted almonds, pistachios, walnuts, and sesame seeds.',
      prepTimeMinutes: 15,
      cookTimeMinutes: 10,
      servings: 12,
      difficulty: 'Easy',
      allergens: ['Tree nuts', 'Sesame'],
      variants: [
        {
          type: 'Dairy-Free',
          ingredients: [
            { item: 'Soft pitted dates (chopped)', quantity: '300g' },
            { item: 'Almonds, walnuts, pistachios (chopped)', quantity: '1 cup' },
            { item: 'Roasted sesame seeds', quantity: '2 tablespoons' },
            { item: 'Coconut oil or ghee', quantity: '1 tablespoon' },
            { item: 'Cardamom powder', quantity: '½ teaspoon' },
          ],
          instructions: [
            'Toast chopped nuts and sesame seeds in a dry pan for 3 minutes.',
            'Warm coconut oil in pan; mash dates on low heat for 4 minutes until soft.',
            'Mix in nuts, cardamom and sesame; roll into a log or press into tray, chill and slice.',
          ],
          notes: 'Naturally sweet — zero refined sugar and dairy-free with coconut oil.',
        },
      ],
    },

    // ── 12. Healthy Fruit Dessert ───────────────────────────────────────────
    {
      id: 12,
      name: 'Healthy Fruit Chaat & Yogurt Cream Bowl',
      urduName: 'صحت بخش فروٹ ڈیزرٹ',
      category: 'Fruit & Custard Desserts',
      description: 'Fresh seasonal fruit medley folded with cardamom-scented yogurt or whipped coconut cream, chia seeds, and pomegranate jewels.',
      prepTimeMinutes: 12,
      cookTimeMinutes: 0,
      servings: 4,
      difficulty: 'Easy',
      allergens: ['Dairy (traditional)'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Diced apples, bananas, guava & pomegranate', quantity: '3 cups' },
            { item: 'Thick plain yogurt (dahi)', quantity: '1 cup' },
            { item: 'Natural honey', quantity: '1 tablespoon' },
            { item: 'Cardamom powder & chia seeds', quantity: '¼ tsp + 1 tsp' },
          ],
          instructions: [
            'Whisk yogurt with honey and cardamom.',
            'Toss chilled fruit gently with yogurt dressing and top with chia seeds.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Chilled coconut cream',
          ingredients: [
            { item: 'Seasonal diced fruits', quantity: '3 cups' },
            { item: 'Chilled whipped coconut cream', quantity: '1 cup' },
            { item: 'Date syrup', quantity: '1 tablespoon' },
            { item: 'Toasted almonds', quantity: '2 tablespoons' },
          ],
          instructions: [
            'Whisk chilled coconut cream with date syrup and fold into fresh diced fruits.',
          ],
          notes: '100% dairy-free using chilled coconut cream.',
        },
      ],
    },

    // ── 13. Rice Pudding (Spiced Brown Rice Phirni) ─────────────────────────
    {
      id: 13,
      name: 'Rice Pudding (Wholesome Phirni)',
      urduName: 'چاول کی فرنی',
      category: 'Rice Puddings',
      description: 'Velvety Pakistani ground-rice pudding (phirni) served in earthenware bowls with saffron and pistachios.',
      prepTimeMinutes: 15,
      cookTimeMinutes: 25,
      servings: 4,
      difficulty: 'Easy',
      allergens: ['Dairy (traditional)', 'Tree nuts'],
      variants: [
        {
          type: 'Traditional',
          ingredients: [
            { item: 'Coarsely ground soaked basmati rice', quantity: '4 tablespoons' },
            { item: 'Milk', quantity: '750 ml' },
            { item: 'Raw sugar or jaggery', quantity: '3 tablespoons' },
            { item: 'Cardamom & saffron strands', quantity: '½ tsp + 1 pinch' },
          ],
          instructions: [
            'Whisk ground rice into cold milk, bring to simmer, and stir 15–20 minutes until thick.',
            'Stir in sweetener, cardamom and saffron; pour into bowls and chill.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Unsweetened almond + coconut milk',
          ingredients: [
            { item: 'Coarsely ground soaked basmati rice', quantity: '4 tablespoons' },
            { item: 'Almond milk + coconut milk (50/50)', quantity: '750 ml' },
            { item: 'Date paste', quantity: '2.5 tablespoons' },
            { item: 'Cardamom & pistachios', quantity: '½ tsp + 2 tbsp' },
          ],
          instructions: [
            'Simmer ground rice in almond-coconut milk blend stirring continuously for 20 minutes.',
            'Sweeten with date paste, pour into bowls, garnish and chill.',
          ],
          notes: 'Dairy-free phirni using plant milks.',
        },
      ],
    },

    // ── 14. Homemade Healthy Jelly Alternatives ───────────────────────────────
    {
      id: 14,
      name: 'Homemade Healthy Jelly (Agar-Agar Fruit Jelly)',
      urduName: 'گھر کی بنی قدرتی جیلی',
      category: 'Fruit & Custard Desserts',
      description: 'Natural plant-based fruit jelly set with seaweed agar-agar and real pomegranate or mango juice — zero artificial dyes or animal gelatin.',
      prepTimeMinutes: 10,
      cookTimeMinutes: 8,
      servings: 6,
      difficulty: 'Easy',
      allergens: [],
      variants: [
        {
          type: 'Dairy-Free',
          ingredients: [
            { item: 'Fresh pomegranate or mango juice', quantity: '2 cups (500 ml)' },
            { item: 'Pure agar-agar powder', quantity: '2 teaspoons' },
            { item: 'Natural honey or date syrup', quantity: '1–2 tablespoons' },
            { item: 'Diced fresh fruit pieces', quantity: '½ cup' },
          ],
          instructions: [
            'Whisk agar-agar powder into cold fruit juice and let bloom 5 minutes.',
            'Bring to a gentle boil and simmer 2–3 minutes while stirring until fully dissolved.',
            'Stir in honey off heat, pour over fruit pieces in a dish, and chill 1 hour until firm.',
          ],
          notes: '100% Halal, vegan, dairy-free, and free from synthetic food dyes.',
        },
      ],
    },

    // ── 15. Traditional Pakistani Sweet Alternatives ──────────────────────────
    {
      id: 15,
      name: 'Traditional Pakistani Sweet Alternatives (Atta & Besan Laddu)',
      urduName: 'صحت بخش بیسن اور آٹے کے لڈو',
      category: 'Traditional Sweets',
      description: 'Roasted chickpea flour (besan) and whole-wheat laddu sweetened with raw jaggery (shakkar) instead of refined white sugar.',
      prepTimeMinutes: 15,
      cookTimeMinutes: 20,
      servings: 12,
      difficulty: 'Medium',
      allergens: ['Tree nuts (optional)', 'Gluten (if atta added)'],
      variants: [
        {
          type: 'Reduced-Sugar',
          sugarSubstitute: 'Raw jaggery (shakkar)',
          ingredients: [
            { item: 'Chickpea flour (besan)', quantity: '1.5 cups' },
            { item: 'Whole-wheat atta', quantity: '½ cup' },
            { item: 'Desi ghee (or coconut oil)', quantity: '⅓ cup' },
            { item: 'Grated jaggery (gur/shakkar)', quantity: '½ cup' },
            { item: 'Cardamom & crushed almonds', quantity: '½ tsp + 2 tbsp' },
          ],
          instructions: [
            'Slow-roast besan and atta in ghee on low heat for 15–18 minutes until nutty and golden.',
            'Cool slightly until warm (not hot), mix in grated jaggery, cardamom and almonds.',
            'Shape into firm round laddus while warm.',
          ],
        },
        {
          type: 'Dairy-Free',
          milkSubstitute: 'Cold-pressed coconut oil',
          ingredients: [
            { item: 'Chickpea flour (besan)', quantity: '2 cups' },
            { item: 'Coconut oil', quantity: '⅓ cup' },
            { item: 'Grated jaggery or date paste', quantity: '½ cup' },
            { item: 'Cardamom & melon seeds', quantity: '½ tsp + 2 tbsp' },
          ],
          instructions: [
            'Roast besan in coconut oil on low heat until aromatic, cool slightly, mix in jaggery and shape.',
          ],
          notes: 'Dairy-free festive mithai alternative.',
        },
      ],
    },

  ];

  readonly filtered = computed(() => {
    const f = this._filter();
    const q = this._search().toLowerCase().trim();
    return this.desserts.filter((d) => {
      const matchF = f === 'All' || d.variants.some((v) => v.type === f);
      const matchQ = !q || d.name.toLowerCase().includes(q) || d.urduName.includes(q) || d.category.toLowerCase().includes(q);
      return matchF && matchQ;
    });
  });

  setFilter(f: DessertType | 'All') { this._filter.set(f); }
  setSearch(q: string) { this._search.set(q); }
}
