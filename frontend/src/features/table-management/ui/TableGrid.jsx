import React from 'react';
import { LayoutGrid } from 'lucide-react';
import { EmptyState } from '@shared/ui';
import { resolveTableServiceRequestSummary } from '../lib/tableBoardFilters.js';
import CompactTableTile from './CompactTableTile.jsx';
import TableCard from './TableCard';

const TableGrid = ({
  tables,
  orders = [],
  nowMs,
  viewMode = 'detail',
  onAction,
  onSelectCompactTable,
  userRole,
  serviceRequestsByTable = {},
  onOpenServiceRequests,
  emptyMessage = 'Chưa có bàn nào hoặc không tìm thấy bàn phù hợp.',
}) => {
  if (tables.length === 0) {
    return <EmptyState icon={LayoutGrid} message={emptyMessage} />;
  }

  if (viewMode === 'compact') {
    return (
      <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {tables.map((table) => {
          const tableOrder = Array.isArray(orders)
            ? orders.find((o) => o.table?.id === table.id)
            : orders[table.id];
          const serviceRequestSummary = resolveTableServiceRequestSummary(
            table,
            serviceRequestsByTable,
          );

          return (
            <CompactTableTile
              key={table.id}
              table={table}
              order={tableOrder}
              nowMs={nowMs}
              serviceRequestSummary={serviceRequestSummary}
              onSelect={() => onSelectCompactTable?.({ table, order: tableOrder })}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {tables.map((table) => {
        const tableOrder = Array.isArray(orders)
          ? orders.find((o) => o.table?.id === table.id)
          : orders[table.id];
        const serviceRequestSummary = resolveTableServiceRequestSummary(
          table,
          serviceRequestsByTable,
        );

        return (
          <TableCard
            key={table.id}
            table={table}
            order={tableOrder}
            nowMs={nowMs}
            onDetail={() => onAction({ type: 'DETAIL', table, order: tableOrder })}
            onAddItems={() => onAction({ type: 'ADD_ITEM', table })}
            onPay={() => onAction({ type: 'PAY', table, order: tableOrder })}
            onCloseEmpty={() => onAction({ type: 'CLOSE_EMPTY', table })}
            onMerge={() => onAction({ type: 'MERGE', table })}
            onEdit={() => onAction({ type: 'EDIT', table })}
            onDelete={() => onAction({ type: 'DELETE', table })}
            userRole={userRole}
            serviceRequestSummary={serviceRequestSummary}
            onOpenServiceRequests={
              onOpenServiceRequests ? () => onOpenServiceRequests(table.id) : undefined
            }
          />
        );
      })}
    </div>
  );
};

export default TableGrid;
