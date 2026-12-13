import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { NavbarComponent } from '../navbar/navbar';
import { CartService } from '../services/cart.service';
import { CurrencyCode, SettingsService } from '../services/settings.service';

export interface VerifiedSupplier {
  id: string;
  name: string;
  badge: string;
  location: string;
  region: string;
  lat: number;
  lng: number;
  categories: string[];
  description: string;
  productsSupplied: string[];
  publicContact?: string;
  verifiedSince: string;
}

@Component({
  selector: 'app-supplier-map',
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './supplier-map.html',
  styleUrl: './supplier-map.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupplierMapComponent implements AfterViewInit, OnDestroy {
  private readonly cartService = inject(CartService);
  readonly settings = inject(SettingsService);

  private map: L.Map | null = null;
  private markerLayerGroup: L.LayerGroup | null = null;

  readonly suppliers: VerifiedSupplier[] = [
    {
      id: 'malir-farm-belt',
      name: 'Malir Valley Organic Farm Co-op',
      badge: 'Farm Direct Partner',
      location: 'Malir Farm Belt, Karachi, Sindh',
      region: 'Karachi Region',
      lat: 24.8934,
      lng: 67.2001,
      categories: ['Vegetables', 'Herbs and Leafy Greens', 'Fruits'],
      description: 'Family-owned certified green belt farms supplying daily harvested unwashed farm spinach, fresh desi garlic, mint, and whole coconuts.',
      productsSupplied: ['Fresh Spinach (Palak)', 'Desi Garlic Bulbs', 'Fresh Mint', 'Whole Coconut'],
      publicContact: 'Verified via Velji Mart Quality Assurance Office',
      verifiedSince: '2024',
    },
    {
      id: 'sindh-chakki-mills',
      name: 'Sindh Heritage Grain & Chakki Mills',
      badge: 'Certified Stone-Ground',
      location: 'Kotri Industrial Area, Jamshoro / Hyderabad, Sindh',
      region: 'Lower Indus Basin',
      lat: 25.367,
      lng: 68.31,
      categories: ['Atta & Natural Flour', 'Grains and Cereals'],
      description: 'Slow-speed water and stone mills processing 100% whole grain wheat, barley flour, and durum suji without chemical bleaching or bran extraction.',
      productsSupplied: ['Whole Wheat Atta', 'Pure Wheat Suji', 'Barley Flour (Jau)', 'Bajra Flour'],
      publicContact: 'Approved Partner Facility #SD-FL-104',
      verifiedSince: '2023',
    },
    {
      id: 'matiari-gur-workshop',
      name: 'Matiari Traditional Sugarcane & Gur Workshop',
      badge: 'Artisanal Cane Producer',
      location: 'National Highway N-5, Matiari, Sindh',
      region: 'Central Sindh',
      lat: 25.5971,
      lng: 68.4467,
      categories: ['Sugarcane & Natural Sweeteners'],
      description: 'Open-pan artisanal boiling workshop processing freshly pressed sugarcane juice into pure Desi Gur blocks, Shakkar, and rich unrefined molasses.',
      productsSupplied: ['Desi Gur Blocks', 'Natural Brown Shakkar', 'Sugarcane Molasses (Sheera)'],
      publicContact: 'Co-op Liaison Desk: matiari@veljimart.com',
      verifiedSince: '2024',
    },
    {
      id: 'badin-pulses-reserve',
      name: 'Badin Delta Rice & Pulses Collective',
      badge: 'Pure Harvest Co-op',
      location: 'Golarchi Road, Badin District, Sindh',
      region: 'Indus Delta',
      lat: 24.656,
      lng: 68.837,
      categories: ['Pulses and Legumes', 'Grains and Cereals', 'Seeds'],
      description: 'Fertile river delta growers supplying unpolished whole brown rice, whole red lentils, desi chickpeas, and raw sesame seeds.',
      productsSupplied: ['Brown Rice', 'Red Lentils (Masoor)', 'Chana Dal', 'White Sesame Seeds'],
      publicContact: 'Badin Farmer Network Desk',
      verifiedSince: '2023',
    },
    {
      id: 'thar-botanicals',
      name: 'Thar Desert Botanical & Gum Reserve',
      badge: 'Sustainable Wild-Harvest',
      location: 'Mithi & Islamkot, Tharparkar, Sindh',
      region: 'Tharparkar Desert',
      lat: 24.7438,
      lng: 69.8,
      categories: ['Gond Katira and Traditional Ingredients', 'Neem and Botanical Products'],
      description: 'Certified sustainable gum harvest reserve collecting pure cooling Gond Katira (Tragacanth crystals), edible Gond, and shade-dried neem leaves.',
      productsSupplied: ['Gond Katira Crystals', 'Edible Frying Gond', 'Pure Neem Powder'],
      publicContact: 'Verified Tribal Wildcraft Registry #TH-GM-08',
      verifiedSince: '2022',
    },
    {
      id: 'balochistan-almond-orchards',
      name: 'Quetta & Khuzdar High-Altitude Orchards',
      badge: 'Mountain Dry Fruit Producer',
      location: 'Hanna Valley Road, Quetta, Balochistan',
      region: 'Northern Balochistan',
      lat: 30.1798,
      lng: 66.975,
      categories: ['Dry Fruits and Nuts', 'Seeds'],
      description: 'High-elevation dry orchards providing pesticide-screened California-strain almonds, akhrot walnut kernels, and sun-ripened Aseel dates.',
      productsSupplied: ['California Almonds', 'Akhrot Walnuts', 'Raw Pumpkin Seeds'],
      publicContact: 'Quetta Mountain Co-op Office',
      verifiedSince: '2023',
    },
  ];

  readonly searchQuery = signal<string>('');
  readonly selectedCategory = signal<string>('All');
  readonly selectedSupplier = signal<VerifiedSupplier | null>(null);

  readonly categoryOptions = [
    'All',
    'Atta & Natural Flour',
    'Sugarcane & Natural Sweeteners',
    'Vegetables',
    'Fruits',
    'Pulses and Legumes',
    'Dry Fruits and Nuts',
    'Gond Katira and Traditional Ingredients',
  ];

  readonly filteredSuppliers = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();

    return this.suppliers.filter((s) => {
      const matchCat = cat === 'All' || s.categories.includes(cat);
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.productsSupplied.some((p) => p.toLowerCase().includes(q));

      return matchCat && matchQ;
    });
  });

  ngAfterViewInit(): void {
    if (typeof window !== 'undefined') {
      this.initMap();
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  onCurrencyChange(code: CurrencyCode): void {
    this.settings.setCurrency(code);
  }

  getCartCount(): number {
    return this.cartService.itemCount();
  }

  private initMap(): void {
    const mapContainer = document.getElementById('supplierMap');
    if (!mapContainer || this.map) return;

    this.map = L.map('supplierMap', {
      center: [26.2, 68.2],
      zoom: 6,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors | Velji Mart Verified Suppliers',
    }).addTo(this.map);

    this.markerLayerGroup = L.layerGroup().addTo(this.map);
    this.renderMarkers();
  }

  private renderMarkers(): void {
    if (!this.map || !this.markerLayerGroup) return;

    this.markerLayerGroup.clearLayers();

    const list = this.filteredSuppliers();

    list.forEach((supplier) => {
      const customIcon = L.divIcon({
        className: 'custom-map-marker-pin',
        html: `
          <div class="pin-bubble">
            <span class="pin-symbol">🌿</span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      const popupContent = `
        <div class="map-popup-card">
          <span class="map-popup-badge">${supplier.badge}</span>
          <h4 class="map-popup-title">${supplier.name}</h4>
          <p class="map-popup-loc">📍 ${supplier.location}</p>
          <p class="map-popup-desc">${supplier.description}</p>
          <div class="map-popup-tags">
            ${supplier.categories.map((c) => `<span class="map-tag">${c}</span>`).join('')}
          </div>
        </div>
      `;

      const marker = L.marker([supplier.lat, supplier.lng], { icon: customIcon });
      marker.bindPopup(popupContent);
      marker.on('click', () => {
        this.selectedSupplier.set(supplier);
      });

      this.markerLayerGroup?.addLayer(marker);
    });

    if (list.length > 0) {
      const bounds = L.latLngBounds(list.map((s) => [s.lat, s.lng]));
      this.map.fitBounds(bounds, { padding: [50, 50], maxZoom: 10 });
    }
  }

  onFilterChange(): void {
    this.renderMarkers();
  }

  focusSupplier(supplier: VerifiedSupplier): void {
    this.selectedSupplier.set(supplier);
    if (this.map) {
      this.map.flyTo([supplier.lat, supplier.lng], 9, { duration: 1 });
    }
  }
}
