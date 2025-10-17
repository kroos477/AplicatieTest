import axios from 'axios';

// MOCK DATA până obținem API key real
const MOCK_PRODUCTS = [
  {
    id: '1',
    name: 'Ciment Portland CEM II 42.5',
    category: 'Cimenturi',
    price: 35.5,
    unit: 'sac 25kg',
    stock: 'In stoc',
    supplier: 'Dedeman',
    location: 'București',
    description: 'Ciment de calitate superioară pentru construcții',
    image: null,
  },
  {
    id: '2',
    name: 'Cărămidă arsă plină 25x12x6.5cm',
    category: 'Cărămizi',
    price: 1.2,
    unit: 'buc',
    stock: 'In stoc',
    supplier: 'Brico Depot',
    location: 'București',
    description: 'Cărămidă pentru zidărie exterioară',
    image: null,
  },
  {
    id: '3',
    name: 'BCA 60x25x20cm',
    category: 'BCA',
    price: 12.5,
    unit: 'buc',
    stock: 'In stoc',
    supplier: 'Hornbach',
    location: 'București',
    description: 'Blocuri din beton celular autoclavizat',
    image: null,
  },
  {
    id: '4',
    name: 'Gips-carton Rigips 12.5mm',
    category: 'Rigips',
    price: 25.0,
    unit: 'placă',
    stock: 'In stoc',
    supplier: 'Dedeman',
    location: 'București',
    description: 'Placă gips-carton standard pentru pereți interiori',
    image: null,
  },
  {
    id: '5',
    name: 'Vată minerală Knauf 10cm',
    category: 'Izolatii',
    price: 45.0,
    unit: 'm²',
    stock: 'In stoc',
    supplier: 'Leroy Merlin',
    location: 'București',
    description: 'Vată minerală pentru izolație termică',
    image: null,
  },
  {
    id: '6',
    name: 'Țiglă metalică Wetterbest',
    category: 'Acoperișuri',
    price: 85.0,
    unit: 'm²',
    stock: 'In stoc',
    supplier: 'Brico Depot',
    location: 'București',
    description: 'Țiglă metalică cu acoperire colorată',
    image: null,
  },
  {
    id: '7',
    name: 'Parchet laminat 8mm stejar',
    category: 'Pardoseli',
    price: 35.0,
    unit: 'm²',
    stock: 'In stoc',
    supplier: 'Hornbach',
    location: 'București',
    description: 'Parchet laminat rezistent la uzură',
    image: null,
  },
  {
    id: '8',
    name: 'Faianță baie 25x40cm',
    category: 'Faianță',
    price: 28.0,
    unit: 'm²',
    stock: 'In stoc',
    supplier: 'Dedeman',
    location: 'București',
    description: 'Faianță albă pentru baie',
    image: null,
  },
  {
    id: '9',
    name: 'Gresie portelanată 60x60cm',
    category: 'Gresie',
    price: 55.0,
    unit: 'm²',
    stock: 'In stoc',
    supplier: 'Leroy Merlin',
    location: 'București',
    description: 'Gresie portelanată pentru interior/exterior',
    image: null,
  },
  {
    id: '10',
    name: 'Vopsea lavabilă albă 15L',
    category: 'Vopsele',
    price: 120.0,
    unit: 'bidon',
    stock: 'In stoc',
    supplier: 'Brico Depot',
    location: 'București',
    description: 'Vopsea lavabilă pentru interior',
    image: null,
  },
];

const VINDEM_IEFTIN_API = {
  baseURL: 'https://api.vindem-ieftin.ro/v1', // API URL (când va fi disponibil)
  apiKey: process.env.VINDEM_IEFTIN_API_KEY || 'MOCK_KEY',
};

export const vindemIeftinService = {
  /**
   * Caută produse de construcții
   */
  searchProducts: async (query: string, filters?: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
  }) => {
    try {
      // TODO: Când avem API key real, folosim acest cod:
      /*
      const response = await axios.get(`${VINDEM_IEFTIN_API.baseURL}/products/search`, {
        params: {
          q: query,
          category: filters?.category,
          minPrice: filters?.minPrice,
          maxPrice: filters?.maxPrice,
          location: filters?.location,
        },
        headers: {
          'Authorization': `Bearer ${VINDEM_IEFTIN_API.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });
      
      return response.data;
      */
      
      // MOCK: Filtrează produsele mock
      console.log('🛒 Searching Vindem-Ieftin (MOCK):', query, filters);
      
      let results = [...MOCK_PRODUCTS];
      
      if (query) {
        results = results.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase())
        );
      }
      
      if (filters?.category) {
        results = results.filter(p => p.category === filters.category);
      }
      
      if (filters?.minPrice) {
        results = results.filter(p => p.price >= filters.minPrice!);
      }
      
      if (filters?.maxPrice) {
        results = results.filter(p => p.price <= filters.maxPrice!);
      }
      
      return {
        success: true,
        products: results,
        total: results.length,
        mock: true,
      };
    } catch (error: any) {
      console.error('❌ Eroare căutare Vindem-Ieftin:', error.message);
      return {
        success: false,
        products: [],
        total: 0,
        error: error.message,
      };
    }
  },

  /**
   * Obține categorii disponibile
   */
  getCategories: async () => {
    try {
      // TODO: API real când va fi disponibil
      
      // MOCK
      console.log('📂 Getting categories (MOCK)');
      
      const categories = [...new Set(MOCK_PRODUCTS.map(p => p.category))];
      
      return {
        success: true,
        categories: categories.map((name, index) => ({
          id: `cat-${index}`,
          name,
          icon: getCategoryIcon(name),
          productsCount: MOCK_PRODUCTS.filter(p => p.category === name).length,
        })),
        mock: true,
      };
    } catch (error: any) {
      console.error('❌ Eroare obținere categorii:', error.message);
      return {
        success: false,
        categories: [],
        error: error.message,
      };
    }
  },

  /**
   * Compară prețuri pentru un produs
   */
  comparePrices: async (productId: string) => {
    try {
      // TODO: API real
      
      // MOCK
      console.log('💰 Comparing prices (MOCK) for:', productId);
      
      const product = MOCK_PRODUCTS.find(p => p.id === productId);
      
      if (!product) {
        return {
          success: false,
          error: 'Produsul nu a fost găsit',
        };
      }
      
      // Generează variații de preț mock
      const priceVariations = [
        { ...product, supplier: 'Dedeman', price: product.price },
        { ...product, supplier: 'Brico Depot', price: product.price * 0.95 },
        { ...product, supplier: 'Hornbach', price: product.price * 1.05 },
        { ...product, supplier: 'Leroy Merlin', price: product.price * 0.98 },
      ];
      
      return {
        success: true,
        product: product.name,
        prices: priceVariations.sort((a, b) => a.price - b.price),
        bestPrice: Math.min(...priceVariations.map(p => p.price)),
        mock: true,
      };
    } catch (error: any) {
      console.error('❌ Eroare comparare prețuri:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  },

  /**
   * Estimează cost pentru lista de materiale
   */
  estimateCost: async (materials: Array<{ item: string; quantity: number; unit: string }>) => {
    try {
      // TODO: API real
      
      // MOCK
      console.log('💵 Estimating cost (MOCK) for materials:', materials);
      
      const estimates = materials.map(material => {
        // Încearcă să găsească produsul în catalog
        const product = MOCK_PRODUCTS.find(p => 
          p.name.toLowerCase().includes(material.item.toLowerCase()) ||
          material.item.toLowerCase().includes(p.name.toLowerCase())
        );
        
        const pricePerUnit = product?.price || 50; // Default 50 RON
        const totalPrice = pricePerUnit * material.quantity;
        
        return {
          item: material.item,
          quantity: material.quantity,
          unit: material.unit,
          pricePerUnit,
          totalPrice,
          supplier: product?.supplier || 'Dedeman',
          inStock: true,
        };
      });
      
      const totalCost = estimates.reduce((sum, est) => sum + est.totalPrice, 0);
      
      return {
        success: true,
        estimates,
        totalCost,
        currency: 'RON',
        mock: true,
      };
    } catch (error: any) {
      console.error('❌ Eroare estimare cost:', error.message);
      return {
        success: false,
        error: error.message,
      };
    }
  },
};

function getCategoryIcon(category: string): string {
  const icons: { [key: string]: string } = {
    'Cimenturi': '🏗️',
    'Cărămizi': '🧱',
    'BCA': '🧱',
    'Rigips': '📋',
    'Izolatii': '🧊',
    'Acoperișuri': '🏠',
    'Pardoseli': '🪵',
    'Faianță': '🟦',
    'Gresie': '🟫',
    'Vopsele': '🎨',
  };
  
  return icons[category] || '📦';
}