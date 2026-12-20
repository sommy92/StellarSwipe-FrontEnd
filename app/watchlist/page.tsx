'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import TokenArtwork from '@/components/TokenArtwork';
import { useWatchlist, type WatchlistPair } from '@/lib/watchlist';

interface PairPrice {
  price: number | null;
  change24h: number | null;
  loading: boolean;
  error: boolean;
}

const formatPrice = (price: number | null): string => {
  if (price === null || Number.isNaN(price)) return '—';
  if (price >= 1) {
    return `$${price.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `$${price.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  })}`;
};

const formatChange = (change: number | null): string => {
  if (change === null || Number.isNaN(change)) return '—';
  const sign = change > 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}%`;
};

const changeColor = (change: number | null): string => {
  if (change === null || Number.isNaN(change)) return 'text-gray-400';
  if (change > 0) return 'text-green-500';
  if (change < 0) return 'text-red-500';
  return 'text-gray-400';
};

export default function WatchlistPage() {
  const { pairs, removePair, hydrated } = useWatchlist();
  const [prices, setPrices] = useState<Record<string, PairPrice>>({});

  const pairKeys = useMemo(
    () => pairs.map((p) => `${p.base}-${p.quote}`),
    [pairs]
  );

  useEffect(() => {
    if (!hydrated || pairs.length === 0) return;

    let cancelled = false;

    const initial: Record<string, PairPrice> = {};
    for (const key of pairKeys) {
      initial[key] = { price: null, change24h: null, loading: true, error: false };
    }
    setPrices((prev) => ({ ...prev, ...initial }));

    const fetchAll = async () => {
      await Promise.all(
        pairs.map(async (pair) => {
          const key = `${pair.base}-${pair.quote}`;
          try {
            const res = await fetch(
              `/api/prices?base=${encodeURIComponent(pair.base)}&quote=${encodeURIComponent(pair.quote)}`
            );
            if (!res.ok) throw new Error('Failed to fetch price');
            const data = await res.json();
            if (cancelled) return;
            setPrices((prev) => ({
              ...prev,
              [key]: {
                price: typeof data.price === 'number' ? data.price : null,
                change24h:
                  typeof data.change24h === 'number' ? data.change24h : null,
                loading: false,
                error: false,
              },
            }));
          } catch {
            if (cancelled) return;
            setPrices((prev) => ({
              ...prev,
              [key]: { price: null, change24h: null, loading: false, error: true },
            }));
          }
        })
      );
    };

    fetchAll();

    return () => {
      cancelled = true;
    };
  }, [hydrated, pairs, pairKeys]);

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="mb-6 text-2xl font-bold">Watchlist</h1>
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800"
            />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Watchlist</h1>
        {pairs.length > 0 && (
          <span className="text-sm text-gray-500">
            {pairs.length} {pairs.length === 1 ? 'pair' : 'pairs'}
          </span>
        )}
      </div>

      {pairs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 px-6 py-16 text-center dark:border-gray-700">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            className="mb-4 h-12 w-12 text-gray-400"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
            />
          </svg>
          <h2 className="mb-2 text-lg font-semibold">No favorites yet</h2>
          <p className="mb-6 max-w-md text-sm text-gray-500">
            Star token pairs from the swap interface or token search to keep an
            eye on their prices here.
          </p>
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Go to Swap
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
          {pairs.map((pair: WatchlistPair) => {
            const key = `${pair.base}-${pair.quote}`;
            const quote = prices[key];
            const loading = !quote || quote.loading;
            const change = quote?.change24h ?? null;

            return (
              <li
                key={key}
                className="flex items-center justify-between gap-4 px-4 py-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex -space-x-2">
                    <TokenArtwork
                      symbol={pair.base}
                      className="h-8 w-8 rounded-full ring-2 ring-white dark:ring-gray-900"
                    />
                    <TokenArtwork
                      symbol={pair.quote}
                      className="h-8 w-8 rounded-full ring-2 ring-white dark:ring-gray-900"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {pair.base}/{pair.quote}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {pair.base} · {pair.quote}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    {loading ? (
                      <div className="h-5 w-20 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
                    ) : quote?.error ? (
                      <span className="text-sm text-gray-400">Unavailable</span>
                    ) : (
                      <p className="font-medium tabular-nums">
                        {formatPrice(quote?.price ?? null)}
                      </p>
                    )}
                    {!loading && !quote?.error && (
                      <p
                        className={`text-sm tabular-nums ${changeColor(change)}`}
                      >
                        {formatChange(change)}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removePair(pair)}
                    aria-label={`Remove ${pair.base}/${pair.quote} from watchlist`}
                    className="rounded p-1 text-gray-400 hover:text-red-500"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}