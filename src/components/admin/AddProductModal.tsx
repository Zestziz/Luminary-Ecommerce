'use client';
import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/mockData';

export function AddProductModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { addProduct, categories } = useStore();
  const availableCategories = categories && categories.length > 0 ? categories : CATEGORIES;
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(availableCategories[0]?.name || 'Electronics');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({
      name,
      sku,
      category,
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      images: [imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop'],
      description,
      rating: 5,
      reviewCount: 0,
      tags: [],
      isFeatured: false,
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Product">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-500">Name</label>
          <Input required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-500">SKU</label>
            <Input required value={sku} onChange={(e) => setSku(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
            >
              {availableCategories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-500">Price</label>
            <Input type="number" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Stock</label>
            <Input type="number" required value={stock} onChange={(e) => setStock(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500">Image</label>
          {imageUrl ? (
            <div className="relative mt-1 w-24 h-24 rounded-lg overflow-hidden border border-slate-200 dark:border-zinc-800 group">
              <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-black/50 text-white flex items-center justify-center text-xs font-medium transition-opacity"
              >
                Remove
              </button>
            </div>
          ) : (
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    const result = event.target?.result;
                    if (typeof result === 'string') {
                      setImageUrl(result);
                    }
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="mt-1 block w-full text-sm text-slate-500 dark:text-slate-400
                file:mr-4 file:py-2 file:px-4
                file:rounded-lg file:border-0
                file:text-sm file:font-medium
                file:bg-slate-100 file:text-slate-900 hover:file:bg-slate-200
                dark:file:bg-zinc-800 dark:file:text-slate-100 dark:hover:file:bg-zinc-700
                transition-colors cursor-pointer"
            />
          )}
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm"
            rows={3}
          />
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit">Create Product</Button>
        </div>
      </form>
    </Modal>
  );
}
