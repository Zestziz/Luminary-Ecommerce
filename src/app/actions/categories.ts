'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { categories, products } from '@/db/schema';
import { eq, sql, count, or } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

const isDbConfigured = () => !!process.env.DATABASE_URL;

function toTitleCase(str: string): string {
  if (!str) return '';
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
  );
}

async function verifyAdmin() {
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    return false;
  }
  const role =
    (sessionClaims?.metadata as any)?.role ||
    (sessionClaims?.publicMetadata as any)?.role ||
    (sessionClaims as any)?.role;
  return role === 'admin';
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export async function getCategories() {
  try {
    if (!isDbConfigured()) {
      return [];
    }

    const allCategories = await db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        createdAt: categories.createdAt,
        productCount: count(products.id),
      })
      .from(categories)
      .leftJoin(
        products,
        or(
          eq(products.categoryId, categories.id),
          sql`LOWER(${products.category}) = LOWER(${categories.name})`
        )
      )
      .groupBy(categories.id, categories.name, categories.slug, categories.createdAt)
      .orderBy(categories.name);

    const dedupedCategories: any[] = [];
    const slugMap = new Map();

    for (const item of allCategories) {
        const titleCasedName = toTitleCase(item.name);
        const slug = item.slug;
        const count = Number(item.productCount || 0);

        if (slugMap.has(slug)) {
            const existing = slugMap.get(slug);
            existing.productCount += count;
        } else {
            const newItem = {
                ...item,
                name: titleCasedName,
                createdAt: item.createdAt.toISOString(),
                productCount: count,
            };
            slugMap.set(slug, newItem);
            dedupedCategories.push(newItem);
        }
    }
    return dedupedCategories;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function createCategory(formData: { name: string }) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return { success: false, error: 'Forbidden: Admin access required.' };
    }

    const name = toTitleCase(formData.name.trim());
    if (!name) {
      return { success: false, error: 'Category name is required.' };
    }

    const slug = generateSlug(name);
    if (!slug) {
      return { success: false, error: 'Invalid category name.' };
    }

    if (!isDbConfigured()) {
      return { success: false, error: 'Database is not configured.' };
    }

    // Check for existing
    const existing = await db.query.categories.findFirst({
      where: eq(categories.slug, slug),
    });

    if (existing) {
      return { success: false, error: 'A category with this name or slug already exists.' };
    }

    const id = `cat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    await db.insert(categories).values({
      id,
      name,
      slug,
    });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/categories');
    return { success: true };
  } catch (error) {
    console.error('Error creating category:', error);
    return { success: false, error: (error as Error).message || 'Failed to create category.' };
  }
}

export async function deleteCategory(categoryId: string) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return { success: false, error: 'Forbidden: Admin access required.' };
    }

    if (!categoryId) {
      return { success: false, error: 'Category ID is required.' };
    }

    if (!isDbConfigured()) {
      return { success: false, error: 'Database is not configured.' };
    }

    await db.delete(categories).where(eq(categories.id, categoryId));

    revalidatePath('/', 'layout');
    revalidatePath('/admin/categories');
    return { success: true };
  } catch (error) {
    console.error('Error deleting category:', error);
    return { success: false, error: (error as Error).message || 'Failed to delete category.' };
  }
}
