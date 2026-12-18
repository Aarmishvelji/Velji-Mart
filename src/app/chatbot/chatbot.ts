import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { ProductService, StoreProduct } from '../services/product.service';
import { Recipe, RecipeService } from '../services/recipe.service';
import { SettingsService } from '../services/settings.service';
import { NUTRITION_CATEGORIES, NUTRITION_FOODS } from '../nutrition-page/nutrition-data';

export interface ChatAction {
  label: string;
  actionType: 'navigate' | 'add_recipe_to_cart' | 'add_product_to_cart';
  payload?: string | Recipe | StoreProduct;
}

export interface ChatMessage {
  id: number;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  actions?: ChatAction[];
}

@Component({
  selector: 'app-chatbot',
  imports: [CommonModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatbotComponent implements OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly productService = inject(ProductService);
  private readonly recipeService = inject(RecipeService);
  private readonly settingsService = inject(SettingsService);
  private readonly router = inject(Router);

  private readonly replyTimers = new Set<ReturnType<typeof setTimeout>>();

  private readonly initialBotMessage: ChatMessage = {
    id: 1,
    sender: 'bot',
    text: 'Assalam-o-Alaikum! Welcome to Sehat AI. Tell me which ingredients you have, and I will help you discover recipes using Velji Mart products.',
    time: 'now',
    actions: [
      { label: 'Browse Recipes', actionType: 'navigate', payload: '/global-cuisine' },
      { label: 'Explore Shop', actionType: 'navigate', payload: '/shop' },
    ],
  };

  isOpen = signal(false);
  isTyping = signal(false);
  messages = signal<ChatMessage[]>([this.initialBotMessage]);

  quickQuestions = [
    'I have red lentils, onion, tomato',
    'Budget meals under Rs. 150',
    'High-protein recipes',
    'What nutrients are in guava?',
    'Natural food sources of vitamin D',
    'Spices & Natural Masalay',
    'What is my order status?',
    'Is Cash on Delivery available?',
    'Our farm suppliers',
  ];

  ngOnDestroy(): void {
    this.cancelPendingReplies();
  }

  toggleChat(): void {
    this.isOpen.update((value) => !value);
  }

  clearChat(): void {
    this.cancelPendingReplies();
    this.isTyping.set(false);
    this.messages.set([
      {
        ...this.initialBotMessage,
        id: Date.now(),
        time: this.getNow(),
      },
    ]);
  }

  askQuickQuestion(question: string): void {
    this.sendMessage(question);
  }

  handleAction(action: ChatAction): void {
    if (action.actionType === 'navigate' && typeof action.payload === 'string') {
      this.router.navigateByUrl(action.payload);
      return;
    }

    if (action.actionType === 'add_recipe_to_cart' && action.payload) {
      if (!this.isRecipe(action.payload)) {
        this.addActionMessage('This recipe action is no longer available. Browse recipes to choose another.');
        return;
      }
      const recipe = action.payload;
      const res = this.recipeService.addRecipeIngredientsToCart(recipe.ingredients);
      const confMsg: ChatMessage = {
        id: Date.now(),
        sender: 'bot',
        text:
          res.addedCount > 0
            ? `✅ Added ${res.addedCount} store ingredients from "${recipe.title}" to your cart! Total items in cart: ${this.cartService.itemCount()}.`
            : res.unavailableCount > 0
              ? `⚠️ Store ingredients for "${recipe.title}" are currently unavailable.`
              : `No matching store ingredients were available to add for "${recipe.title}".`,
        time: this.getNow(),
        actions: [
          { label: 'View Cart & Checkout', actionType: 'navigate', payload: '/checkout' },
        ],
      };
      this.messages.set([...this.messages(), confMsg]);
      return;
    }

    if (action.actionType === 'add_product_to_cart' && action.payload) {
      if (!this.isStoreProduct(action.payload)) {
        this.addActionMessage('This product action is no longer available. Browse the shop to choose another item.');
        return;
      }
      const product = action.payload;
      const result = this.cartService.addToCart(product, 1);
      const confMsg: ChatMessage = {
        id: Date.now(),
        sender: 'bot',
        text: result === 'Added to cart' || result === 'Updated cart'
          ? `✅ ${product.name} ${result === 'Added to cart' ? 'added to' : 'updated in'} your cart!`
          : `⚠️ Could not add ${product.name}: ${result}.`,
        time: this.getNow(),
        actions: [
          { label: 'Go to Checkout', actionType: 'navigate', payload: '/checkout' },
        ],
      };
      this.messages.set([...this.messages(), confMsg]);
    }
  }

  sendMessage(text: string): void {
    const value = text.trim();
    if (!value) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now(),
      sender: 'user',
      text: value,
      time: this.getNow(),
    };

    const current = this.messages();
    this.messages.set([...current, userMessage]);
    this.isTyping.set(true);

    const replyTimer = setTimeout(() => {
      this.replyTimers.delete(replyTimer);
      const replyData = this.getReply(value);
      this.messages.set([
        ...this.messages(),
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: replyData.text,
          time: this.getNow(),
          actions: replyData.actions,
        },
      ]);
      this.isTyping.set(false);
    }, 400);
    this.replyTimers.add(replyTimer);
  }

  private cancelPendingReplies(): void {
    for (const timer of this.replyTimers) {
      clearTimeout(timer);
    }
    this.replyTimers.clear();
  }

  private getNow(): string {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private isRecipe(payload: string | Recipe | StoreProduct): payload is Recipe {
    return typeof payload === 'object' && 'ingredients' in payload && 'title' in payload;
  }

  private isStoreProduct(payload: string | Recipe | StoreProduct): payload is StoreProduct {
    return typeof payload === 'object' && 'name' in payload && typeof payload.id === 'number';
  }

  private addActionMessage(text: string): void {
    this.messages.set([
      ...this.messages(),
      { id: Date.now(), sender: 'bot', text, time: this.getNow() },
    ]);
  }

  private getNutritionFoodReply(lower: string): { text: string; actions?: ChatAction[] } | undefined {
    const food = [...NUTRITION_FOODS]
      .sort((left, right) => right.name.length - left.name.length)
      .find((item) => {
        const name = item.name.toLowerCase();
        return lower.includes(name) || item.recipeTerms.some(
          (term) => term.length > 4 && !['fruit', 'vegetable', 'dairy', 'sweet'].includes(term) && lower.includes(term.toLowerCase()),
        );
      });

    if (!food) {
      return undefined;
    }

    const product = food.productId ? this.productService.getProductById(food.productId) : undefined;
    const recipe = this.recipeService.searchRecipes(food.name)[0];
    const actions: ChatAction[] = [
      { label: 'Open Nutrition Guide', actionType: 'navigate', payload: '/nutrition' },
    ];
    if (product && product.stock > 0) {
      actions.unshift({ label: `Add ${product.name} to Cart`, actionType: 'add_product_to_cart', payload: product });
    } else {
      actions.push({ label: 'Browse Velji Mart Shop', actionType: 'navigate', payload: '/shop' });
    }
    if (recipe) {
      actions.push({ label: 'Browse Related Recipes', actionType: 'navigate', payload: '/global-cuisine' });
    }

    return {
      text: `${food.name} (approximate values per 100 g): ${food.calories} kcal, ${food.protein} g protein, ${food.carbohydrates} g carbohydrates, ${food.fat} g total fat and ${food.fibre} g fibre. Vitamins: ${food.vitamins.join(', ')}. ${food.benefits} Food sources: ${food.sources} Note: ${food.caution} Values vary by variety and preparation. This is general education, not medical advice.`,
      actions,
    };
  }

  private getNutritionCategoryReply(lower: string): { text: string; actions?: ChatAction[] } | undefined {
    const category = [...NUTRITION_CATEGORIES]
      .sort((left, right) => Math.max(...right.keywords.map((word) => word.length)) - Math.max(...left.keywords.map((word) => word.length)))
      .find((item) => item.keywords.some((keyword) => lower.includes(keyword)));

    if (!category) {
      return undefined;
    }

    const examples = NUTRITION_FOODS.filter((food) => food.categories.includes(category.id));
    const sourceList = examples.slice(0, 4).map((food) => food.name).join(', ');
    const product = examples.find((food) => food.productId && (this.productService.getProductById(food.productId)?.stock ?? 0) > 0);
    const storeProduct = product?.productId ? this.productService.getProductById(product.productId) : undefined;
    const vegetarianRecipes = category.id === 'vegetarian'
      ? this.recipeService.getAllRecipes().filter((recipe) => recipe.dietary?.includes('Vegetarian')).slice(0, 3)
      : [];
    const actions: ChatAction[] = [
      { label: 'Explore Nutrition Guide', actionType: 'navigate', payload: '/nutrition' },
      { label: 'Browse Recipes', actionType: 'navigate', payload: '/global-cuisine' },
    ];
    if (storeProduct) {
      actions.unshift({ label: `Shop ${storeProduct.name}`, actionType: 'add_product_to_cart', payload: storeProduct });
    }
    if (vegetarianRecipes[0]) {
      actions.unshift({
        label: `Add ${vegetarianRecipes[0].title} ingredients`,
        actionType: 'add_recipe_to_cart',
        payload: vegetarianRecipes[0],
      });
    }

    return {
      text: `${category.label}: ${category.description} Examples in the food guide include ${sourceList || 'a varied selection of natural foods'}. ${category.lowIntake} ${category.excess} For tailored advice, speak with a qualified health professional.`,
      actions,
    };
  }

  private getReply(question: string): { text: string; actions?: ChatAction[] } {
    const lower = question.toLowerCase();

    // 1. Order Status & Tracking
    if (lower.includes('order status') || lower.includes('track') || lower.includes('my order')) {
      const user = this.authService.getCurrentUser();
      if (!user) {
        return {
          text: 'Order status dekhne ke liye pehle apne account mein sign in karein.',
          actions: [{ label: 'Sign In', actionType: 'navigate', payload: '/login' }],
        };
      }
      const order = this.cartService.getOrderHistory().find((entry) => entry.customerId === user.email);
      return {
        text: order
          ? `Aapka latest order #${order.id} is currently ${order.status}. COD payment: ${order.paymentStatus}.`
          : 'Aapke account ke liye filhal koi active order record nahi mila.',
        actions: [{ label: 'View Customer Portal', actionType: 'navigate', payload: '/user' }],
      };
    }

    // 2. Multi-Ingredient Recipe Discovery (e.g., "I have masoor daal, onion, tomato" or "recipes with potato, spinach")
    if (
      lower.includes('i have') ||
      lower.includes('recipe with') ||
      lower.includes('recipes with') ||
      lower.includes('ingredients:') ||
      (lower.includes(',') && (lower.includes('daal') || lower.includes('onion') || lower.includes('tomato') || lower.includes('atta') || lower.includes('paneer') || lower.includes('spinach') || lower.includes('methi') || lower.includes('potato') || lower.includes('besan') || lower.includes('rice')))
    ) {
      // Clean and extract ingredient terms
      const cleaned = lower
        .replace(/i have/g, '')
        .replace(/recipes? with/g, '')
        .replace(/ingredients?:/g, '')
        .replace(/and/g, ',')
        .replace(/&/g, ',');

      const userIngs = cleaned
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 2);

      const matches = this.recipeService.getRecipesByIngredients(userIngs);
      if (matches.length > 0) {
        const top = matches[0];
        const missingNames = top.missingIngredients.map((m) => m.name).join(', ');
        const replyText =
          `Found a great match: "${top.recipe.title}" (${top.recipe.category})!\n` +
          `• You have: ${top.matchedIngredients.join(', ')}\n` +
          (top.missingIngredients.length > 0
            ? `• Velji Mart store items you need: ${missingNames}.\n`
            : `• You have all key ingredients!\n`) +
          `• Est. Cost: ~Rs. ${top.recipe.estimatedCostPkr ?? 120} | Time: ${top.recipe.prepTimeMinutes + top.recipe.cookTimeMinutes} mins.`;

        const actions: ChatAction[] = [
          {
            label: `🛒 Add "${top.recipe.title}" to Cart`,
            actionType: 'add_recipe_to_cart',
            payload: top.recipe,
          },
          {
            label: 'Open Cuisines',
            actionType: 'navigate',
            payload: '/global-cuisine',
          },
        ];

        return { text: replyText, actions };
      }
    }

    // 3. Budget-based queries (e.g., "under 100", "under 150", "under 200", "under 300", "budget meal")
    if (lower.includes('under') || lower.includes('budget meal') || lower.includes('cheap meal') || lower.includes('affordable')) {
      let cap = 150;
      const numMatch = lower.match(/\b(\d{2,3})\b/);
      if (numMatch) {
        cap = parseInt(numMatch[1], 10);
      } else if (lower.includes('100')) {
        cap = 100;
      } else if (lower.includes('200')) {
        cap = 200;
      } else if (lower.includes('300')) {
        cap = 300;
      }

      const budgetRecipes = this.recipeService.getRecipesByBudget(cap, 4);
      if (budgetRecipes.length > 0) {
        const listText = budgetRecipes
          .slice(0, 3)
          .map((r) => `• ${r.title} (~Rs. ${r.estimatedCostPkr ?? 100} for 4 servings)`)
          .join('\n');

        const topRecipe = budgetRecipes[0];
        return {
          text: `Found healthy meals for 4 people under Rs. ${cap}:\n${listText}\n\nAll recipes use 100% natural ingredients from our store.`,
          actions: [
            {
              label: `Add "${topRecipe.title}" to Cart`,
              actionType: 'add_recipe_to_cart',
              payload: topRecipe,
            },
            {
              label: 'Browse All Recipes & Cuisines',
              actionType: 'navigate',
              payload: '/global-cuisine',
            },
          ],
        };
      }
    }

    // 4. High-protein or Nutrition queries
    if (lower.includes('protein') || lower.includes('muscle') || lower.includes('diet') || lower.includes('weight')) {
      const all = this.recipeService.getAllRecipes();
      const highProt = all.filter((r) => r.dietary?.includes('High-Protein') || (r.nutrition && r.nutrition.proteinGrams >= 10));
      if (highProt.length > 0) {
        const top = highProt[0];
        const list = highProt.slice(0, 3).map((r) => `• ${r.title} (${r.nutrition?.proteinGrams}g protein per serving)`).join('\n');
        return {
          text: `Here are top natural high-protein recipes:\n${list}\n\nRich in plant-based lentils, pulses, and organic dairy!`,
          actions: [
            { label: `Add "${top.title}" to Cart`, actionType: 'add_recipe_to_cart', payload: top },
            { label: 'View Recipes', actionType: 'navigate', payload: '/global-cuisine' },
          ],
        };
      }
    }

    const foodReply = this.getNutritionFoodReply(lower);
    if (foodReply) {
      return foodReply;
    }

    const categoryReply = this.getNutritionCategoryReply(lower);
    if (categoryReply) {
      return categoryReply;
    }

    // 5. Cash on Delivery (COD)
    if (lower.includes('cash on delivery') || lower.includes('cod') || lower.includes('payment')) {
      return {
        text: 'Velji Mart checkout par Cash on Delivery (COD) available hai pure Karachi mein. Order ghar pohanchne par cash rider ko ada karein.',
        actions: [{ label: 'Go to Checkout', actionType: 'navigate', payload: '/checkout' }],
      };
    }

    // 6. How to place an order
    if (lower.includes('place an order') || lower.includes('checkout') || lower.includes('how do i order')) {
      return {
        text: 'Shop (/shop) se items cart mein add karein, checkout par delivery details darj karein, phir "Confirm & Place COD Order" select karein.',
        actions: [{ label: 'Visit Store Catalog', actionType: 'navigate', payload: '/shop' }],
      };
    }

    // 7. Contact & Support
    if (lower.includes('contact') || lower.includes('support')) {
      return {
        text: 'Velji Mart Support ke liye support@veljimart.com par email karein ya helpline +92 300 1234567 par rabta karein.',
        actions: [{ label: 'Contact Us', actionType: 'navigate', payload: '/contact' }],
      };
    }

    // 8. Farm Suppliers & Direct Sourcing
    if (lower.includes('supplier') || lower.includes('farm') || lower.includes('farmer') || lower.includes('vendor')) {
      return {
        text: 'Velji Mart verified regional farm co-operatives se direct procurement karta hai (Malir Valley Farm Co-op, Kunri Chilli & Spice Co-op, Punjab Heritage Grain Mills). Registered vendors apne orders aur payments Supplier Portal par manage kar sakte hain.',
        actions: [
          { label: 'View Interactive Supplier Map', actionType: 'navigate', payload: '/supplier-map' },
          { label: 'Supplier Portal', actionType: 'navigate', payload: '/supplier-login' },
        ],
      };
    }

    // 9. Gond Katira vs Edible Gond
    if (lower.includes('gond katira') || lower.includes('tragacanth')) {
      return {
        text: 'Gond Katira (Tragacanth Gum) thandi taseer rakhti hai. Isay raat bhar thanday pani mein bhigoyen, yeh phool kar jelly ban jati hai jo garmiyon ke sharbat, doodh aur falooda mein cooling drinks ke liye behtareen hai. Isay oil ya ghee mein fry nahi kiya jata!',
      };
    }
    if (lower.includes('edible gond') || lower.includes('dink') || lower.includes('gond')) {
      return {
        text: 'Edible Gond (Dink/Babul Gond) garam taseer rakhti hai. Isay desi ghee mein halki aanch par fry kiya jata hai jisse yeh popcorn ki tarah phoolti hai aur sardiyon ki panjiri ya gond laddoo mein taqat ke liye dali jati hai. Yeh Gond Katira se bilkul mukhtalif hai!',
      };
    }

    // 10. Cheese and other dairy products
    if (
      lower.includes('dairy') ||
      lower.includes('milk') ||
      lower.includes('cheese') ||
      lower.includes('ghee') ||
      lower.includes('paneer') ||
      lower.includes('butter') ||
      lower.includes('makhan') ||
      lower.includes('dahi') ||
      lower.includes('khoya') ||
      lower.includes('margarine') ||
      lower.includes('chaas') ||
      lower.includes('cream')
    ) {
      return {
        text: 'Velji Mart ke dedicated Dairy & Cheese Hub mein Fresh Milk, Plant Milk, Desi Makhan (دیسی مکھن), Desi Ghee, Yogurt aur Mozzarella/Cheddar/Paneer jaise cheese options complete lactose aur allergen info ke saath maujood hain!',
        actions: [{ label: 'Open Dairy Hub', actionType: 'navigate', payload: '/dairy-hub' }],
      };
    }

    // 11. Machli Masala & Desi Daal Masala
    if (lower.includes('machli') || lower.includes('fish masala') || lower.includes('fish curry')) {
      return {
        text: 'Velji Mart par Machli Masala (Fish Fry & Curry Blend) available hai (100g Pack Rs. 240, SKU: VM-0185). Roasted ajwain, anardana, kutti lal mirch, aur dry garlic ka behtareen natural blend jo crispy Lahori fish fry aur machli ke salan ko zabardast zaiqa deta hai!',
        actions: [{ label: 'Browse Spices', actionType: 'navigate', payload: '/shop' }],
      };
    }

    if (
      lower.includes('fish') ||
      lower.includes('seafood') ||
      lower.includes('rohu') ||
      lower.includes('pomfret') ||
      lower.includes('surmai') ||
      lower.includes('hilsa') ||
      lower.includes('catla') ||
      lower.includes('mahseer') ||
      lower.includes('tilapia') ||
      lower.includes('salmon')
    ) {
      return {
        text: 'Velji Mart ke Fish & Seafood section mein 18 fresh edible freshwater aur saltwater species maujood hain — jaise Rohu, Catla, Mori, Mahseer, Tilapia, Pomfret, Surmai, Kingfish, Tuna, Salmon, Hilsa, Red Snapper, Grouper aur Barramundi — complete weight variants, bone info aur cold-chain storage guidelines ke saath.',
        actions: [{ label: 'Browse Fish & Seafood', actionType: 'navigate', payload: '/shop' }],
      };
    }
    if (lower.includes('dal masala') || lower.includes('daal masala') || lower.includes('tadka')) {
      return {
        text: 'Velji Mart par Desi Daal Masala (Tadka & Baghar Blend) available hai (100g Pack Rs. 190, SKU: VM-0186). Roasted zeera, kasuri methi, dry garlic flakes, aur gol lal mirch ka traditional blend jo Moong, Masoor, Chana aur Maash daal ko dhaba-style zaiqa aur khushboo deta hai!',
        actions: [{ label: 'Browse Spices', actionType: 'navigate', payload: '/shop' }],
      };
    }

    // 12. 40 Spices
    if (
      lower.includes('spice') ||
      lower.includes('masala') ||
      lower.includes('zeera') ||
      lower.includes('haldi') ||
      lower.includes('mirch') ||
      lower.includes('elaichi') ||
      lower.includes('dhania') ||
      lower.includes('laung') ||
      lower.includes('biryani masala')
    ) {
      return {
        text: 'Velji Mart par 40 Pure Whole & Ground Spices (Spices & Natural Masalay) available hain! Sabut Zeera, Sabut Kali Mirch, Choti & Bari Elaichi, Laung, Darchini, Tez Patta, Haldi, Lal Mirch, Garam Masala, Degi Biryani Masala, Machli Masala, aur Desi Daal Masala—tamam stone-ground aur pure hain, strictly under Rs. 500!',
        actions: [{ label: 'View Spices in Shop', actionType: 'navigate', payload: '/shop' }],
      };
    }

    // 13. PDF Invoices
    if (lower.includes('invoice') || lower.includes('bill') || lower.includes('receipt') || lower.includes('pdf')) {
      return {
        text: 'Order place hone ke baad aap foran Download Invoice PDF button daba kar A4-ready official invoice download kar sakte hain. Customer Dashboard (/user) par bhi har past order ka PDF invoice download kiya ja sakta hai.',
        actions: [{ label: 'Customer Dashboard', actionType: 'navigate', payload: '/user' }],
      };
    }

    // 14. Themes
    if (lower.includes('theme') || lower.includes('color') || lower.includes('green') || lower.includes('blue') || lower.includes('red')) {
      return {
        text: 'Velji Mart par 5 themes available hain: Full Green, Full Blue, Full Red, Full White with Green Text, aur Green + White + Red. Aap Settings page se foran switch kar sakte hain; aapki choice refresh ke baad bhi save rehti hai.',
        actions: [{ label: 'Open Settings', actionType: 'navigate', payload: '/settings' }],
      };
    }

    // 15. Delivery Partner Portal
    if (lower.includes('rider') || lower.includes('delivery partner') || lower.includes('delivery portal')) {
      return {
        text: 'Delivery Partners ke liye dedicated Delivery Portal (/delivery) mojood hai jahan riders assigned runs dekh sakte hain, status update kar sakte hain aur COD collection confirm kar sakte hain. Demo credentials: DELIVERY / delivery123.',
        actions: [{ label: 'Delivery Portal', actionType: 'navigate', payload: '/delivery-login' }],
      };
    }

    // 16. Search Catalog Products
    const matches = this.productService.searchProducts({ search: lower }).filter((product) => product.stock > 0);
    const totalCount = this.productService.allProducts().length;
    if (matches.length > 0) {
      const topProd = matches[0];
      const itemsList = matches
        .slice(0, 4)
        .map((p) => `${p.name} (${this.settingsService.formatPrice(p.price)} / ${p.unit})`)
        .join(', ');
      return {
        text: `Available products matching "${question}":\n${itemsList}.\nBrowse the shop for all ${totalCount} items!`,
        actions: [
          {
            label: `Add ${topProd.name} to Cart`,
            actionType: 'add_product_to_cart',
            payload: topProd,
          },
          {
            label: 'View All Products',
            actionType: 'navigate',
            payload: '/shop',
          },
        ],
      };
    }

    // Default Fallback
    return {
      text: `Main Velji Mart ke ${totalCount} natural products, traditional healthy recipes, local farm suppliers, orders aur Cash on Delivery mein madad kar sakta hoon! Aap mujhse recipes, ingredients ya budget meals ke bare mein pooch sakte hain.`,
      actions: [
        { label: 'View Recipes', actionType: 'navigate', payload: '/global-cuisine' },
        { label: 'Browse Products', actionType: 'navigate', payload: '/shop' },
      ],
    };
  }
}
