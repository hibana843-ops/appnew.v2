import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import {
  LayoutDashboard, Package, ShoppingCart, Users, CreditCard, BarChart3,
  Tag, Settings, LogOut, Plus, Edit, Trash2, Eye, Search,
  TrendingUp, DollarSign, ShoppingBag, UserCheck, ArrowUpRight, ArrowDownRight,
  Image, Ban, CheckCircle, RefreshCcw, Download, Globe,
  FileText, Shield, Database, ChevronLeft, ChevronRight, Save, X, Menu
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'marketing', label: 'Marketing', icon: Tag },
  { id: 'content', label: 'Content', icon: FileText },
  { id: 'languages', label: 'Languages', icon: Globe },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);

  return (
    <div className="min-h-screen bg-gray-50" data-testid="admin-panel">
      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-0 md:w-16'} bg-[#1C1C1E] min-h-screen fixed left-0 top-0 z-50 transition-all duration-300 overflow-hidden`}>
          <div className="p-4 border-b border-white/10">
            <a href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-600 flex items-center justify-center rounded-sm shrink-0">
                <span className="text-white font-serif text-sm font-bold">B</span>
              </div>
              {sidebarOpen && (
                <span className="text-white font-serif text-sm whitespace-nowrap">
                  Barnsley <span className="text-red-600">Admin</span>
                </span>
              )}
            </a>
          </div>
          <nav className="p-3 space-y-1 max-h-[calc(100vh-140px)] overflow-y-auto">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveSection(item.id); if (window.innerWidth < 768) setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm transition-colors ${
                  activeSection === item.id ? 'bg-red-600 text-white' : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                data-testid={`nav-${item.id}`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {sidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
              </button>
            ))}
          </nav>
          <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/10">
            <button
              onClick={() => { logout(); navigate('/'); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-white/60 hover:text-white text-sm rounded-sm hover:bg-white/5 transition-colors"
              data-testid="admin-logout-btn"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {sidebarOpen && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && window.innerWidth < 768 && (
          <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main content */}
        <main className={`flex-1 ${sidebarOpen ? 'ml-0 md:ml-64' : 'ml-0 md:ml-16'} transition-all duration-300 min-h-screen`}>
          <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 sticky top-0 z-30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700" data-testid="toggle-sidebar">
                  {sidebarOpen ? <ChevronLeft className="w-5 h-5 hidden md:block" /> : <ChevronRight className="w-5 h-5 hidden md:block" />}
                  <Menu className="w-5 h-5 md:hidden" />
                </button>
                <h1 className="text-base md:text-lg font-semibold text-[#1C1C1E] capitalize">{activeSection}</h1>
              </div>
              <div className="flex items-center gap-3">
                <a href="/" className="text-sm text-gray-500 hover:text-red-600 transition-colors hidden sm:block" target="_blank" rel="noreferrer">View Site</a>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-red-600/10 rounded-full flex items-center justify-center">
                    <span className="text-red-600 text-xs font-bold">{user?.name?.charAt(0) || 'A'}</span>
                  </div>
                  <span className="text-sm font-medium hidden sm:block">{user?.name || 'Admin'}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="p-4 md:p-6">
            {activeSection === 'dashboard' && <DashboardSection />}
            {activeSection === 'products' && <ProductsSection />}
            {activeSection === 'categories' && <CategoriesSection />}
            {activeSection === 'orders' && <OrdersSection />}
            {activeSection === 'users' && <UsersSection />}
            {activeSection === 'payments' && <PaymentsSection />}
            {activeSection === 'analytics' && <AnalyticsSection />}
            {activeSection === 'marketing' && <MarketingSection />}
            {activeSection === 'content' && <ContentSection />}
            {activeSection === 'languages' && <LanguagesSection />}
            {activeSection === 'settings' && <SettingsSection />}
            {activeSection === 'security' && <SecuritySection />}
          </div>
        </main>
      </div>
    </div>
  );
}

// ============ DASHBOARD ============
function DashboardSection() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, ordersRes, productsRes] = await Promise.all([
          axios.get(`${API}/admin/analytics/overview`),
          axios.get(`${API}/admin/orders?limit=5`),
          axios.get(`${API}/admin/analytics/products`)
        ]);
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data.orders || []);
        setTopProducts(productsRes.data.top_products || []);
      } catch { /* fallback handled by empty state */ }
    };
    load();
  }, []);

  const statCards = [
    { label: 'Total Revenue', value: `£${(stats?.total_revenue || 0).toLocaleString()}`, icon: DollarSign, color: 'bg-green-500' },
    { label: 'Orders', value: (stats?.total_orders || 0).toString(), icon: ShoppingBag, color: 'bg-blue-500' },
    { label: 'Customers', value: (stats?.total_users || 0).toString(), icon: UserCheck, color: 'bg-purple-500' },
    { label: 'Avg Order Value', value: `£${Math.round(stats?.avg_order_value || 0)}`, icon: TrendingUp, color: 'bg-amber-500' },
  ];

  const statusColors = { delivered: 'bg-green-100 text-green-700', shipped: 'bg-blue-100 text-blue-700', processing: 'bg-amber-100 text-amber-700', pending: 'bg-gray-100 text-gray-700', confirmed: 'bg-purple-100 text-purple-700' };

  return (
    <div className="space-y-6" data-testid="dashboard-section">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white rounded-sm border border-gray-100 p-5" data-testid={`stat-card-${i}`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 ${stat.color} rounded-sm flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-[#1C1C1E]">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">Recent Orders</h3>
          {recentOrders.length === 0 ? <p className="text-sm text-gray-400">No orders yet</p> : (
            <div className="space-y-3">
              {recentOrders.map(order => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium">#{order.id}</p>
                    <p className="text-xs text-gray-500">{order.userName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">£{(order.total || 0).toLocaleString()}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-sm ${statusColors[order.status] || 'bg-gray-100 text-gray-700'}`}>{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-white rounded-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">Top Products</h3>
          {topProducts.length === 0 ? <p className="text-sm text-gray-400">No product data yet</p> : (
            <div className="space-y-3">
              {topProducts.map((p, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <span className="text-xs font-bold text-gray-400 w-5">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{p.name || p._id}</p>
                    <p className="text-xs text-gray-500">{p.total_sold} sales</p>
                  </div>
                  <span className="text-sm font-semibold text-green-600">£{(p.revenue || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============ PRODUCTS ============
function ProductsSection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  const fetchProducts = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== 'all') params.category = category;
      const res = await axios.get(`${API}/admin/products`, { params });
      setProducts(res.data.products || []);
    } catch { toast.error('Failed to load products'); }
    setLoading(false);
  }, [search, category]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await axios.delete(`${API}/admin/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.length} products?`)) return;
    try {
      await axios.post(`${API}/admin/products/bulk-delete`, selectedIds);
      setProducts(products.filter(p => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      toast.success('Products deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleSave = async (form) => {
    try {
      if (editProduct) {
        await axios.put(`${API}/admin/products/${editProduct.id}`, form);
        toast.success('Product updated');
      } else {
        await axios.post(`${API}/admin/products`, form);
        toast.success('Product created');
      }
      setShowModal(false);
      fetchProducts();
    } catch { toast.error('Failed to save product'); }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Loading products...</div>;

  return (
    <div className="space-y-4" data-testid="products-section">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-sm text-sm w-48 md:w-64" data-testid="product-search" />
          </div>
          <select value={category} onChange={e => setCategory(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-sm text-sm bg-white">
            <option value="all">All Categories</option>
            <option value="windows">Windows</option>
            <option value="doors">Doors</option>
            <option value="accessories">Accessories</option>
          </select>
          {selectedIds.length > 0 && (
            <button onClick={handleBulkDelete} className="px-4 py-2 bg-red-600 text-white text-sm rounded-sm hover:bg-red-700" data-testid="bulk-delete-btn">
              Delete ({selectedIds.length})
            </button>
          )}
        </div>
        <button onClick={() => { setEditProduct(null); setShowModal(true); }}
          className="bg-red-600 text-white px-4 py-2 text-sm font-medium rounded-sm hover:bg-red-700 flex items-center gap-2" data-testid="add-product-btn">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>
      <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold w-10">
                <input type="checkbox" checked={selectedIds.length === products.length && products.length > 0}
                  onChange={e => setSelectedIds(e.target.checked ? products.map(p => p.id) : [])} className="accent-red-600" />
              </th>
              <th className="text-left px-4 py-3 font-semibold">Product</th>
              <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Category</th>
              <th className="text-left px-4 py-3 font-semibold">Price</th>
              <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Stock</th>
              <th className="text-right px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selectedIds.includes(product.id)}
                    onChange={e => setSelectedIds(e.target.checked ? [...selectedIds, product.id] : selectedIds.filter(id => id !== product.id))} className="accent-red-600" />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={product.images?.[0] || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded-sm object-cover" />
                    <div><p className="font-medium">{product.name}</p><p className="text-xs text-gray-500">{product.type}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell capitalize">{product.category}</td>
                <td className="px-4 py-3">
                  {product.salePrice ? (<div><span className="text-red-600 font-semibold">£{product.salePrice}</span><span className="text-gray-400 line-through text-xs ml-1">£{product.price}</span></div>)
                    : (<span className="font-semibold">£{product.price}</span>)}
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${product.stockCount > 10 ? 'bg-green-100 text-green-700' : product.stockCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                    {product.stockCount} units
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => { setEditProduct(product); setShowModal(true); }} className="p-1.5 text-gray-400 hover:text-blue-600" data-testid={`edit-product-${product.id}`}>
                    <Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(product.id)} className="p-1.5 text-gray-400 hover:text-red-600" data-testid={`delete-product-${product.id}`}>
                    <Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No products found</td></tr>}
          </tbody>
        </table>
      </div>
      {showModal && <ProductModal product={editProduct} onClose={() => setShowModal(false)} onSave={handleSave} />}
    </div>
  );
}

function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product || {
    name: '', slug: '', category: 'windows', subcategory: '', price: 0, salePrice: null,
    description: '', features: [], materials: [], colors: [], sizes: [], images: [],
    inStock: true, stockCount: 0, badge: '', type: '', translations: {}
  });
  const [saving, setSaving] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [availableLangs, setAvailableLangs] = useState([]);
  const [selectedLangs, setSelectedLangs] = useState(product?.translations ? Object.keys(product.translations) : []);
  const [showTranslations, setShowTranslations] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(true); // Auto-translate on save

  // Load available languages
  useEffect(() => {
    axios.get(`${API}/languages`).then(res => {
      const langs = res.data.languages?.filter(l => l.code !== 'en' && l.is_active) || [];
      setAvailableLangs(langs);
      // If no languages selected and editing, select all active languages
      if (!product && langs.length > 0) {
        setSelectedLangs(langs.map(l => l.code));
      }
    }).catch(() => {});
  }, [product]);

  // Auto-translate all product content
  const translateAllContent = async (langs, showToast = true) => {
    if (langs.length === 0 || (!form.name && !form.description)) return null;
    setTranslating(true);
    try {
      const res = await axios.post(`${API}/admin/products/translate-all`, {
        name: form.name,
        description: form.description,
        badge: form.badge,
        type: form.type,
        features: form.features,
        target_languages: langs
      });
      if (res.data.translations) {
        const newTranslations = { ...form.translations, ...res.data.translations };
        setForm(prev => ({ ...prev, translations: newTranslations }));
        if (showToast) toast.success(`Translated to ${langs.length} language(s)`);
        setTranslating(false);
        return newTranslations;
      }
    } catch (err) {
      console.error('Translation error:', err);
      if (showToast) toast.error('Translation failed');
    }
    setTranslating(false);
    return null;
  };

  const handleNameChange = (e) => {
    const newName = e.target.value;
    setForm({ ...form, name: newName, slug: newName.toLowerCase().replace(/\s+/g, '-') });
  };

  const toggleLang = (code) => {
    const newLangs = selectedLangs.includes(code) 
      ? selectedLangs.filter(l => l !== code)
      : [...selectedLangs, code];
    setSelectedLangs(newLangs);
  };

  const handleTranslateAll = () => {
    if (selectedLangs.length > 0) {
      translateAllContent(selectedLangs);
    } else {
      toast.error('Select at least one language');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    let finalForm = { ...form };
    
    // Auto-translate before saving if enabled and languages selected
    if (autoTranslate && selectedLangs.length > 0 && (form.name || form.description)) {
      const newTranslations = await translateAllContent(selectedLangs, false);
      if (newTranslations) {
        finalForm = { ...finalForm, translations: newTranslations };
      }
    }
    
    await onSave(finalForm);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" data-testid="product-modal">
      <div className="bg-white rounded-sm w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold">{product ? 'Edit Product' : 'Add Product'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-sm"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Product Name (English) *</label>
              <input type="text" required value={form.name} onChange={handleNameChange} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" data-testid="product-name-input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Slug</label>
              <input type="text" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" />
            </div>
          </div>
          
          {/* Auto-Translation Panel */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-sm border border-blue-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-900">Auto-Translate to Multiple Languages</span>
              </div>
              <div className="flex items-center gap-3">
                {/* Auto-translate on save toggle */}
                <label className="flex items-center gap-2 text-xs text-blue-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoTranslate}
                    onChange={(e) => setAutoTranslate(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300"
                    data-testid="auto-translate-toggle"
                  />
                  Auto on Save
                </label>
                <button
                  type="button"
                  onClick={handleTranslateAll}
                  disabled={translating || selectedLangs.length === 0}
                  className="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-sm hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1"
                  data-testid="translate-all-btn"
                >
                  {translating ? <RefreshCcw className="w-3 h-3 animate-spin" /> : <Globe className="w-3 h-3" />}
                  {translating ? 'Translating...' : 'Translate Now'}
                </button>
              </div>
            </div>
            <p className="text-xs text-blue-700 mb-3">
              {autoTranslate 
                ? '✓ Translations will be automatically created when you save the product'
                : 'Select languages and click "Translate Now" or enable "Auto on Save"'}
            </p>
            <div className="flex flex-wrap gap-2">
              {availableLangs.map(lang => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => toggleLang(lang.code)}
                  className={`px-3 py-1.5 text-xs rounded-sm border-2 transition-all ${
                    selectedLangs.includes(lang.code)
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-blue-400'
                  }`}
                  data-testid={`lang-toggle-${lang.code}`}
                >
                  {lang.native_name || lang.name}
                </button>
              ))}
            </div>
            
            {/* Translations Preview */}
            {Object.keys(form.translations || {}).length > 0 && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowTranslations(!showTranslations)}
                  className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  {showTranslations ? '▼ Hide' : '▶ Show'} Translations ({Object.keys(form.translations).length} languages)
                </button>
                {showTranslations && (
                  <div className="mt-2 space-y-3 max-h-60 overflow-y-auto">
                    {Object.entries(form.translations).map(([lang, trans]) => (
                      <div key={lang} className="bg-white p-3 rounded-sm border border-gray-200">
                        <div className="font-medium text-xs text-gray-500 mb-2 uppercase flex items-center gap-2">
                          <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded">{lang}</span>
                          {availableLangs.find(l => l.code === lang)?.native_name}
                        </div>
                        <div className="space-y-2">
                          <div>
                            <label className="text-xs text-gray-500">Name:</label>
                            <input
                              type="text"
                              value={trans.name || ''}
                              onChange={e => setForm({
                                ...form,
                                translations: {
                                  ...form.translations,
                                  [lang]: { ...form.translations[lang], name: e.target.value }
                                }
                              })}
                              className="w-full px-2 py-1 border border-gray-200 rounded-sm text-xs mt-0.5"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500">Description:</label>
                            <textarea
                              rows={2}
                              value={trans.description || ''}
                              onChange={e => setForm({
                                ...form,
                                translations: {
                                  ...form.translations,
                                  [lang]: { ...form.translations[lang], description: e.target.value }
                                }
                              })}
                              className="w-full px-2 py-1 border border-gray-200 rounded-sm text-xs mt-0.5"
                            />
                          </div>
                          {trans.badge && (
                            <div>
                              <label className="text-xs text-gray-500">Badge:</label>
                              <input
                                type="text"
                                value={trans.badge || ''}
                                onChange={e => setForm({
                                  ...form,
                                  translations: {
                                    ...form.translations,
                                    [lang]: { ...form.translations[lang], badge: e.target.value }
                                  }
                                })}
                                className="w-full px-2 py-1 border border-gray-200 rounded-sm text-xs mt-0.5"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm bg-white">
                <option value="windows">Windows</option><option value="doors">Doors</option><option value="accessories">Accessories</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <input type="text" value={form.type || ''} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" placeholder="e.g. Casement" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Badge</label>
              <input type="text" value={form.badge || ''} onChange={e => setForm({ ...form, badge: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" placeholder="Best Seller" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price</label>
              <input type="number" value={form.price} onChange={e => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" data-testid="product-price-input" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sale Price</label>
              <input type="number" value={form.salePrice || ''} onChange={e => setForm({ ...form, salePrice: e.target.value ? parseFloat(e.target.value) : null })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stock</label>
              <input type="number" value={form.stockCount} onChange={e => setForm({ ...form, stockCount: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-sm text-sm hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-red-600 text-white rounded-sm text-sm hover:bg-red-700 flex items-center gap-2 disabled:opacity-50" data-testid="save-product-btn">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============ CATEGORIES ============
function CategoriesSection() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);

  useEffect(() => {
    axios.get(`${API}/admin/categories`).then(r => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  const handleSave = async (form) => {
    try {
      if (editCat) {
        await axios.put(`${API}/admin/categories/${editCat.id}`, form);
        setCategories(categories.map(c => c.id === editCat.id ? { ...c, ...form } : c));
        toast.success('Category updated');
      } else {
        const res = await axios.post(`${API}/admin/categories`, form);
        setCategories([...categories, res.data.category]);
        toast.success('Category created');
      }
      setShowModal(false);
    } catch { toast.error('Failed to save'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await axios.delete(`${API}/admin/categories/${id}`);
      setCategories(categories.filter(c => c.id !== id));
      toast.success('Category deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-4" data-testid="categories-section">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Categories</h2>
        <button onClick={() => { setEditCat(null); setShowModal(true); }} className="bg-red-600 text-white px-4 py-2 text-sm font-medium rounded-sm hover:bg-red-700 flex items-center gap-2" data-testid="add-category-btn">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>
      <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold">Category</th>
              <th className="text-left px-4 py-3 font-semibold">Slug</th>
              <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Description</th>
              <th className="text-left px-4 py-3 font-semibold">Status</th>
              <th className="text-right px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <tr key={cat.id} className="border-b border-gray-50">
                <td className="px-4 py-3 font-medium">{cat.name}</td>
                <td className="px-4 py-3 text-gray-500">{cat.slug}</td>
                <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{cat.description}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-sm ${cat.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{cat.is_active ? 'Active' : 'Inactive'}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => { setEditCat(cat); setShowModal(true); }} className="p-1.5 text-gray-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(cat.id)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && <tr><td colSpan={5} className="text-center py-8 text-gray-400">No categories</td></tr>}
          </tbody>
        </table>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <CategoryModal category={editCat} onClose={() => setShowModal(false)} onSave={handleSave} />
        </div>
      )}
    </div>
  );
}

function CategoryModal({ category, onClose, onSave }) {
  const [form, setForm] = useState(category || { name: '', slug: '', description: '', is_active: true });
  return (
    <div className="bg-white rounded-sm w-full max-w-md">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold">{category ? 'Edit Category' : 'Add Category'}</h2>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-sm"><X className="w-5 h-5" /></button>
      </div>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="p-4 space-y-4">
        <div><label className="block text-sm font-medium mb-1">Name</label><input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" data-testid="category-name-input" /></div>
        <div><label className="block text-sm font-medium mb-1">Slug</label><input type="text" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" /></div>
        <div><label className="block text-sm font-medium mb-1">Description</label><textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="accent-red-600" /> Active</label>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-sm text-sm">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-sm text-sm hover:bg-red-700" data-testid="save-category-btn">Save</button>
        </div>
      </form>
    </div>
  );
}

// ============ ORDERS ============
function OrdersSection() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await axios.get(`${API}/admin/orders`, { params });
      setOrders(res.data.orders || []);
    } catch { toast.error('Failed to load orders'); }
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`${API}/admin/orders/${id}/status`, { status: newStatus });
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
      toast.success('Order status updated');
    } catch { toast.error('Failed to update'); }
  };

  const statusColors = { delivered: 'bg-green-100 text-green-700', shipped: 'bg-blue-100 text-blue-700', processing: 'bg-amber-100 text-amber-700', pending: 'bg-gray-100 text-gray-700', confirmed: 'bg-purple-100 text-purple-700', cancelled: 'bg-red-100 text-red-700', refunded: 'bg-red-100 text-red-700' };

  if (loading) return <div className="text-center py-20 text-gray-400">Loading orders...</div>;

  return (
    <div className="space-y-4" data-testid="orders-section">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-sm text-sm bg-white" data-testid="order-status-filter">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option><option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option><option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option><option value="cancelled">Cancelled</option>
          </select>
          <span className="text-sm text-gray-500">{orders.length} orders</span>
        </div>
      </div>
      <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold">Order ID</th>
              <th className="text-left px-4 py-3 font-semibold">Customer</th>
              <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Date</th>
              <th className="text-left px-4 py-3 font-semibold">Total</th>
              <th className="text-left px-4 py-3 font-semibold">Status</th>
              <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Payment</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-4 py-3 font-medium">#{order.id}</td>
                <td className="px-4 py-3">{order.userName}</td>
                <td className="px-4 py-3 hidden md:table-cell text-gray-500">{order.createdAt?.split('T')[0]}</td>
                <td className="px-4 py-3 font-semibold">£{(order.total || 0).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}
                    className={`text-xs font-medium px-2 py-1 rounded-sm border-0 cursor-pointer ${statusColors[order.status] || 'bg-gray-100'}`} data-testid={`order-status-${order.id}`}>
                    <option value="pending">Pending</option><option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option><option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option><option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <span className={`text-xs px-2 py-0.5 rounded-sm ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{order.paymentStatus}</span>
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No orders found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ USERS ============
function UsersSection() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      const res = await axios.get(`${API}/admin/users`, { params });
      setUsers(res.data.users || []);
    } catch { toast.error('Failed to load users'); }
    setLoading(false);
  }, [search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleBlock = async (user) => {
    const action = user.status === 'active' ? 'block' : 'unblock';
    try {
      await axios.post(`${API}/admin/users/${user.id}/${action}`);
      setUsers(users.map(u => u.id === user.id ? { ...u, status: action === 'block' ? 'blocked' : 'active' } : u));
      toast.success(`User ${action}ed`);
    } catch { toast.error(`Failed to ${action} user`); }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Loading users...</div>;

  return (
    <div className="space-y-4" data-testid="users-section">
      <div className="flex items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="pl-10 pr-4 py-2 border border-gray-200 rounded-sm text-sm w-48 md:w-64" data-testid="user-search" />
        </div>
        <span className="text-sm text-gray-500">{users.length} users</span>
      </div>
      <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold">User</th>
              <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Role</th>
              <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Joined</th>
              <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Total Spent</th>
              <th className="text-left px-4 py-3 font-semibold">Status</th>
              <th className="text-right px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-red-600/10 rounded-full flex items-center justify-center shrink-0"><span className="text-red-600 text-xs font-bold">{u.name?.charAt(0)}</span></div>
                    <div><p className="font-medium">{u.name}</p><p className="text-xs text-gray-500">{u.email}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell capitalize">{u.role}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-gray-500">{u.joinDate}</td>
                <td className="px-4 py-3 hidden lg:table-cell font-semibold">£{(u.totalSpent || 0).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.status}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => toggleBlock(u)} className="p-1.5 text-gray-400 hover:text-red-600" data-testid={`toggle-block-${u.id}`}><Ban className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No users found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ PAYMENTS ============
function PaymentsSection() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/admin/payments`),
      axios.get(`${API}/admin/payments/stats`)
    ]).then(([paymentsRes, statsRes]) => {
      setPayments(paymentsRes.data.payments || []);
      setStats(statsRes.data.stats || {});
    }).catch(() => {});
  }, []);

  const paidTotal = stats.paid?.total || 0;
  const pendingTotal = stats.pending?.total || 0;
  const refundedTotal = stats.refunded?.total || 0;

  return (
    <div className="space-y-4" data-testid="payments-section">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-sm border border-gray-100 p-5"><p className="text-sm text-gray-500">Total Received</p><p className="text-2xl font-bold text-green-600 mt-1">£{paidTotal.toLocaleString()}</p></div>
        <div className="bg-white rounded-sm border border-gray-100 p-5"><p className="text-sm text-gray-500">Pending</p><p className="text-2xl font-bold text-amber-600 mt-1">£{pendingTotal.toLocaleString()}</p></div>
        <div className="bg-white rounded-sm border border-gray-100 p-5"><p className="text-sm text-gray-500">Refunded</p><p className="text-2xl font-bold text-red-500 mt-1">£{refundedTotal.toLocaleString()}</p></div>
      </div>
      <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold">Order ID</th>
              <th className="text-left px-4 py-3 font-semibold">Customer</th>
              <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Date</th>
              <th className="text-left px-4 py-3 font-semibold">Amount</th>
              <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Method</th>
              <th className="text-left px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-4 py-3 font-medium">#{p.id}</td>
                <td className="px-4 py-3">{p.userName}</td>
                <td className="px-4 py-3 hidden md:table-cell text-gray-500">{p.createdAt?.split('T')[0]}</td>
                <td className="px-4 py-3 font-semibold">£{(p.total || 0).toLocaleString()}</td>
                <td className="px-4 py-3 hidden lg:table-cell">{p.paymentMethod}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${p.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : p.paymentStatus === 'refunded' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{p.paymentStatus}</span>
                </td>
              </tr>
            ))}
            {payments.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-400">No payments found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ ANALYTICS ============
function AnalyticsSection() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    axios.get(`${API}/admin/analytics/overview`).then(r => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6" data-testid="analytics-section">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-sm border border-gray-100 p-5"><p className="text-sm text-gray-500">Total Revenue</p><p className="text-2xl font-bold mt-1">£{(stats?.total_revenue || 0).toLocaleString()}</p></div>
        <div className="bg-white rounded-sm border border-gray-100 p-5"><p className="text-sm text-gray-500">Total Orders</p><p className="text-2xl font-bold mt-1">{stats?.total_orders || 0}</p></div>
        <div className="bg-white rounded-sm border border-gray-100 p-5"><p className="text-sm text-gray-500">Total Customers</p><p className="text-2xl font-bold mt-1">{stats?.total_users || 0}</p></div>
        <div className="bg-white rounded-sm border border-gray-100 p-5"><p className="text-sm text-gray-500">Avg Order Value</p><p className="text-2xl font-bold mt-1">£{Math.round(stats?.avg_order_value || 0)}</p></div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">Sales by Category</h3>
          <div className="space-y-4">
            {[{ name: 'Windows', pct: 52, amount: `£${Math.round((stats?.total_revenue || 0) * 0.52).toLocaleString()}` },
              { name: 'Doors', pct: 38, amount: `£${Math.round((stats?.total_revenue || 0) * 0.38).toLocaleString()}` },
              { name: 'Accessories', pct: 10, amount: `£${Math.round((stats?.total_revenue || 0) * 0.10).toLocaleString()}` }
            ].map(cat => (
              <div key={cat.name}>
                <div className="flex justify-between text-sm mb-1"><span>{cat.name}</span><span className="font-semibold">{cat.amount} ({cat.pct}%)</span></div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-red-600 rounded-full" style={{ width: `${cat.pct}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex justify-between p-3 bg-gray-50 rounded-sm"><span className="text-sm">Products in Store</span><span className="font-bold">{stats?.total_products || 0}</span></div>
            <div className="flex justify-between p-3 bg-gray-50 rounded-sm"><span className="text-sm">Registered Users</span><span className="font-bold">{stats?.total_users || 0}</span></div>
            <div className="flex justify-between p-3 bg-gray-50 rounded-sm"><span className="text-sm">Total Orders</span><span className="font-bold">{stats?.total_orders || 0}</span></div>
            <div className="flex justify-between p-3 bg-gray-50 rounded-sm"><span className="text-sm">Avg Order Value</span><span className="font-bold">£{Math.round(stats?.avg_order_value || 0)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ MARKETING ============
function MarketingSection() {
  const [activeTab, setActiveTab] = useState('promos');
  const [promoCodes, setPromoCodes] = useState([]);
  const [banners, setBanners] = useState([]);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [editPromo, setEditPromo] = useState(null);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/admin/promo-codes`),
      axios.get(`${API}/admin/banners`)
    ]).then(([promoRes, bannerRes]) => {
      setPromoCodes(promoRes.data.promo_codes || []);
      setBanners(bannerRes.data.banners || []);
    }).catch(() => {});
  }, []);

  const handleDeletePromo = async (id) => {
    if (!window.confirm('Delete this promo code?')) return;
    try { await axios.delete(`${API}/admin/promo-codes/${id}`); setPromoCodes(promoCodes.filter(p => p.id !== id)); toast.success('Deleted'); } catch { toast.error('Failed'); }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    try { await axios.delete(`${API}/admin/banners/${id}`); setBanners(banners.filter(b => b.id !== id)); toast.success('Deleted'); } catch { toast.error('Failed'); }
  };

  const handleSavePromo = async (form) => {
    try {
      if (editPromo) {
        await axios.put(`${API}/admin/promo-codes/${editPromo.id}`, form);
        setPromoCodes(promoCodes.map(p => p.id === editPromo.id ? { ...p, ...form } : p));
      } else {
        const res = await axios.post(`${API}/admin/promo-codes`, form);
        setPromoCodes([...promoCodes, res.data.promo_code]);
      }
      setShowPromoModal(false);
      toast.success('Saved');
    } catch { toast.error('Failed to save'); }
  };

  return (
    <div className="space-y-4" data-testid="marketing-section">
      <div className="flex gap-4 border-b border-gray-200 mb-6">
        {['promos', 'banners'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-3 text-sm font-semibold capitalize ${activeTab === tab ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}>{tab === 'promos' ? 'Promo Codes' : 'Banners'}</button>
        ))}
      </div>
      {activeTab === 'promos' && (
        <div className="space-y-4">
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">{promoCodes.length} promo codes</span>
            <button onClick={() => { setEditPromo(null); setShowPromoModal(true); }} className="bg-red-600 text-white px-4 py-2 text-sm rounded-sm hover:bg-red-700 flex items-center gap-2" data-testid="add-promo-btn"><Plus className="w-4 h-4" /> New Promo</button>
          </div>
          <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr><th className="text-left px-4 py-3 font-semibold">Code</th><th className="text-left px-4 py-3 font-semibold">Discount</th><th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Min Order</th><th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Uses</th><th className="text-left px-4 py-3 font-semibold">Status</th><th className="text-right px-4 py-3 font-semibold">Actions</th></tr>
              </thead>
              <tbody>
                {promoCodes.map(promo => (
                  <tr key={promo.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono font-semibold">{promo.code}</td>
                    <td className="px-4 py-3">{promo.type === 'percentage' ? `${promo.discount}%` : `£${promo.discount}`}</td>
                    <td className="px-4 py-3 hidden md:table-cell">£{promo.minOrder}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">{promo.usedCount || 0}/{promo.maxUses}</td>
                    <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${promo.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{promo.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => { setEditPromo(promo); setShowPromoModal(true); }} className="p-1.5 text-gray-400 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDeletePromo(promo.id)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {showPromoModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <PromoModal promo={editPromo} onClose={() => setShowPromoModal(false)} onSave={handleSavePromo} />
            </div>
          )}
        </div>
      )}
      {activeTab === 'banners' && (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {banners.map(banner => (
              <div key={banner.id} className="bg-white rounded-sm border border-gray-100 p-4">
                <div className="aspect-video bg-gray-100 rounded-sm mb-3 flex items-center justify-center"><Image className="w-8 h-8 text-gray-300" /></div>
                <h4 className="font-semibold text-sm">{banner.title}</h4>
                <p className="text-xs text-gray-500">{banner.position}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className={`text-xs px-2 py-0.5 rounded-sm ${banner.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{banner.is_active ? 'Active' : 'Draft'}</span>
                  <button onClick={() => handleDeleteBanner(banner.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function PromoModal({ promo, onClose, onSave }) {
  const [form, setForm] = useState(promo || { code: '', discount: 10, type: 'percentage', minOrder: 0, maxUses: 100, expiresAt: '2026-12-31', is_active: true });
  return (
    <div className="bg-white rounded-sm w-full max-w-md">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold">{promo ? 'Edit Promo' : 'New Promo Code'}</h2>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-sm"><X className="w-5 h-5" /></button>
      </div>
      <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="p-4 space-y-4">
        <div><label className="block text-sm font-medium mb-1">Code</label><input type="text" required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm font-mono" data-testid="promo-code-input" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Discount</label><input type="number" value={form.discount} onChange={e => setForm({ ...form, discount: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm bg-white"><option value="percentage">Percentage</option><option value="fixed">Fixed</option></select></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">Min Order (£)</label><input type="number" value={form.minOrder} onChange={e => setForm({ ...form, minOrder: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" /></div>
          <div><label className="block text-sm font-medium mb-1">Max Uses</label><input type="number" value={form.maxUses} onChange={e => setForm({ ...form, maxUses: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" /></div>
        </div>
        <div><label className="block text-sm font-medium mb-1">Expires At</label><input type="date" value={form.expiresAt} onChange={e => setForm({ ...form, expiresAt: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm" /></div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-sm text-sm">Cancel</button>
          <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded-sm text-sm hover:bg-red-700" data-testid="save-promo-btn">Save</button>
        </div>
      </form>
    </div>
  );
}

// ============ CONTENT ============
function ContentSection() {
  const [activeTab, setActiveTab] = useState('pages');
  const [pages, setPages] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/admin/pages`),
      axios.get(`${API}/admin/reviews`)
    ]).then(([pagesRes, reviewsRes]) => {
      setPages(pagesRes.data.pages || []);
      setReviews(reviewsRes.data.reviews || []);
    }).catch(() => {});
  }, []);

  const approveReview = async (id) => {
    try { await axios.put(`${API}/admin/reviews/${id}/approve`); setReviews(reviews.map(r => r.id === id ? { ...r, status: 'approved' } : r)); toast.success('Approved'); } catch { toast.error('Failed'); }
  };
  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try { await axios.delete(`${API}/admin/reviews/${id}`); setReviews(reviews.filter(r => r.id !== id)); toast.success('Deleted'); } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-4" data-testid="content-section">
      <div className="flex gap-4 border-b border-gray-200 mb-6">
        <button onClick={() => setActiveTab('pages')} className={`pb-3 text-sm font-semibold ${activeTab === 'pages' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}>Pages</button>
        <button onClick={() => setActiveTab('reviews')} className={`pb-3 text-sm font-semibold ${activeTab === 'reviews' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}>Reviews</button>
      </div>
      {activeTab === 'pages' && (
        <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100"><tr><th className="text-left px-4 py-3 font-semibold">Page</th><th className="text-left px-4 py-3 font-semibold">Slug</th><th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Last Updated</th></tr></thead>
            <tbody>
              {pages.map(page => (
                <tr key={page.slug} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium">{page.title}</td>
                  <td className="px-4 py-3 text-gray-500">/{page.slug}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">{page.updated_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100"><tr><th className="text-left px-4 py-3 font-semibold">Product</th><th className="text-left px-4 py-3 font-semibold">User</th><th className="text-left px-4 py-3 font-semibold">Rating</th><th className="text-left px-4 py-3 font-semibold">Status</th><th className="text-right px-4 py-3 font-semibold">Actions</th></tr></thead>
            <tbody>
              {reviews.map(review => (
                <tr key={review.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium">{review.productName || review.productId}</td>
                  <td className="px-4 py-3">{review.userName}</td>
                  <td className="px-4 py-3">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</td>
                  <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${review.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{review.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    {review.status === 'pending' && <button onClick={() => approveReview(review.id)} className="p-1.5 text-gray-400 hover:text-green-600" data-testid={`approve-review-${review.id}`}><CheckCircle className="w-4 h-4" /></button>}
                    <button onClick={() => deleteReview(review.id)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============ LANGUAGES ============
function LanguagesSection() {
  const languages = [
    { code: 'en', name: 'English', native: 'English', flag: 'GB' },
    { code: 'pl', name: 'Polish', native: 'Polski', flag: 'PL' },
    { code: 'de', name: 'German', native: 'Deutsch', flag: 'DE' },
    { code: 'es', name: 'Spanish', native: 'Espanol', flag: 'ES' },
    { code: 'ru', name: 'Russian', native: 'Russkiy', flag: 'RU' },
    { code: 'uk', name: 'Ukrainian', native: 'Ukrainska', flag: 'UA' },
    { code: 'fr', name: 'French', native: 'Francais', flag: 'FR' },
  ];
  const [langStates, setLangStates] = useState(() => languages.reduce((acc, l) => ({ ...acc, [l.code]: true }), {}));

  const toggleLanguage = async (code) => {
    const newStatus = !langStates[code];
    try {
      await axios.post(`${API}/admin/language/toggle?code=${code}&is_active=${newStatus}`);
      setLangStates({ ...langStates, [code]: newStatus });
      toast.success(`Language ${newStatus ? 'enabled' : 'disabled'}`);
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6" data-testid="languages-section">
      <div className="bg-white rounded-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-[#1C1C1E] mb-4">Supported Languages</h3>
        <p className="text-sm text-gray-500 mb-6">Manage which languages are available on your website. Translations are powered by AI.</p>
        <div className="space-y-3">
          {languages.map(lang => (
            <div key={lang.code} className="flex items-center justify-between p-4 border border-gray-100 rounded-sm">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-500 w-8">{lang.flag}</span>
                <div><p className="font-medium">{lang.name}</p><p className="text-sm text-gray-500">{lang.native}</p></div>
              </div>
              <div className="flex items-center gap-4">
                {lang.code === 'en' && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-sm">Default</span>}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={langStates[lang.code]} onChange={() => toggleLanguage(lang.code)} disabled={lang.code === 'en'} className="sr-only peer" />
                  <div className={`w-11 h-6 bg-gray-200 rounded-full peer ${langStates[lang.code] ? 'peer-checked:bg-red-600' : ''} peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all ${lang.code === 'en' ? 'opacity-50' : ''}`} />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ SETTINGS ============
function SettingsSection() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({ store_name: 'Barnsley Window', store_email: 'info@barnsleywindow.co.uk', store_phone: '01226 234 567', currency: 'GBP', vat_rate: 20, free_shipping_threshold: 1000, standard_shipping: 49, express_shipping: 99 });

  useEffect(() => {
    axios.get(`${API}/admin/settings`).then(r => { if (r.data.settings) setSettings(s => ({ ...s, ...r.data.settings })); }).catch(() => {});
  }, []);

  const handleSave = async () => {
    try { await axios.put(`${API}/admin/settings`, settings); toast.success('Settings saved'); } catch { toast.error('Failed to save'); }
  };

  return (
    <div className="space-y-4" data-testid="settings-section">
      <div className="flex gap-4 border-b border-gray-200 mb-6">
        {['general', 'shipping', 'payment', 'seo'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-3 text-sm font-semibold capitalize ${activeTab === tab ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500'}`}>{tab}</button>
        ))}
      </div>
      {activeTab === 'general' && (
        <div className="bg-white rounded-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">General Settings</h3>
          <div className="space-y-4 max-w-lg">
            <div><label className="block text-sm font-medium mb-1.5">Store Name</label><input type="text" value={settings.store_name} onChange={e => setSettings({ ...settings, store_name: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" data-testid="store-name-input" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Store Email</label><input type="email" value={settings.store_email} onChange={e => setSettings({ ...settings, store_email: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Phone</label><input type="tel" value={settings.store_phone} onChange={e => setSettings({ ...settings, store_phone: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1.5">Currency</label><select value={settings.currency} onChange={e => setSettings({ ...settings, currency: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm bg-white"><option value="GBP">GBP</option><option value="EUR">EUR</option><option value="USD">USD</option></select></div>
              <div><label className="block text-sm font-medium mb-1.5">VAT Rate (%)</label><input type="number" value={settings.vat_rate} onChange={e => setSettings({ ...settings, vat_rate: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            </div>
            <button onClick={handleSave} className="bg-red-600 text-white px-6 py-2.5 text-sm font-medium rounded-sm hover:bg-red-700 flex items-center gap-2" data-testid="save-settings-btn"><Save className="w-4 h-4" /> Save Settings</button>
          </div>
        </div>
      )}
      {activeTab === 'shipping' && (
        <div className="bg-white rounded-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">Shipping Settings</h3>
          <div className="space-y-4 max-w-lg">
            <div><label className="block text-sm font-medium mb-1.5">Free Shipping Threshold</label><input type="number" value={settings.free_shipping_threshold} onChange={e => setSettings({ ...settings, free_shipping_threshold: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Standard Shipping</label><input type="number" value={settings.standard_shipping} onChange={e => setSettings({ ...settings, standard_shipping: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Express Shipping</label><input type="number" value={settings.express_shipping} onChange={e => setSettings({ ...settings, express_shipping: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            <button onClick={handleSave} className="bg-red-600 text-white px-6 py-2.5 text-sm font-medium rounded-sm hover:bg-red-700 flex items-center gap-2"><Save className="w-4 h-4" /> Save</button>
          </div>
        </div>
      )}
      {activeTab === 'payment' && (
        <div className="bg-white rounded-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">Payment Gateways</h3>
          <div className="space-y-4">
            {[{ name: 'Stripe', status: 'connected' }, { name: 'PayPal', status: 'connected' }, { name: 'Apple Pay', status: 'not connected' }].map(gw => (
              <div key={gw.name} className="flex items-center justify-between p-4 border border-gray-100 rounded-sm">
                <div><p className="font-medium">{gw.name}</p><p className="text-xs text-gray-500">{gw.status}</p></div>
                <button className={`px-4 py-2 text-sm rounded-sm ${gw.status === 'connected' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{gw.status === 'connected' ? 'Connected' : 'Connect'}</button>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'seo' && (
        <div className="bg-white rounded-sm border border-gray-100 p-6">
          <h3 className="font-semibold text-[#1C1C1E] mb-4">SEO Settings</h3>
          <div className="space-y-4 max-w-lg">
            <div><label className="block text-sm font-medium mb-1.5">Site Title</label><input type="text" defaultValue="Barnsley Window - Premium Windows & Doors" className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Meta Description</label><textarea rows={3} defaultValue="Premium windows and doors for homes across South Yorkshire." className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm" /></div>
            <button onClick={() => toast.success('SEO settings saved')} className="bg-red-600 text-white px-6 py-2.5 text-sm font-medium rounded-sm hover:bg-red-700 flex items-center gap-2"><Save className="w-4 h-4" /> Save</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ SECURITY ============
function SecuritySection() {
  const [logs, setLogs] = useState([]);
  const [backups, setBackups] = useState([]);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/admin/logs?limit=10`),
      axios.get(`${API}/admin/backups`)
    ]).then(([logsRes, backupsRes]) => {
      setLogs(logsRes.data.logs || []);
      setBackups(backupsRes.data.backups || []);
    }).catch(() => {});
  }, []);

  const createBackup = async () => {
    try {
      await axios.post(`${API}/admin/backup`);
      const res = await axios.get(`${API}/admin/backups`);
      setBackups(res.data.backups || []);
      toast.success('Backup created');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6" data-testid="security-section">
      <div className="bg-white rounded-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-[#1C1C1E] mb-4">Security Settings</h3>
        <div className="space-y-3">
          {['Two-Factor Authentication', 'Login Notifications', 'IP Whitelisting'].map((label, i) => (
            <label key={label} className="flex items-center justify-between p-3 border border-gray-200 rounded-sm">
              <span className="text-sm">{label}</span><input type="checkbox" defaultChecked={i === 1} className="accent-red-600" />
            </label>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-[#1C1C1E] mb-4">Activity Logs</h3>
        <div className="space-y-2">
          {logs.map(log => (
            <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-sm text-sm">
              <div><span className="font-medium">{log.admin_id}</span> <span className="text-gray-500">performed</span> <span className="font-medium text-blue-600">{log.action}</span> <span className="text-gray-500">on</span> <span className="font-medium">{log.resource}</span></div>
              <span className="text-xs text-gray-400 whitespace-nowrap ml-4">{log.timestamp?.split('T')[0]}</span>
            </div>
          ))}
          {logs.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No activity logs</p>}
        </div>
      </div>
      <div className="bg-white rounded-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[#1C1C1E]">Backups</h3>
          <button onClick={createBackup} className="bg-red-600 text-white px-4 py-2 text-sm font-medium rounded-sm hover:bg-red-700 flex items-center gap-2" data-testid="create-backup-btn"><Database className="w-4 h-4" /> Create Backup</button>
        </div>
        <div className="space-y-2">
          {backups.map(backup => (
            <div key={backup.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-sm">
              <div className="flex items-center gap-3"><Database className="w-5 h-5 text-gray-400" /><div><p className="text-sm font-medium">{backup.created_at?.split('T')[0] || backup.created_at}</p><p className="text-xs text-gray-500">{backup.size || '45 MB'}</p></div></div>
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-sm">{backup.status}</span>
            </div>
          ))}
          {backups.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No backups yet</p>}
        </div>
      </div>
    </div>
  );
}
