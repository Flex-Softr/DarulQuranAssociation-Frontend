'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import type { ListPage } from '../../lib/loadAllPages';
import { createXlsx, downloadFile, type Cell, type Column } from '../../lib/xlsx';
import { buttonClass } from './ui';

export type Sheet<T> = { name: string; columns: (Column & { value: (row: T) => Cell })[] };

const count = (n: number) => n.toLocaleString('en-IN');

/** Downloads every row matching the current filters, not only the page on screen. */
export default function ExportButton<T>({ sheet, load, noun, disabled }: {
  sheet: Sheet<T>;
  load: () => Promise<ListPage<T>>;
  noun: { one: string; many: string };
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const { rows, total } = await load();
      if (!rows.length) {
        toast.info(`There are no ${noun.many} to export.`);
        return;
      }
      const file = createXlsx(sheet.name, sheet.columns, rows.map((row) => sheet.columns.map((column) => column.value(row))));
      const now = new Date();
      const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
      downloadFile(file, `${sheet.name.toLowerCase().replace(/\s+/g, '-')}-${today}.xlsx`);
      if (rows.length < total) toast.warning(`Exported the latest ${count(rows.length)} of ${count(total)} ${noun.many}. Narrow the filters to get the rest.`);
      else toast.success(`Exported ${count(rows.length)} ${rows.length === 1 ? noun.one : noun.many}.`);
    } catch {
      toast.error('The export did not finish. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" className={buttonClass()} disabled={busy || disabled} onClick={run}>
      <Download aria-hidden className="h-4 w-4" />
      {busy ? 'Exporting…' : 'Export to Excel'}
    </button>
  );
}
