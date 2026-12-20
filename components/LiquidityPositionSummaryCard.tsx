'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import TokenArtwork from '@/components/TokenArtwork';

export interface LiquidityPosition {
  id: string;
  tokenA: {
    symbol: string;
    name?: string;
    logoURI?: string;
  };
  tokenB: {
    symbol: string;
    name?: string;
    logoURI?: string;
  };
  depositedA: string;
  depositedB: string;
  currentValueUsd: number;
  unclaimedFeesUsd: number;
}

export interface LiquidityPositionSummaryCardProps {
  positions: LiquidityPosition[];
  loading?: boolean;
  isConnected?: boolean;
  onWithdraw?: (position: LiquidityPosition) => void;
  onAddMore?: (position: LiquidityPosition) => void;
  depositHref?: string;
}

function formatUsd(value: number): string {
  if (!Number.isFinite(value)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatAmount(amount: string): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return amount;
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 6,
  }).format(num);
}

function PositionSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
          <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="h-3 w-40 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="space-y-2">
          <div className="h-3 w-16 animate-pulse rounded bg-muted" />
          <div className="h-4 w-20 animate-pulse rounded bg-muted" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-16 animate-pulse rounded bg-muted" />
          <div className="h-4 w-20 animate-pulse rounded bg-muted" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
          <div className="h-9 w-24 animate-pulse rounded-md bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function LiquidityPositionSummaryCard({
  positions,
  loading = false,
  isConnected = true,
  onWithdraw,
  onAddMore,
  depositHref = '/liquidity/deposit',
}: LiquidityPositionSummaryCardProps) {
  const hasPositions = positions && positions.length > 0;

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <h2 className="text-lg font-semibold">Your Liquidity Positions</h2>
          <p className="text-sm text-muted-foreground">
            Active LP positions and accrued fees
          </p>
        </div>
        {isConnected && hasPositions && !loading && (
          <Button asChild variant="outline" size="sm">
            <Link href={depositHref}>Add Liquidity</Link>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex flex-col gap-3">
            <PositionSkeleton />
            <PositionSkeleton />
          </div>
        ) : !isConnected ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              Connect your wallet to view your liquidity positions.
            </p>
          </div>
        ) : !hasPositions ? (
          <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <div className="space-y-1">
              <p className="text-base font-medium">No active positions</p>
              <p className="text-sm text-muted-foreground">
                Deposit liquidity to start earning fees on your tokens.
              </p>
            </div>
            <Button asChild>
              <Link href={depositHref}>Deposit Liquidity</Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {positions.map((position) => (
              <div
                key={position.id}
                className="flex flex-col gap-4 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    <TokenArtwork
                      token={position.tokenA}
                      size={32}
                      className="rounded-full ring-2 ring-background"
                    />
                    <TokenArtwork
                      token={position.tokenB}
                      size={32}
                      className="rounded-full ring-2 ring-background"
                    />
                  </div>
                  <div>
                    <p className="font-medium">
                      {position.tokenA.symbol} / {position.tokenB.symbol}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatAmount(position.depositedA)} {position.tokenA.symbol}{' '}
                      + {formatAmount(position.depositedB)} {position.tokenB.symbol}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground">Current Value</p>
                    <p className="font-medium">
                      {formatUsd(position.currentValueUsd)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Unclaimed Fees</p>
                    <p className="font-medium text-green-600 dark:text-green-400">
                      {formatUsd(position.unclaimedFeesUsd)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onWithdraw?.(position)}
                    >
                      Withdraw
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onAddMore?.(position)}
                    >
                      Add More
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}