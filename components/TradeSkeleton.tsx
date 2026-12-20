export function TradeSkeleton() {
  return (
    <div
      className="skeleton-shimmer w-full max-w-sm rounded-2xl border border-border bg-surface p-5 space-y-4"
      role="status"
      aria-label="Loading trade"
    >
      <span className="sr-only">Loading trade…</span>
      <div aria-hidden="true" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="skeleton-shimmer h-4 w-24 rounded bg-surface-high" />
          <div className="skeleton-shimmer h-5 w-14 rounded-full bg-surface-high" />
        </div>
        <div className="skeleton-shimmer h-28 w-full rounded-xl bg-surface-high" />
        <div className="grid grid-cols-3 gap-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="skeleton-shimmer h-3 w-16 rounded bg-surface-high" />
              <div className="skeleton-shimmer h-4 w-12 rounded bg-surface-high" />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-1">
          <div className="skeleton-shimmer h-3 w-20 rounded bg-surface-high" />
          <div className="skeleton-shimmer h-8 w-24 rounded-lg bg-surface-high" />
        </div>
      </div>
    </div>
  );
}

export function PoolListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      className="w-full space-y-2"
      role="status"
      aria-label="Loading pools"
    >
      <span className="sr-only">Loading pools…</span>
      <div aria-hidden="true" className="space-y-2">
        {[...Array(rows)].map((_, i) => (
          <div
            key={i}
            className="skeleton-shimmer flex items-center justify-between rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <div className="skeleton-shimmer h-9 w-9 rounded-full bg-surface-high" />
              <div className="space-y-1.5">
                <div className="skeleton-shimmer h-4 w-28 rounded bg-surface-high" />
                <div className="skeleton-shimmer h-3 w-20 rounded bg-surface-high" />
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="space-y-1.5 text-right">
                <div className="skeleton-shimmer h-3 w-14 rounded bg-surface-high" />
                <div className="skeleton-shimmer h-4 w-16 rounded bg-surface-high" />
              </div>
              <div className="skeleton-shimmer h-8 w-20 rounded-lg bg-surface-high" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsStatsSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div
      className="w-full"
      role="status"
      aria-label="Loading analytics"
    >
      <span className="sr-only">Loading analytics…</span>
      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {[...Array(cards)].map((_, i) => (
          <div
            key={i}
            className="skeleton-shimmer space-y-3 rounded-2xl border border-border bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-3 w-20 rounded bg-surface-high" />
              <div className="skeleton-shimmer h-8 w-8 rounded-lg bg-surface-high" />
            </div>
            <div className="skeleton-shimmer h-7 w-28 rounded bg-surface-high" />
            <div className="skeleton-shimmer h-3 w-16 rounded bg-surface-high" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TransactionHistorySkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      className="w-full space-y-2"
      role="status"
      aria-label="Loading transactions"
    >
      <span className="sr-only">Loading transactions…</span>
      <div aria-hidden="true" className="space-y-2">
        {[...Array(rows)].map((_, i) => (
          <div
            key={i}
            className="skeleton-shimmer flex items-center justify-between rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-center gap-3">
              <div className="skeleton-shimmer h-8 w-8 rounded-full bg-surface-high" />
              <div className="space-y-1.5">
                <div className="skeleton-shimmer h-4 w-32 rounded bg-surface-high" />
                <div className="skeleton-shimmer h-3 w-24 rounded bg-surface-high" />
              </div>
            </div>
            <div className="space-y-1.5 text-right">
              <div className="skeleton-shimmer h-4 w-20 rounded bg-surface-high" />
              <div className="skeleton-shimmer h-3 w-14 rounded bg-surface-high" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
</｜｜DSML｜｜ parameter>
</｜｜DSML｜｜ invoke>
</｜｜DSML｜｜ calls>