import React, { useContext } from 'react';
import { TableRow, TableCell, TableContext } from './Table';

export interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ className = 'h-4 w-full', lines = 1 }) => {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`bg-slate-200 rounded animate-pulse ${className}`}
        />
      ))}
    </div>
  );
};

export interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({ columns, rows = 5 }) => {
  const isInTable = useContext(TableContext);

  const rowsContent = (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <TableRow key={`skeleton-row-${rIdx}`} className="animate-pulse">
          {Array.from({ length: columns }).map((_, cIdx) => (
            <TableCell key={`skeleton-cell-${rIdx}-${cIdx}`}>
              <div
                className={`h-4 bg-slate-200 rounded ${
                  cIdx === 0 ? 'w-20' : cIdx === 1 ? 'w-36' : 'w-24'
                }`}
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );

  if (isInTable) {
    return rowsContent;
  }

  return (
    <div className="relative w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full caption-bottom text-sm text-left border-collapse">
        <tbody className="divide-y divide-slate-200 bg-white">
          {rowsContent}
        </tbody>
      </table>
    </div>
  );
};
