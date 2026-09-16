'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createCategory, deleteCategory } from '@/app/actions/categories';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Plus, Trash2 } from 'lucide-react';

export function CategoriesTable({ initialCategories }: { initialCategories: any[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [newCatName, setNewCatName] = useState('');

  const handleCreate = async () => {
    const res = await createCategory({ name: newCatName });
    if (res.success) {
      setIsAddModalOpen(false);
      setNewCatName('');
      router.refresh();
      // In a real app we might re-fetch data or update state
    } else {
      alert(res.error);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    setDeletingId(id);
    const res = await deleteCategory(id);
    setDeletingId(null);
    if (!res.success) alert(res.error);
    else router.refresh();
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Categories ({categories.length})</CardTitle>
          <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Create Category
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-sm text-slate-400">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Products</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id} className="border-b text-sm">
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{c.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{c.slug}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{c.productCount}</td>
                    <td className="py-3 px-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(c.id, c.name)}
                        isLoading={deletingId === c.id}
                        className="text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Category"
      >
        <div className="space-y-4 mt-4">
          <Input placeholder="Category Name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
          <Button onClick={handleCreate} className="w-full">Create</Button>
        </div>
      </Modal>
    </>
  );
}
