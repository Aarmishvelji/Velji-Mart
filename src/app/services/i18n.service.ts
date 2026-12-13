import { Injectable, signal, computed, effect } from '@angular/core';

export type LangCode =
  | 'en' | 'ur' | 'ar' | 'tr' | 'zh' | 'ja'
  | 'fr' | 'de' | 'es' | 'it' | 'pt' | 'hi'
  | 'bn' | 'ms' | 'id';

export interface LangMeta {
  code: LangCode;
  name: string;      // native name
  nameEn: string;    // English name
  flag: string;      // emoji flag
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LangMeta[] = [
  { code: 'en', name: 'English',    nameEn: 'English',    flag: '🇬🇧', dir: 'ltr' },
  { code: 'ur', name: 'اردو',       nameEn: 'Urdu',       flag: '🇵🇰', dir: 'rtl' },
  { code: 'ar', name: 'العربية',    nameEn: 'Arabic',     flag: '🇸🇦', dir: 'rtl' },
  { code: 'tr', name: 'Türkçe',     nameEn: 'Turkish',    flag: '🇹🇷', dir: 'ltr' },
  { code: 'zh', name: '中文',       nameEn: 'Chinese',    flag: '🇨🇳', dir: 'ltr' },
  { code: 'ja', name: '日本語',     nameEn: 'Japanese',   flag: '🇯🇵', dir: 'ltr' },
  { code: 'fr', name: 'Français',   nameEn: 'French',     flag: '🇫🇷', dir: 'ltr' },
  { code: 'de', name: 'Deutsch',    nameEn: 'German',     flag: '🇩🇪', dir: 'ltr' },
  { code: 'es', name: 'Español',    nameEn: 'Spanish',    flag: '🇪🇸', dir: 'ltr' },
  { code: 'it', name: 'Italiano',   nameEn: 'Italian',    flag: '🇮🇹', dir: 'ltr' },
  { code: 'pt', name: 'Português',  nameEn: 'Portuguese', flag: '🇵🇹', dir: 'ltr' },
  { code: 'hi', name: 'हिंदी',      nameEn: 'Hindi',      flag: '🇮🇳', dir: 'ltr' },
  { code: 'bn', name: 'বাংলা',      nameEn: 'Bengali',    flag: '🇧🇩', dir: 'ltr' },
  { code: 'ms', name: 'Melayu',     nameEn: 'Malay',      flag: '🇲🇾', dir: 'ltr' },
  { code: 'id', name: 'Indonesia',  nameEn: 'Indonesian', flag: '🇮🇩', dir: 'ltr' },
];

// ─── Translation keys dictionary ───────────────────────────────────────────
type TranslationDict = Record<string, Partial<Record<LangCode, string>>>;

const TRANSLATIONS: TranslationDict = {
  // NAV
  'nav.home':          { en: 'Home', ur: 'ہوم', ar: 'الرئيسية', tr: 'Ana Sayfa', zh: '首页', ja: 'ホーム', fr: 'Accueil', de: 'Start', es: 'Inicio', it: 'Home', pt: 'Início', hi: 'होम', bn: 'হোম', ms: 'Laman Utama', id: 'Beranda' },
  'nav.shop':          { en: 'Shop', ur: 'دکان', ar: 'المتجر', tr: 'Mağaza', zh: '商店', ja: 'ショップ', fr: 'Boutique', de: 'Shop', es: 'Tienda', it: 'Negozio', pt: 'Loja', hi: 'दुकान', bn: 'দোকান', ms: 'Kedai', id: 'Toko' },
  'nav.deals':         { en: 'Deals', ur: 'آفرز', ar: 'العروض', tr: 'Fırsatlar', zh: '优惠', ja: 'セール', fr: 'Offres', de: 'Angebote', es: 'Ofertas', it: 'Offerte', pt: 'Ofertas', hi: 'ऑफर', bn: 'অফার', ms: 'Tawaran', id: 'Penawaran' },
  'nav.cuisine':       { en: 'Cuisines', ur: 'پکوان', ar: 'المأكولات', tr: 'Mutfak', zh: '美食', ja: '料理', fr: 'Cuisines', de: 'Küche', es: 'Cocinas', it: 'Cucine', pt: 'Culinárias', hi: 'व्यंजन', bn: 'খাবার', ms: 'Masakan', id: 'Masakan' },
  'nav.sunnah':        { en: '🕌 Sunnah', ur: '🕌 سنت', ar: '🕌 سنة', tr: '🕌 Sünnet', zh: '🕌 圣行', ja: '🕌 スンナ', fr: '🕌 Sunna', de: '🕌 Sunna', es: '🕌 Sunna', it: '🕌 Sunna', pt: '🕌 Sunna', hi: '🕌 सुन्नत', bn: '🕌 সুন্নাহ', ms: '🕌 Sunnah', id: '🕌 Sunnah' },
  'nav.desserts':      { en: '🍮 Desserts', ur: '🍮 مٹھائیاں', ar: '🍮 الحلويات', tr: '🍮 Tatlılar', zh: '🍮 甜点', ja: '🍮 デザート', fr: '🍮 Desserts', de: '🍮 Nachspeisen', es: '🍮 Postres', it: '🍮 Dolci', pt: '🍮 Sobremesas', hi: '🍮 मिठाई', bn: '🍮 মিষ্টি', ms: '🍮 Pencuci Mulut', id: '🍮 Dessert' },
  'nav.bakery':        { en: '🍞 Bakery', ur: '🍞 بیکری', ar: '🍞 المخبز', tr: '🍞 Fırın', zh: '🍞 烘焙', ja: '🍞 ベーカリー', fr: '🍞 Boulangerie', de: '🍞 Bäckerei', es: '🍞 Panadería', it: '🍞 Forno', pt: '🍞 Padaria', hi: '🍞 बेकरी', bn: '🍞 বেকারি', ms: '🍞 Kedai Roti', id: '🍞 Toko Roti' },
  'nav.cart':          { en: 'Cart', ur: 'ٹوکری', ar: 'السلة', tr: 'Sepet', zh: '购物车', ja: 'カート', fr: 'Panier', de: 'Warenkorb', es: 'Carrito', it: 'Carrello', pt: 'Carrinho', hi: 'कार्ट', bn: 'কার্ট', ms: 'Troli', id: 'Keranjang' },
  'nav.contact':       { en: 'Contact', ur: 'رابطہ', ar: 'اتصل بنا', tr: 'İletişim', zh: '联系', ja: 'お問い合わせ', fr: 'Contact', de: 'Kontakt', es: 'Contacto', it: 'Contatto', pt: 'Contato', hi: 'संपर्क', bn: 'যোগাযোগ', ms: 'Hubungi', id: 'Kontak' },
  'nav.nutrition':     { en: 'Nutrition', ur: 'غذائیت', ar: 'التغذية', tr: 'Beslenme', zh: '营养', ja: '栄養', fr: 'Nutrition', de: 'Ernährung', es: 'Nutrición', it: 'Nutrizione', pt: 'Nutrição', hi: 'पोषण', bn: 'পুষ্টি', ms: 'Pemakanan', id: 'Nutrisi' },
  'nav.logout':        { en: 'Sign Out', ur: 'لاگ آؤٹ', ar: 'تسجيل الخروج', tr: 'Çıkış', zh: '退出', ja: 'ログアウト', fr: 'Déconnexion', de: 'Abmelden', es: 'Cerrar Sesión', it: 'Esci', pt: 'Sair', hi: 'साइन आउट', bn: 'সাইন আউট', ms: 'Log Keluar', id: 'Keluar' },
  'nav.dairy':         { en: '🥛 Dairy', ur: '🥛 ڈیری ہب', ar: '🥛 الألبان', tr: '🥛 Süt Ürünleri', zh: '🥛 乳制品中心', ja: '🥛 デイリーハブ', fr: '🥛 Produits Laitiers', de: '🥛 Milchprodukte', es: '🥛 Lácteos', it: '🥛 Latticini', pt: '🥛 Laticínios', hi: '🥛 डेयरी हब', bn: '🥛 ডেইরি হাব', ms: '🥛 Hab Tenusu', id: '🥛 Hub Susu' },
  'nav.plants':        { en: '🌿 Plants', ur: '🌿 پودے', ar: '🌿 النباتات', tr: '🌿 Bitkiler', zh: '🌿 植物', ja: '🌿 植物', fr: '🌿 Plantes', de: '🌿 Pflanzen', es: '🌿 Plantas', it: '🌿 Piante', pt: '🌿 Plantas', hi: '🌿 पौधे', bn: '🌿 গাছপালা', ms: '🌿 Tumbuhan', id: '🌿 Tanaman' },
  'nav.prices':        { en: 'Official Prices', ur: 'سرکاری قیمتیں', ar: 'الأسعار الرسمية', tr: 'Resmi Fiyatlar', zh: '官方价格', ja: '公式価格', fr: 'Prix officiels', de: 'Offizielle Preise', es: 'Precios oficiales', it: 'Prezzi ufficiali', pt: 'Preços oficiais', hi: 'सरकारी मूल्य', bn: 'সরকারি মূল্য', ms: 'Harga Rasmi', id: 'Harga Resmi' },
  'nav.signIn':        { en: 'Sign In', ur: 'سائن ان', ar: 'تسجيل الدخول', tr: 'Giriş Yap', zh: '登录', ja: 'サインイン', fr: 'Connexion', de: 'Anmelden', es: 'Iniciar sesión', it: 'Accedi', pt: 'Entrar', hi: 'साइन इन', bn: 'সাইন ইন', ms: 'Log Masuk', id: 'Masuk' },
  // SHOP
  'shop.title':        { en: 'Shop', ur: 'مصنوعات', ar: 'المتجر', tr: 'Ürünler', zh: '商品', ja: '商品', fr: 'Produits', de: 'Produkte', es: 'Productos', it: 'Prodotti', pt: 'Produtos', hi: 'उत्पाद', bn: 'পণ্য', ms: 'Produk', id: 'Produk' },
  'shop.addToCart':    { en: 'Add to Cart', ur: 'ٹوکری میں ڈالیں', ar: 'أضف للسلة', tr: 'Sepete Ekle', zh: '加入购物车', ja: 'カートに追加', fr: 'Ajouter au panier', de: 'In den Warenkorb', es: 'Añadir al carrito', it: 'Aggiungi al carrello', pt: 'Adicionar ao carrinho', hi: 'कार्ट में जोड़ें', bn: 'কার্টে যোগ করুন', ms: 'Tambah ke Troli', id: 'Tambah ke Keranjang' },
  'shop.inStock':      { en: 'In Stock', ur: 'دستیاب', ar: 'متوفر', tr: 'Stokta Var', zh: '有货', ja: '在庫あり', fr: 'En stock', de: 'Auf Lager', es: 'En stock', it: 'Disponibile', pt: 'Em estoque', hi: 'स्टॉक में', bn: 'স্টকে আছে', ms: 'Ada Stok', id: 'Tersedia' },
  'shop.outOfStock':   { en: 'Out of Stock', ur: 'غیر دستیاب', ar: 'غير متوفر', tr: 'Stokta Yok', zh: '缺货', ja: '在庫切れ', fr: 'Rupture de stock', de: 'Nicht verfügbar', es: 'Agotado', it: 'Esaurito', pt: 'Sem estoque', hi: 'स्टॉक खत्म', bn: 'স্টক নেই', ms: 'Tiada Stok', id: 'Habis' },
  'shop.search':       { en: 'Search products...', ur: 'مصنوعات تلاش کریں...', ar: 'ابحث عن منتجات...', tr: 'Ürün ara...', zh: '搜索产品...', ja: '商品を検索...', fr: 'Rechercher...', de: 'Suchen...', es: 'Buscar...', it: 'Cerca...', pt: 'Pesquisar...', hi: 'खोजें...', bn: 'খুঁজুন...', ms: 'Cari produk...', id: 'Cari produk...' },
  'shop.price':        { en: 'Price', ur: 'قیمت', ar: 'السعر', tr: 'Fiyat', zh: '价格', ja: '価格', fr: 'Prix', de: 'Preis', es: 'Precio', it: 'Prezzo', pt: 'Preço', hi: 'कीमत', bn: 'মূল্য', ms: 'Harga', id: 'Harga' },
  // CART
  'cart.title':        { en: 'Your Cart', ur: 'آپ کی ٹوکری', ar: 'سلتك', tr: 'Sepetiniz', zh: '您的购物车', ja: 'カート', fr: 'Votre panier', de: 'Ihr Warenkorb', es: 'Tu carrito', it: 'Il tuo carrello', pt: 'Seu carrinho', hi: 'आपका कार्ट', bn: 'আপনার কার্ট', ms: 'Troli Anda', id: 'Keranjang Anda' },
  'cart.empty':        { en: 'Your cart is empty', ur: 'ٹوکری خالی ہے', ar: 'السلة فارغة', tr: 'Sepetiniz boş', zh: '购物车为空', ja: 'カートは空です', fr: 'Votre panier est vide', de: 'Ihr Warenkorb ist leer', es: 'Tu carrito está vacío', it: 'Il carrello è vuoto', pt: 'Seu carrinho está vazio', hi: 'आपका कार्ट खाली है', bn: 'কার্ট খালি', ms: 'Troli kosong', id: 'Keranjang kosong' },
  'cart.checkout':     { en: 'Checkout', ur: 'ادائیگی', ar: 'الدفع', tr: 'Ödeme', zh: '结账', ja: 'レジ', fr: 'Commander', de: 'Bezahlen', es: 'Pagar', it: 'Acquista', pt: 'Finalizar', hi: 'चेकआउट', bn: 'চেকআউট', ms: 'Bayar', id: 'Bayar' },
  'cart.total':        { en: 'Total', ur: 'کل', ar: 'الإجمالي', tr: 'Toplam', zh: '合计', ja: '合計', fr: 'Total', de: 'Gesamt', es: 'Total', it: 'Totale', pt: 'Total', hi: 'कुल', bn: 'মোট', ms: 'Jumlah', id: 'Total' },
  // CATEGORIES
  'cat.sunnahFoods':   { en: 'Sunnah Foods & Prophetic Foods', ur: 'سنت کھانے اور نبوی غذائیں', ar: 'الأطعمة النبوية', tr: 'Sünnet Yiyecekleri', zh: '先知食物', ja: 'スンナ食品', fr: 'Aliments prophétiques', de: 'Sunnah-Lebensmittel', es: 'Alimentos proféticos', it: 'Cibi della Sunna', pt: 'Alimentos proféticos', hi: 'सुन्नत खाद्य', bn: 'সুন্নাহ খাবার', ms: 'Makanan Sunnah', id: 'Makanan Sunnah' },
  'cat.dates':         { en: 'Dates & Natural Sweeteners', ur: 'کھجور اور قدرتی میٹھا', ar: 'التمور والمحليات الطبيعية', tr: 'Hurma ve Doğal Tatlandırıcılar', zh: '椰枣与天然甜味剂', ja: 'なつめやし・天然甘味料', fr: 'Dattes et édulcorants naturels', de: 'Datteln & natürliche Süßmittel', es: 'Dátiles y endulzantes naturales', it: 'Datteri e dolcificanti naturali', pt: 'Tâmaras e adoçantes naturais', hi: 'खजूर और प्राकृतिक मिठास', bn: 'খেজুর ও প্রাকৃতিক মিষ্টি', ms: 'Kurma & Pemanis Semulajadi', id: 'Kurma & Pemanis Alami' },
  'cat.seeds':         { en: 'Seeds & Superfoods', ur: 'بیج اور سپرفوڈ', ar: 'البذور والأطعمة الفائقة', tr: 'Tohumlar ve Süper Gıdalar', zh: '种子与超级食物', ja: 'シード・スーパーフード', fr: 'Graines et superaliments', de: 'Samen & Superfoods', es: 'Semillas y superalimentos', it: 'Semi e supercibi', pt: 'Sementes e superalimentos', hi: 'बीज और सुपरफूड', bn: 'বীজ ও সুপারফুড', ms: 'Benih & Makanan Super', id: 'Biji & Superfood' },
  'cat.bakery':        { en: 'Healthy Bakery & Atta Products', ur: 'صحت بخش آٹا بیکری', ar: 'منتجات الخبز الصحي', tr: 'Sağlıklı Fırın Ürünleri', zh: '健康全麦烘焙', ja: '全粒粉ベーカリー', fr: 'Boulangerie saine au blé complet', de: 'Gesunde Vollkorn-Bäckerei', es: 'Panadería saludable integral', it: 'Panetteria integrale sana', pt: 'Padaria saudável integral', hi: 'स्वस्थ आटा बेकरी', bn: 'স্বাস্থ্যকর আটার বেকারি', ms: 'Bakeri Sihat Gandum Penuh', id: 'Bakeri Sehat Gandum Utuh' },
  // CHECKOUT
  'checkout.title':    { en: 'Checkout', ur: 'ادائیگی', ar: 'الدفع', tr: 'Ödeme', zh: '结账', ja: 'お支払い', fr: 'Paiement', de: 'Kasse', es: 'Pago', it: 'Cassa', pt: 'Pagamento', hi: 'भुगतान', bn: 'পেমেন্ট', ms: 'Pembayaran', id: 'Pembayaran' },
  'checkout.name':     { en: 'Full Name', ur: 'پورا نام', ar: 'الاسم الكامل', tr: 'Ad Soyad', zh: '全名', ja: 'フルネーム', fr: 'Nom complet', de: 'Vollständiger Name', es: 'Nombre completo', it: 'Nome completo', pt: 'Nome completo', hi: 'पूरा नाम', bn: 'পুরো নাম', ms: 'Nama Penuh', id: 'Nama Lengkap' },
  'checkout.phone':    { en: 'Phone', ur: 'فون', ar: 'الهاتف', tr: 'Telefon', zh: '电话', ja: '電話', fr: 'Téléphone', de: 'Telefon', es: 'Teléfono', it: 'Telefono', pt: 'Telefone', hi: 'फोन', bn: 'ফোন', ms: 'Telefon', id: 'Telepon' },
  'checkout.address':  { en: 'Delivery Address', ur: 'ڈیلیوری پتہ', ar: 'عنوان التوصيل', tr: 'Teslimat Adresi', zh: '送货地址', ja: '配送先住所', fr: 'Adresse de livraison', de: 'Lieferadresse', es: 'Dirección de entrega', it: 'Indirizzo di consegna', pt: 'Endereço de entrega', hi: 'डिलीवरी पता', bn: 'ডেলিভারি ঠিকানা', ms: 'Alamat Penghantaran', id: 'Alamat Pengiriman' },
  'checkout.placeOrder': { en: 'Place Order', ur: 'آرڈر دیں', ar: 'تأكيد الطلب', tr: 'Sipariş Ver', zh: '下订单', ja: '注文する', fr: 'Passer la commande', de: 'Bestellen', es: 'Realizar pedido', it: 'Effettua ordine', pt: 'Fazer pedido', hi: 'ऑर्डर करें', bn: 'অর্ডার করুন', ms: 'Buat Pesanan', id: 'Buat Pesanan' },
  // GENERAL
  'general.search':    { en: 'Search', ur: 'تلاش', ar: 'بحث', tr: 'Ara', zh: '搜索', ja: '検索', fr: 'Rechercher', de: 'Suchen', es: 'Buscar', it: 'Cerca', pt: 'Pesquisar', hi: 'खोजें', bn: 'খুঁজুন', ms: 'Cari', id: 'Cari' },
  'general.loading':   { en: 'Loading...', ur: 'لوڈ ہو رہا ہے...', ar: 'جار التحميل...', tr: 'Yükleniyor...', zh: '加载中...', ja: '読み込み中...', fr: 'Chargement...', de: 'Laden...', es: 'Cargando...', it: 'Caricamento...', pt: 'Carregando...', hi: 'लोड हो रहा है...', bn: 'লোড হচ্ছে...', ms: 'Memuatkan...', id: 'Memuat...' },
  'general.save':      { en: 'Save', ur: 'محفوظ کریں', ar: 'حفظ', tr: 'Kaydet', zh: '保存', ja: '保存', fr: 'Enregistrer', de: 'Speichern', es: 'Guardar', it: 'Salva', pt: 'Salvar', hi: 'सहेजें', bn: 'সংরক্ষণ', ms: 'Simpan', id: 'Simpan' },
  'general.cancel':    { en: 'Cancel', ur: 'منسوخ', ar: 'إلغاء', tr: 'İptal', zh: '取消', ja: 'キャンセル', fr: 'Annuler', de: 'Abbrechen', es: 'Cancelar', it: 'Annulla', pt: 'Cancelar', hi: 'रद्द करें', bn: 'বাতিল', ms: 'Batal', id: 'Batal' },
};

const LANG_KEY = 'velji_lang';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly _lang = signal<LangCode>(this.getInitialLang());

  readonly currentLang = this._lang.asReadonly();

  readonly currentLangMeta = computed(() =>
    SUPPORTED_LANGUAGES.find(l => l.code === this._lang()) ?? SUPPORTED_LANGUAGES[0]
  );

  readonly isRTL = computed(() => this.currentLangMeta().dir === 'rtl');

  readonly languages = SUPPORTED_LANGUAGES;

  constructor() {
    // Apply direction to <html> element when language changes
    effect(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.lang = this._lang();
        document.documentElement.dir = this.isRTL() ? 'rtl' : 'ltr';
        document.body.classList.toggle('rtl', this.isRTL());
      }
    });
  }

  /** Translate a key; falls back to English, then returns the key itself. */
  t(key: string): string {
    const dict = TRANSLATIONS[key];
    if (!dict) return key;
    return dict[this._lang()] ?? dict['en'] ?? key;
  }

  setLang(code: LangCode): void {
    this._lang.set(code);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANG_KEY, code);
    }
  }

  private getInitialLang(): LangCode {
    if (typeof localStorage === 'undefined') return 'en';
    const saved = localStorage.getItem(LANG_KEY) as LangCode | null;
    if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) return saved;
    return 'en';
  }
}
