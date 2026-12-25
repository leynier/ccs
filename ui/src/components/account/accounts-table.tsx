/**
 * Accounts Table Component
 * Dashboard parity: Full CRUD for auth profiles
 */

import { useState } from 'react';
import { useReactTable, getCoreRowModel, flexRender, type ColumnDef } from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Box, CheckCheck, MoreHorizontal, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { EditAccountContextDialog } from '@/components/account/edit-account-context-dialog';
import { EditAccountSharedResourcesDialog } from '@/components/account/edit-account-shared-resources-dialog';
import {
  useSetDefaultAccount,
  useDeleteAccount,
  useResetDefaultAccount,
  useUpdateAccountContext,
} from '@/hooks/use-accounts';
import type { AuthAccountRow, SharedGroupSummary } from '@/lib/account-continuity';
import type { PlainCcsLane } from '@/lib/api-client';

interface AccountsTableProps {
  data: AuthAccountRow[];
  defaultAccount: string | null;
  groupSummaries: SharedGroupSummary[];
  plainCcsLane: PlainCcsLane | null;
}

/** Secondary columns yield on narrow screens; their values stay editable from the row menu. */
const COLUMN_CLASS: Record<string, string> = {
  name: 'pl-4',
  last_used: 'max-sm:hidden',
  context: 'max-md:hidden whitespace-normal',
  resources: 'max-lg:hidden whitespace-normal',
  actions: 'pr-3 text-right',
};

export function AccountsTable({
  data,
  defaultAccount,
  groupSummaries,
  plainCcsLane,
}: AccountsTableProps) {
  const { t } = useTranslation();
  const setDefaultMutation = useSetDefaultAccount();
  const deleteMutation = useDeleteAccount();
  const resetDefaultMutation = useResetDefaultAccount();
  const updateContextMutation = useUpdateAccountContext();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [contextTarget, setContextTarget] = useState<AuthAccountRow | null>(null);
  const [resourcesTarget, setResourcesTarget] = useState<AuthAccountRow | null>(null);

  const columns: ColumnDef<AuthAccountRow>[] = [
    {
      accessorKey: 'name',
      header: t('accountsTable.name'),
      cell: ({ row }) => (
        <div
          title={`${t('accountsTable.created')}: ${new Date(row.original.created).toLocaleDateString()}`}
        >
          <p className="flex items-center gap-2">
            <span className="font-medium">{row.original.name}</span>
            {row.original.name === defaultAccount && (
              <Badge variant="secondary">{t('accountsTable.defaultBadge')}</Badge>
            )}
          </p>
          {row.original.type && row.original.type !== 'account' && (
            <p className="text-xs text-muted-foreground">{row.original.type}</p>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'last_used',
      header: t('accountsTable.lastUsed'),
      cell: ({ row }) => {
        if (!row.original.last_used) {
          return <span className="text-muted-foreground">{t('accountsTable.never')}</span>;
        }
        const date = new Date(row.original.last_used);
        return (
          <span className="text-muted-foreground" title={date.toLocaleString()}>
            {formatDistanceToNow(date, { addSuffix: true })}
          </span>
        );
      },
    },
    {
      id: 'context',
      header: t('accountsTable.historySync'),
      cell: ({ row }) => {
        if (row.original.type === 'cliproxy') {
          return <span className="text-muted-foreground">-</span>;
        }

        const isShared = row.original.context_mode === 'shared';
        const isDeeper = row.original.continuity_mode === 'deeper';
        const label = row.original.context_inferred
          ? t('accountsTable.badges.legacy')
          : !isShared
            ? t('accountsTable.badges.isolated')
            : isDeeper
              ? t('accountsTable.badges.deeper')
              : t('accountsTable.badges.shared');

        return (
          <div>
            <p>
              {label}
              {isShared && (
                <span className="text-muted-foreground">
                  {' '}
                  ({row.original.context_group || 'default'})
                </span>
              )}
            </p>
            {(isShared || row.original.context_inferred) && (
              <p
                className={cn(
                  'text-xs',
                  row.original.context_inferred ? 'text-warning' : 'text-muted-foreground'
                )}
              >
                {row.original.context_inferred
                  ? t('accountsTable.legacyReview')
                  : row.original.sameGroupPeerCount > 0
                    ? t('accountsTable.sameGroupPeerCount', {
                        count: row.original.sameGroupPeerCount,
                      })
                    : t('accountsTable.noSameGroupPeer')}
              </p>
            )}
          </div>
        );
      },
    },
    {
      id: 'resources',
      header: t('accountsTable.sharedResources'),
      cell: ({ row }) => {
        if (row.original.type === 'cliproxy') {
          return <span className="text-muted-foreground">-</span>;
        }

        const isShared = (row.original.shared_resource_mode || 'shared') === 'shared';
        return (
          <div>
            <p>
              {isShared
                ? t('accountsPage.resourcesShared')
                : t('accountsPage.resourcesProfileLocal')}
            </p>
            {row.original.shared_resource_inferred && (
              <p className="text-xs text-warning">{t('accountsTable.legacyReview')}</p>
            )}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: () => <span className="sr-only">{t('accountsTable.actions')}</span>,
      cell: ({ row }) => {
        const isDefault = row.original.name === defaultAccount;
        const isPending =
          setDefaultMutation.isPending ||
          deleteMutation.isPending ||
          updateContextMutation.isPending;
        const isCliproxy = row.original.type === 'cliproxy';
        const hasLegacyInference =
          row.original.context_inferred || row.original.continuity_inferred;

        return (
          <div className="flex items-center justify-end gap-1">
            {!isDefault && (
              <Button
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => setDefaultMutation.mutate(row.original.name)}
              >
                {t('accountsTable.setDefault')}
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={isPending}
                  aria-label={t('accountsTable.rowActions', { name: row.original.name })}
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!isCliproxy && (
                  <>
                    <DropdownMenuItem onClick={() => setContextTarget(row.original)}>
                      <Pencil />
                      {t('accountsTable.editSync')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setResourcesTarget(row.original)}>
                      <Box />
                      {t('accountsTable.editResources')}
                    </DropdownMenuItem>
                    {hasLegacyInference && (
                      <DropdownMenuItem
                        title={t('accountsTable.confirmLegacyTitle')}
                        onClick={() =>
                          updateContextMutation.mutate({
                            name: row.original.name,
                            context_mode:
                              row.original.context_mode === 'shared' ? 'shared' : 'isolated',
                            context_group:
                              row.original.context_mode === 'shared'
                                ? row.original.context_group || 'default'
                                : undefined,
                            continuity_mode:
                              row.original.context_mode === 'shared'
                                ? row.original.continuity_mode === 'deeper'
                                  ? 'deeper'
                                  : 'standard'
                                : undefined,
                          })
                        }
                      >
                        <CheckCheck />
                        {t('accountsTable.confirm')}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isDefault}
                  onClick={() => setDeleteTarget(row.original.name)}
                >
                  <Trash2 />
                  {isDefault
                    ? t('accountsTable.cannotDeleteDefault')
                    : t('accountsTable.deleteAccount')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">{t('accountsTable.noAccounts')}</div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        <div className="overflow-hidden rounded-lg border bg-card">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        className={cn('text-xs text-muted-foreground', COLUMN_CLASS[header.id])}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={COLUMN_CLASS[cell.column.id]}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Reset default button */}
        {defaultAccount && (
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => resetDefaultMutation.mutate()}
              disabled={resetDefaultMutation.isPending}
            >
              <RotateCcw />
              {t('accountsTable.resetToDefault')}
            </Button>
          </div>
        )}
      </div>

      {contextTarget && (
        <EditAccountContextDialog
          account={contextTarget}
          groupSummaries={groupSummaries}
          plainCcsLane={plainCcsLane}
          onClose={() => setContextTarget(null)}
        />
      )}

      {resourcesTarget && (
        <EditAccountSharedResourcesDialog
          account={resourcesTarget}
          onClose={() => setResourcesTarget(null)}
        />
      )}

      {/* Delete confirmation dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('accountsTable.deleteDialogTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('accountsTable.deleteDialogDesc', { name: deleteTarget ?? '' })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('accountsTable.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget);
                  setDeleteTarget(null);
                }
              }}
            >
              {t('accountsTable.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
