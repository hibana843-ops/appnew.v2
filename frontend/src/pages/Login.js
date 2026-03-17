import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name, email, password, phone);
        toast.success('Account created!');
        navigate('/');
      } else {
        const userData = await login(email, password);
        toast.success('Welcome back!');
        navigate(userData.role === 'admin' ? '/admin' : '/');
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Something went wrong';
      toast.error(msg);
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen pt-24 lg:pt-32 bg-gray-50 flex items-start justify-center">
      <div className="container mx-auto px-4 max-w-md py-12">
        <div className="bg-white rounded-sm p-8 border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-red-600 flex items-center justify-center rounded-sm mx-auto mb-4">
              <span className="text-white font-serif text-lg font-bold">B</span>
            </div>
            <h1 className="text-2xl text-[#1C1C1E] font-serif" data-testid="login-title">
              {isRegister ? 'Create Account' : 'Sign In'}
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              {isRegister ? 'Join Barnsley Window today' : 'Welcome back to Barnsley Window'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="login-form">
            {isRegister && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                    placeholder="John Smith"
                    data-testid="register-name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                    placeholder="07700 900123"
                    data-testid="register-phone"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none"
                placeholder="you@example.com"
                data-testid="login-email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-red-600 outline-none pr-10"
                  placeholder="Enter your password"
                  data-testid="login-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-red-600 text-white py-3 font-semibold text-sm uppercase tracking-wider hover:bg-red-700 transition-colors rounded-sm disabled:opacity-50"
              data-testid="login-submit"
            >
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-red-600 font-semibold hover:underline"
              data-testid="toggle-auth-mode"
            >
              {isRegister ? 'Sign In' : 'Create one'}
            </button>
          </p>

          <div className="mt-6 p-3 bg-gray-50 rounded-sm text-xs text-gray-500" data-testid="demo-accounts-info">
            <p className="font-medium text-gray-700 mb-1">Demo Accounts:</p>
            <p>Admin: admin@barnsleywindow.co.uk / admin123</p>
            <p>Customer: james@example.com / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
