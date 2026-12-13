export interface OvenMethod {
  label: 'Oven Method';
  equipment: string;
  preheat: string;
  temperature: string;
  duration: string;
  rackPosition: string;
  heat: string;
  doneness: string;
}

export interface PanMethod {
  label: 'Pan Method';
  equipment: string;
  flame: string;
  preheat: string;
  duration: string;
  lid: string;
  doneness: string;
}

export interface PotMethod {
  label: 'Pot Method';
  equipment: string;
  flame: string;
  duration: string;
  lid: string;
  liquid: string;
  doneness: string;
}

export interface AirFryerMethod {
  label: 'Air Fryer Method';
  equipment: string;
  preheat: string;
  temperature: string;
  duration: string;
  arrangement: string;
  turning: string;
  doneness: string;
}

export interface CookingMethods {
  oven?: OvenMethod;
  pan?: PanMethod;
  pot?: PotMethod;
  airFryer?: AirFryerMethod;
}

const contains = (value: string, words: string[]): boolean =>
  words.some((word) => value.includes(word));

export function inferCookingMethods(
  name: string,
  category: string,
  instructions: string[],
  options: {
    ovenTemp?: string;
    airFryerOption?: string;
    cookMinutes?: number;
  } = {}
): CookingMethods {
  const text = `${name} ${category} ${instructions.join(' ')}`.toLowerCase();
  const methods: CookingMethods = {};
  const minutes = options.cookMinutes ?? 20;

  const ovenRecipe = contains(text, [
    'cake', 'cupcake', 'muffin', 'cookie', 'biscuit', 'nankhatai',
    'bread', 'bun', 'pita', 'naan', 'rusk', 'cracker', 'pizza',
    'baklava', 'pastry', 'pie', 'tart', 'brownie',
  ]);

  if (ovenRecipe) {
    const temperatureMatch = `${options.ovenTemp ?? ''} ${instructions.join(' ')}`.match(/(\d{2,3})\s*°?c/i);
    const temperature = temperatureMatch ? `${temperatureMatch[1]}°C` : '';
    const durationMatch = `${options.ovenTemp ?? ''} ${instructions.join(' ')}`.match(/(?:for\s*)?(?:about\s*)?(\d{1,3}(?:[–-]\d{1,3})?)\s*(?:minutes?|mins?)/i);
    methods.oven = {
      label: 'Oven Method',
      equipment: 'Preheated home oven with a baking tray or the loaf/tin specified in the recipe',
      preheat: temperature ? `Preheat the oven to ${temperature}.` : 'Preheat before placing the prepared dish inside.',
      temperature: temperature || 'Use the temperature stated in the recipe.',
      duration: durationMatch ? `${durationMatch[1]} minutes` : `Allow approximately ${minutes} minutes and adjust to doneness.`,
      rackPosition: 'Middle rack',
      heat: 'Both upper and lower heat, unless the recipe specifies otherwise',
      doneness: 'Done when the centre is set or a clean skewer or toothpick emerges without wet batter.',
    };
  }

  const panRecipe = contains(text, [
    'pan', 'tawa', 'naan', 'roti', 'paratha', 'pancake', 'omelette',
    'omelet', 'fry', 'fried', 'kebab', 'patty', 'tadka', 'tempering',
  ]);
  if (panRecipe) {
    methods.pan = {
      label: 'Pan Method',
      equipment: 'Heavy non-stick or suitable flat frying pan',
      flame: 'Preheat on medium heat; reduce to low for cooking delicate foods',
      preheat: 'Heat the empty pan, then add oil or ghee only when the pan is ready.',
      duration: `Cook approximately ${minutes} minutes total, turning or flipping as needed.`,
      lid: 'Cover only if a softer or steamed interior is required; leave uncovered for crisp surfaces.',
      doneness: 'Done when both sides are evenly coloured and the centre is cooked through.',
    };
  }

  const potRecipe = contains(text, [
    'dal', 'daal', 'soup', 'stew', 'curry', 'rice', 'biryani', 'porridge',
    'kheer', 'pudding', 'halwa', 'boil', 'barley', 'talbina', 'lentil',
  ]);
  if (potRecipe) {
    methods.pot = {
      label: 'Pot Method',
      equipment: 'Deep, heavy-bottomed saucepan or cooking pot',
      flame: 'Medium heat to reach a boil, then low heat for simmering',
      duration: `Cook for approximately ${minutes} minutes, stirring to prevent sticking.`,
      lid: 'Use a lid while simmering and partially uncover if liquid needs reducing.',
      liquid: 'Keep sufficient water or milk in the pot to prevent burning and add small amounts as needed.',
      doneness: 'Done when the main ingredient is tender and the required texture is reached.',
    };
  }

  if (options.airFryerOption || contains(text, [
    'cookie', 'biscuit', 'nankhatai', 'muffin', 'cupcake', 'pita',
  ])) {
    const temperatureMatch = `${options.airFryerOption ?? ''}`.match(/(\d{2,3})\s*°?c/i);
    const durationMatch = `${options.airFryerOption ?? ''}`.match(/(\d{1,3}(?:\s*[–-]\s*\d{1,3})?)\s*(?:minutes?|mins?)/i);
    methods.airFryer = {
      label: 'Air Fryer Method',
      equipment: 'Air fryer with a clean basket',
      preheat: temperatureMatch ? `Preheat the air fryer to ${temperatureMatch[1]}°C.` : 'Preheat according to the appliance manufacturer guidance.',
      temperature: temperatureMatch ? `${temperatureMatch[1]}°C` : 'Use the existing recipe-specific setting.',
      duration: durationMatch ? `${durationMatch[1].replace(/\s/g, '')} minutes` : `Cook approximately ${Math.min(minutes, 20)} minutes, checking early.`,
      arrangement: 'Arrange in a single layer with space around each item.',
      turning: 'Turn or shake only where necessary for even colouring.',
      doneness: 'Done when evenly coloured and the centre is cooked through; air fryers vary, so check early.',
    };
  }

  return methods;
}
