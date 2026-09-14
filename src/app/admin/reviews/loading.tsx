export default function ReviewsLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div>
        <div className="h-8 w-56 bg-slate-200 dark:bg-zinc-800 rounded-lg mb-2" />
        <div className="h-4 w-96 bg-slate-100 dark:bg-zinc-800/50 rounded" />
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="h-7 w-48 bg-slate-200 dark:bg-zinc-800 rounded" />
          <div className="h-9 w-64 bg-slate-200 dark:bg-zinc-800 rounded-lg" />
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Comment</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <tr key={i} className="border-b border-slate-50 dark:border-zinc-800/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-zinc-800" />
                        <div className="h-4 w-24 bg-slate-200 dark:bg-zinc-800 rounded" />
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 w-32 bg-slate-200 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 w-12 bg-slate-200 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 w-48 bg-slate-200 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-3 w-20 bg-slate-200 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="h-8 w-8 bg-slate-200 dark:bg-zinc-800 rounded ml-auto" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
