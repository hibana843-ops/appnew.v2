import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Package, MapPin, Settings, LogOut, ChevronRight, Edit2, Save, X, ShoppingBag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from '../contexts/LanguageContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { toast } from 'sonner';
import axios from 'axios';

const ACCOUNT_TEXTS = [
  'My Account', 'Profile', 'Orders', 'Addresses', 'Settings', 'Logout',
  'Edit Profile', 'Save Changes', 'Cancel', 'Personal Information',
  'Full Name', 'Email Address', 'Phone Number', 'Member Since',
  'Order History', 'No orders yet', 'Start shopping to see your orders here',
  'Shop Now', 'Order', 'Status', 'Total', 'Date', 'View Details',
  'Saved Addresses', 'No addresses saved', 'Add Address',
  'Account Settings', 'Language', 'Currency', 'Notifications',
  'Email notifications', 'SMS notifications', 'Promotional emails'
];

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Account() {
  const { user, logout, updateProfile, isAuthenticated, loading } = useAuth();
  const { t } = useTranslation(ACCOUNT_TEXTS);
  const { formatPrice, currency, setCurrency, currencies } = useCurrency();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    promo: true
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'orders' && isAuthenticated) {
      fetchOrders();
    }
  }, [activeTab, isAuthenticated]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      // In a real app, this would fetch user's orders
      // For now, we'll simulate with empty or sample data
      const res = await axios.get(`${API}/admin/orders`).catch(() => ({ data: { orders: [] } }));
      // Filter orders by user ID (in real app, backend would do this)
      const userOrders = res.data.orders?.filter(o => o.userId === user?.id) || [];
      setOrders(userOrders);
    } catch {
      setOrders([]);
    }
    setLoadingOrders(false);
  };

  const handleSaveProfile = async () => {
    try {
      // In real app, this would call backend to update user
      updateProfile(profileForm);
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  // Redirect if not authenticated
  if (!loading && !isAuthenticated) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  const tabs = [
    { id: 'profile', label: t['Profile'] || 'Profile', icon: User },
    { id: 'orders', label: t['Orders'] || 'Orders', icon: Package },
    { id: 'addresses', label: t['Addresses'] || 'Addresses', icon: MapPin },
    { id: 'settings', label: t['Settings'] || 'Settings', icon: Settings }
  ];

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'shipped': return 'bg-blue-100 text-blue-700';
      case 'processing': return 'bg-yellow-100 text-yellow-700';
      case 'pending': return 'bg-gray-100 text-gray-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl text-[#1C1C1E] font-serif mb-8" data-testid="account-title">
          {t['My Account'] || 'My Account'}
        </h1>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-sm border border-gray-100 overflow-hidden">
              {/* User info */}
              <div className="p-6 border-b border-gray-100">
                <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mb-3">
                  <span className="text-white text-2xl font-serif font-bold">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
                <h2 className="font-semibold text-[#1C1C1E]" data-testid="account-username">{user?.name}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
                {user?.role === 'admin' && (
                  <span className="inline-block mt-2 px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">Admin</span>
                )}
              </div>

              {/* Navigation */}
              <nav className="p-2">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-sm text-left transition-colors ${
                      activeTab === tab.id ? 'bg-red-50 text-red-600' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                    data-testid={`tab-${tab.id}`}
                  >
                    <span className="flex items-center gap-3">
                      <tab.icon className="w-5 h-5" />
                      {tab.label}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ))}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-sm text-left text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors mt-2 border-t border-gray-100"
                  data-testid="logout-btn"
                >
                  <LogOut className="w-5 h-5" />
                  {t['Logout'] || 'Logout'}
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-[#1C1C1E]">
                    {t['Personal Information'] || 'Personal Information'}
                  </h2>
                  {!editing ? (
                    <button
                      onClick={() => setEditing(true)}
                      className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
                      data-testid="edit-profile-btn"
                    >
                      <Edit2 className="w-4 h-4" /> {t['Edit Profile'] || 'Edit'}
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditing(false)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
                      >
                        <X className="w-4 h-4" /> {t['Cancel'] || 'Cancel'}
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-600 text-white rounded-sm hover:bg-red-700"
                        data-testid="save-profile-btn"
                      >
                        <Save className="w-4 h-4" /> {t['Save Changes'] || 'Save'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">
                      {t['Full Name'] || 'Full Name'}
                    </label>
                    {editing ? (
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        data-testid="profile-name-input"
                      />
                    ) : (
                      <p className="text-[#1C1C1E] py-3">{user?.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">
                      {t['Email Address'] || 'Email Address'}
                    </label>
                    {editing ? (
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        data-testid="profile-email-input"
                      />
                    ) : (
                      <p className="text-[#1C1C1E] py-3">{user?.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">
                      {t['Phone Number'] || 'Phone Number'}
                    </label>
                    {editing ? (
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                        data-testid="profile-phone-input"
                      />
                    ) : (
                      <p className="text-[#1C1C1E] py-3">{user?.phone || '-'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">
                      {t['Member Since'] || 'Member Since'}
                    </label>
                    <p className="text-[#1C1C1E] py-3">{user?.joinDate || 'N/A'}</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-100">
                  <div className="text-center p-4 bg-gray-50 rounded-sm">
                    <p className="text-2xl font-bold text-[#1C1C1E]">{user?.orderCount || 0}</p>
                    <p className="text-sm text-gray-500">Orders</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-sm">
                    <p className="text-2xl font-bold text-[#1C1C1E]">{formatPrice(user?.totalSpent || 0)}</p>
                    <p className="text-sm text-gray-500">Total Spent</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-sm">
                    <p className="text-2xl font-bold text-[#1C1C1E]">0</p>
                    <p className="text-sm text-gray-500">Wishlist</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-sm">
                    <p className="text-2xl font-bold text-[#1C1C1E]">0</p>
                    <p className="text-sm text-gray-500">Reviews</p>
                  </div>
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-sm border border-gray-100 p-6">
                <h2 className="text-xl font-semibold text-[#1C1C1E] mb-6">
                  {t['Order History'] || 'Order History'}
                </h2>

                {loadingOrders ? (
                  <div className="text-center py-12">
                    <div className="text-gray-500">Loading orders...</div>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">{t['No orders yet'] || 'No orders yet'}</p>
                    <p className="text-sm text-gray-400 mb-6">
                      {t['Start shopping to see your orders here'] || 'Start shopping to see your orders here'}
                    </p>
                    <a
                      href="/windows"
                      className="inline-block bg-red-600 text-white px-6 py-3 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm"
                      data-testid="shop-now-btn"
                    >
                      {t['Shop Now'] || 'Shop Now'}
                    </a>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="border border-gray-100 rounded-sm p-4 hover:shadow-sm transition-shadow">
                        <div className="flex items-center justify-between flex-wrap gap-4">
                          <div>
                            <p className="font-semibold text-[#1C1C1E]">{order.id}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                            <span className="font-semibold">{formatPrice(order.total)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="bg-white rounded-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-[#1C1C1E]">
                    {t['Saved Addresses'] || 'Saved Addresses'}
                  </h2>
                  <button className="flex items-center gap-2 text-sm bg-red-600 text-white px-4 py-2 rounded-sm hover:bg-red-700">
                    + {t['Add Address'] || 'Add Address'}
                  </button>
                </div>

                <div className="text-center py-12">
                  <MapPin className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-500">{t['No addresses saved'] || 'No addresses saved'}</p>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-sm border border-gray-100 p-6">
                <h2 className="text-xl font-semibold text-[#1C1C1E] mb-6">
                  {t['Account Settings'] || 'Account Settings'}
                </h2>

                <div className="space-y-6">
                  {/* Currency */}
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">
                      {t['Currency'] || 'Currency'}
                    </label>
                    <select
                      value={currency}
                      onChange={e => setCurrency(e.target.value)}
                      className="w-full max-w-xs px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                      data-testid="currency-select"
                    >
                      {currencies.map(c => (
                        <option key={c.code} value={c.code}>
                          {c.symbol} {c.code} - {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Notifications */}
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-3">
                      {t['Notifications'] || 'Notifications'}
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.email}
                          onChange={e => setNotifications({ ...notifications, email: e.target.checked })}
                          className="w-4 h-4 accent-red-600"
                        />
                        <span className="text-sm">{t['Email notifications'] || 'Email notifications'}</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.sms}
                          onChange={e => setNotifications({ ...notifications, sms: e.target.checked })}
                          className="w-4 h-4 accent-red-600"
                        />
                        <span className="text-sm">{t['SMS notifications'] || 'SMS notifications'}</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notifications.promo}
                          onChange={e => setNotifications({ ...notifications, promo: e.target.checked })}
                          className="w-4 h-4 accent-red-600"
                        />
                        <span className="text-sm">{t['Promotional emails'] || 'Promotional emails'}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
