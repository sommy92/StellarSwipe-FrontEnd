import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWallet } from './useWallet';

export interface LiquidityPositionToken {
  address: string;
  symbol: string;
  name?: string;
  decimals: number;
  logoUrl?: string;
}

export interface LiquidityPosition {
  id: string;
  pairAddress: string;
  token0: LiquidityPositionToken;
  token1: LiquidityPositionToken;
  /** Amount of token0 deposited, in human-readable units */
  deposited0: string;
  /** Amount of token1 deposited, in human-readable units */
  deposited1: string;
  /** Current USD value of the position */
  currentUsdValue: number;
  /** Unclaimed fees for token0, in human-readable units */
  unclaimedFees0: string;
  /** Unclaimed fees for token1, in human-readable units */
  unclaimedFees1: string;
  /** USD value of unclaimed fees, when available */
  unclaimedFeesUsdValue?: number;
  /** Share of the pool owned by this position, as a percentage */
  poolShare?: number;
  /** Whether the position is staked in a farm/gauge */
  staked?: boolean;
}

export interface UseLiquidityPositionsResult {
  positions: LiquidityPosition[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  hasPositions: boolean;
  totalUsdValue: number;
  totalUnclaimedFeesUsdValue: number;
}

interface RawPositionResponse {
  positions?: LiquidityPosition[];
}

const POSITIONS_ENDPOINT = '/api/liquidity/positions';

async function fetchPositionsForAddress(
  address: string,
  signal?: AbortSignal,
): Promise<LiquidityPosition[]> {
  const url = `${POSITIONS_ENDPOINT}?address=${encodeURIComponent(address)}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch liquidity positions (${response.status})`);
  }

  const data = (await response.json()) as RawPositionResponse | LiquidityPosition[];

  if (Array.isArray(data)) {
    return data;
  }

  return Array.isArray(data?.positions) ? data.positions : [];
}

export function useLiquidityPositions(): UseLiquidityPositionsResult {
  const { address, isConnected } = useWallet();

  const [positions, setPositions] = useState<LiquidityPosition[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef<number>(0);
  const hasLoadedRef = useRef<boolean>(false);

  const load = useCallback(
    async (options: { isRefresh?: boolean } = {}) => {
      const { isRefresh = false } = options;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const requestId = ++requestIdRef.current;

      if (!isConnected || !address) {
        setPositions([]);
        setError(null);
        setIsLoading(false);
        setIsRefreshing(false);
        hasLoadedRef.current = false;
        return;
      }

      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const result = await fetchPositionsForAddress(address, controller.signal);

        if (requestId !== requestIdRef.current || controller.signal.aborted) {
          return;
        }

        setPositions(result);
        hasLoadedRef.current = true;
      } catch (err) {
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return;
        }

        const normalizedError =
          err instanceof Error ? err : new Error('Failed to fetch liquidity positions');
        setError(normalizedError);
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [address, isConnected],
  );

  // Re-run whenever the connected wallet address changes.
  useEffect(() => {
    void load();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [load]);

  const refresh = useCallback(async () => {
    await load({ isRefresh: true });
  }, [load]);

  const { totalUsdValue, totalUnclaimedFeesUsdValue } = useMemo(() => {
    let totalValue = 0;
    let totalFees = 0;

    for (const position of positions) {
      if (Number.isFinite(position.currentUsdValue)) {
        totalValue += position.currentUsdValue;
      }
      if (
        typeof position.unclaimedFeesUsdValue === 'number' &&
        Number.isFinite(position.unclaimedFeesUsdValue)
      ) {
        totalFees += position.unclaimedFeesUsdValue;
      }
    }

    return {
      totalUsdValue: totalValue,
      totalUnclaimedFeesUsdValue: totalFees,
    };
  }, [positions]);

  return {
    positions,
    isLoading,
    isRefreshing,
    error,
    refresh,
    hasPositions: positions.length > 0,
    totalUsdValue,
    totalUnclaimedFeesUsdValue,
  };
}

export default useLiquidityPositions;