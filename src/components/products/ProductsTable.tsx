'use client';

import { Package, Pencil, Star, Trash2 } from 'lucide-react';
import type { AdminProduct } from '@/types/admin';
import EmptyState from '@/components/ui/EmptyState';

interface ProductsTableProps {
  products: AdminProduct[];
  busyId: string | null;
  onToggleStock: (product: AdminProduct) => void;
  onEdit: (product: AdminProduct) => void;
  onDelete: (product: AdminProduct) => void;
}

export default function ProductsTable({
  products,
  busyId,
  onToggleStock,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  if (products.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs">
        <EmptyState
          icon={Package}
          title="No products found"
          description="Adjust your search/filters or click Add Product to create a new listing."
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-5 py-3.5 font-bold">Product</th>
              <th className="px-4 py-3.5 font-bold">Category</th>
              <th className="px-4 py-3.5 font-bold">Price</th>
              <th className="px-4 py-3.5 font-bold">Stock</th>
              <th className="px-5 py-3.5 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product._id} className="hover:bg-gray-50/70">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-brand-mint border border-green-200 overflow-hidden flex items-center justify-center shrink-0">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name.en}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-5 h-5 text-brand-primary" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-gray-900 truncate max-w-xs">
                          {product.name.en}
                        </p>
                        {product.isFeatured && (
                          <Star
                            className="w-3.5 h-3.5 text-brand-amber fill-current shrink-0"
                            aria-label="Featured"
                          />
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{product.brand}</p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <span className="inline-block capitalize text-xs font-bold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg">
                    {product.category.replace('-', ' ')}
                  </span>
                </td>

                <td className="px-4 py-3.5 font-bold text-gray-900 whitespace-nowrap">
                  ₹ {product.price.toLocaleString('en-IN')}
                  <span className="text-xs font-normal text-gray-500">
                    {' '}
                    / {product.unit}
                  </span>
                  {!product.showPrice && (
                    <span className="block text-[10px] font-semibold text-amber-700">
                      Price Hidden
                    </span>
                  )}
                </td>

                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    disabled={busyId === product._id}
                    onClick={() => onToggleStock(product)}
                    className={`text-xs font-bold px-3 py-1 rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
                      product.inStock
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-red-100 text-red-700 hover:bg-red-200'
                    }`}
                  >
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                </td>

                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(product)}
                      className="p-2 rounded-lg text-gray-600 hover:text-brand-dark hover:bg-brand-mint transition-colors cursor-pointer"
                      aria-label={`Edit ${product.name.en}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === product._id}
                      onClick={() => onDelete(product)}
                      className="p-2 rounded-lg text-gray-600 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                      aria-label={`Delete ${product.name.en}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}