'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { Product } from '@/types/ecommerce';
import { Button } from '@/components/ui/Button';
import { ShoppingBag } from 'lucide-react';
import { cn } from '@/utils/cn';

export function AddToCartButton({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Button
      onClick={handleAdd}
      disabled={product.stock === 0}
      className={cn(
        'w-full py-4 text-base font-semibold transition-all duration-300',
        added && 'bg-emerald-600 hover:bg-emerald-600 dark:bg-emerald-600'
      )}
    >
      <ShoppingBag className="w-5 h-5 mr-2" />
      {added ? 'Added to Bag!' : product.stock === 0 ? 'Out of Stock' : 'Add to Bag'}
    </Button>
  );
}
