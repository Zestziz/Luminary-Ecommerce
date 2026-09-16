import React from 'react';
import { getCategories } from '@/app/actions/categories';
import { CategoriesTable } from '@/components/admin/CategoriesTable';

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Categories</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your product categories and hierarchy.</p>
      </div>

      <CategoriesTable initialCategories={categories} />
    </div>
  );
}
