'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ExternalLink, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { API_BASE, setAdminToken, WEBSITE_URL } from '@/lib/adminApi';
import AlertBanner from '@/components/ui/AlertBanner';
import BrandLogo from '@/components/ui/BrandLogo';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@kalbhairavkrishi.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.message || 'Invalid email or password');
      }

      setAdminToken(data.token);
      router.replace('/');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach backend server on port 5000.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-dark via-brand-primary to-brand-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-green-200/30">
        {/* Brand Header */}
        <div className="bg-brand-mint/60 px-7 py-6 text-center border-b border-green-100">
          <BrandLogo variant="login" className="mx-auto mb-3.5 max-w-[260px]" />
          <h1 className="text-lg font-extrabold text-brand-dark">
            Admin Panel Login
          </h1>
          <p className="text-xs font-medium text-gray-600 mt-0.5">
            Sign in to manage products, crop guides, services &amp; enquiries
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          <AlertBanner type="error" message={error} />

          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs font-bold text-gray-700">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="block text-xs font-bold text-gray-700">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>

          <div className="pt-2 text-center">
            <a
              href={WEBSITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-brand-primary"
            >
              <span>Open Public Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}