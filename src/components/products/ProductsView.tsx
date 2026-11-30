'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import type { AdminProduct } from '@/types/admin';
import { useAdminAuth } from '@/components/layout/AdminGuard';
import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import AlertBanner from '@/components/ui/AlertBanner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ProductsToolbar from './ProductsToolbar';
import ProductsTable from './ProductsTable';
import ProductFormModal from './ProductFormModal';

export default function ProductsView() {
  const { isAuthenticated } = useAdminAuth();

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'out'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '100', sort: 'newest' });
      if (category !== 'all') params.set('category', category);
      if (stockFilter === 'in') params.set('inStock', 'true');
      if (stockFilter === 'out') params.set('inStock', 'false');
      if (search.trim()) params.set('search', search.trim());

      const res = await adminFetch<{ success: boolean; data: AdminProduct[] }>(
        `/api/products?${params.toString()}`
      );
      setProducts(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, category, stockFilter, search]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      fetchProducts();
    }, 250);
    return () => clearTimeout(timer);
  }, [isAuthenticated, fetchProducts]);

  const handleToggleStock = async (product: AdminProduct) => {
    setBusyId(product._id);
    setError('');
    try {
      const res = await adminFetch<{ success: boolean; data: AdminProduct }>(
        `/api/products/${product._id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ inStock: !product.inStock }),
        }
      );
      setProducts((prev) =>
        prev.map((item) => (item._id === product._id ? res.data : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update stock.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;

    setBusyId(deletingProduct._id);
    setError('');
    try {
      await adminFetch(`/api/products/${deletingProduct._id}`, {
        method: 'DELETE',
      });
      setProducts((prev) =>
        prev.filter((item) => item._id !== deletingProduct._id)
      );
      setDeletingProduct(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products Manager"
        subtitle="Add, edit, toggle stock, or remove agricultural inputs across all categories."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-dark text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        }
      />

      <ProductsToolbar
        search={search}
        category={category}
        stockFilter={stockFilter}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onStockFilterChange={setStockFilter}
      />

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading products..." />
      ) : (
        <ProductsTable
          products={products}
          busyId={busyId}
          onToggleStock={handleToggleStock}
          onEdit={(item) => {
            setEditingProduct(item);
            setModalOpen(true);
          }}
          onDelete={setDeletingProduct}
        />
      )}

      {modalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            fetchProducts();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deletingProduct?.name.en}"? This action cannot be undone.`}
        loading={busyId === deletingProduct?._id}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}