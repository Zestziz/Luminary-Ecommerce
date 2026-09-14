export default function CouponsLoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="h-8 w-64 bg-slate-200 dark:bg-zinc-800 rounded-lg mb-2" />
          <div className="h-4 w-96 bg-slate-100 dark:bg-zinc-800/50 rounded" />
        </div>
        <div className="h-10 w-36 bg-slate-200 dark:bg-zinc-800 rounded-lg" />
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/50">
                <th className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400">Code</th>
                <th className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400">Discount</th>
                <th className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400">Top Announcement Message</th>
                <th className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400">Status</th>
                <th className="py-3.5 px-4 font-semibold text-slate-500 dark:text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i} className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/50">
                  <td className="py-3.5 px-4">
                    <div className="h-5 w-24 bg-slate-200 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="h-5 w-20 bg-slate-200 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="h-5 w-64 bg-slate-200 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="h-6 w-16 bg-slate-200 dark:bg-zinc-800 rounded-full" />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex gap-2 justify-end">
                      <div className="h-8 w-8 bg-slate-200 dark:bg-zinc-800 rounded" />
                      <div className="h-8 w-8 bg-slate-200 dark:bg-zinc-800 rounded" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
