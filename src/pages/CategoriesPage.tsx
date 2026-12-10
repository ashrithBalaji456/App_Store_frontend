import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FolderOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/publicApi';
import { SeoHead } from '../components/SeoHead';
import { EmptyState, ErrorState, LoadingSkeletonGrid } from '../components/StateViews';

export default function CategoriesPage() {
  const categoriesQuery = useQuery({
    queryKey: ['public', 'categories'],
    queryFn: publicApi.getCategories,
  });

  return (
    <div className="space-y-6">
      <SeoHead
        title="Categories"
        description="Browse software categories on Ashrith_Store."
        path="/categories"
      />

      <div className="border-b border-[var(--border-edge)] pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Categories</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Browse published applications grouped by category
        </p>
      </div>

      {categoriesQuery.isLoading ? (
        <LoadingSkeletonGrid count={6} />
      ) : categoriesQuery.isError ? (
        <ErrorState
          message={(categoriesQuery.error as Error).message}
          onRetry={() => categoriesQuery.refetch()}
        />
      ) : (categoriesQuery.data ?? []).length === 0 ? (
        <EmptyState
          title="No categories available"
          description="Categories added by the administrator will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categoriesQuery.data?.map((category) => (
            <Link
              key={category.id}
              to={`/explore?category=${encodeURIComponent(category.slug)}`}
              className="glass-card group flex flex-col justify-between rounded-3xl p-4 sm:p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-xl bg-gradient-to-br from-cyan-500/20 to-indigo-500/25 p-2 text-cyan-700 dark:text-cyan-300">
                      <FolderOpen className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h2 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-cyan-700 dark:group-hover:text-cyan-300">
                      {category.name}
                    </h2>
                  </div>
                  <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                    {category.publishedAppCount}{' '}
                    {category.publishedAppCount === 1 ? 'app' : 'apps'}
                  </span>
                </div>
                {category.description && (
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {category.description}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                Browse category
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
