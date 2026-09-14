'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { formatCurrency } from '@/utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Search, Plus, Trash2 } from 'lucide-react';
import { AddProductModal } from './AddProductModal';

export function InventoryTable() {
  const { products, updateStock, deleteProduct } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    setDeletingId(id);
    try {
      await deleteProduct(id);
    } catch (err: any) {
      console.error('Failed to delete product:', err);
      alert(`Failed to delete product: ${err.message || 'Database or foreign key conflict'}`);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle>Inventory & Products</CardTitle>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Input
              placeholder="Search products/SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
              containerClassName="w-full sm:w-64"
            />
            <Button onClick={() => setIsAddModalOpen(true)} className="gap-2 flex-shrink-0">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Product</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-slate-50 dark:border-zinc-800/50 hover:bg-slate-50/50 dark:hover:bg-zinc-800/50">
                    <td className="py-3 px-4 flex items-center gap-3">
                      <img src={product.images[0]} alt={product.name} className="w-10 h-10 object-cover rounded-lg" />
                      <span className="font-medium line-clamp-1">{product.name}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{product.sku}</td>
                    <td className="py-3 px-4">{product.category}</td>
                    <td className="py-3 px-4 font-medium">{formatCurrency(product.price)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateStock(product.id, -1)}
                          className="w-6 h-6 rounded bg-slate-100 dark:bg-zinc-800 flex items-center justify-center font-bold"
                        >
                          -
                        </button>
                        <span>{product.stock}</span>
                        <button
                          onClick={() => updateStock(product.id, 1)}
                          className="w-6 h-6 rounded bg-slate-100 dark:bg-zinc-800 flex items-center justify-center font-bold"
                        >
                          +
                        </button>
                        {product.stock === 0 ? (
                          <Badge variant="destructive">Out</Badge>
                        ) : product.stock <= 8 ? (
                          <Badge variant="warning">Low</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        disabled={deletingId === product.id}
                        className={`p-1 ${deletingId === product.id ? 'text-slate-200 dark:text-zinc-700' : 'text-slate-400 hover:text-red-500'}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <AddProductModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </>
  );
}
