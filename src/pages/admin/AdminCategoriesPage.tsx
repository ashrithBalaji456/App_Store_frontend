import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { adminApi } from '../../api/adminApi';
import { SeoHead } from '../../components/SeoHead';
import { ErrorState } from '../../components/StateViews';
import { useToast } from '../../context/ToastContext';
import type { CategoryResponse } from '../../types/api';

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState<CategoryResponse | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [error, setError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: adminApi.listCategories,
  });

  const resetForm = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setDisplayOrder('0');
    setError(null);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || undefined,
        description: description.trim() || undefined,
        displayOrder: Number(displayOrder) || 0,
      };
      return editing
        ? adminApi.updateCategory(editing.id, payload)
        : adminApi.createCategory(payload);
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'categories'] });
      toast.success(editing ? 'Category updated' : 'Category created', saved.name);
      resetForm();
    },
    onError: (err) => {
      const msg = (err as Error).message;
      setError(msg);
      toast.error('Category save failed', msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      queryClient.invalidateQueries({ queryKey: ['public', 'categories'] });
      toast.success('Category deleted');
    },
    onError: (err) => {
      const msg = (err as Error).message;
      setError(msg);
      toast.error('Category delete failed', msg);
    },
  });

  const startEdit = (cat: CategoryResponse) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? '');
    setDisplayOrder(String(cat.displayOrder));
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    saveMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Manage Categories" description="Admin category management" path="/admin/categories" />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Categories</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Organize applications across storefront categories
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="glass-panel space-y-4 rounded-2xl p-5 lg:col-span-1"
        >
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {editing ? `Edit: ${editing.name}` : 'Create Category'}
          </h2>

          {error && (
            <div className="rounded-xl border border-rose-300/60 bg-rose-50/80 px-3 py-2 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input mt-1 h-9 w-full rounded-xl px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Slug (optional)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated-from-name"
              className="glass-input mt-1 h-9 w-full rounded-xl px-3 font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input mt-1 w-full rounded-xl p-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Display Order
            </label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="glass-input mt-1 h-9 w-full rounded-xl px-3 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="liquid-btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              {saveMutation.isPending ? 'Saving...' : editing ? 'Save Changes' : 'Add Category'}
            </button>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="liquid-btn-secondary rounded-xl px-3 py-2 text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="glass-panel overflow-hidden rounded-2xl lg:col-span-2">
          {categoriesQuery.isError ? (
            <div className="p-5">
              <ErrorState
                message={(categoriesQuery.error as Error).message}
                onRetry={() => categoriesQuery.refetch()}
              />
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-edge)]">
              {(categoriesQuery.data ?? []).map((cat) => (
                <div key={cat.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{cat.name}</span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">/{cat.slug}</span>
                      <span className="rounded-lg bg-[var(--bg-subtle)] px-1.5 py-0.5 text-xs text-[var(--text-secondary)]">
                        {cat.publishedAppCount} published
                      </span>
                    </div>
                    {cat.description && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{cat.description}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="liquid-btn-secondary rounded-lg px-2.5 py-1 text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete category "${cat.name}"?`)) {
                          deleteMutation.mutate(cat.id);
                        }
                      }}
                      className="liquid-btn-secondary rounded-lg p-1.5 text-[var(--text-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
