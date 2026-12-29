import { formatFund } from '../../../lib/dashboardFormat';
import { createXlsx, downloadFile } from '../../../lib/xlsx';
import { searchDonations, type Donation, type GetAllDonationsParams } from '../../../services/donations';
import { gatewayName, statusOf } from './filters';

const PER_REQUEST = 100;
const AT_ONCE = 4;
/** Keeps one export well inside the API's request limit */
const MAX_PAGES = 200;

/** Downloads every donation matching the filters, not only the page on screen. */
export async function exportDonations(query: GetAllDonationsParams, funds: Record<string, string>) {
  // Stop at this moment, so donations arriving during the export do not shift the pages
  const until = new Date().toISOString();
  const endDate = query.endDate && query.endDate < until ? query.endDate : until;
  const load = (page: number) => searchDonations({ ...query, endDate, page, limit: PER_REQUEST });

  const first = await load(1);
  const total = first.pagination?.total ?? 0;
  const pages = Math.min(first.pagination?.totalPages ?? 1, MAX_PAGES);
  const donations: Donation[] = [...(first.data ?? [])];
  for (let page = 2; page <= pages; page += AT_ONCE) {
    const batch = Array.from({ length: Math.min(AT_ONCE, pages - page + 1) }, (_, i) => load(page + i));
    for (const response of await Promise.all(batch)) donations.push(...(response.data ?? []));
  }

  if (donations.length) {
    const file = createXlsx(
      'Donations',
      [
        { header: 'Date', width: 20 },
        { header: 'Donor', width: 26 },
        { header: 'On behalf of', width: 22 },
        { header: 'Contact', width: 28 },
        { header: 'Fund', width: 28 },
        { header: 'Amount (BDT)', width: 14 },
        { header: 'Status', width: 17 },
        { header: 'Transaction ID', width: 28 },
        { header: 'Payment gateway', width: 17 },
        { header: 'Gateway transaction ID', width: 28 },
      ],
      donations.map((d) => [
        d.createdAt ? new Date(d.createdAt) : null,
        d.name,
        d.behalf,
        d.contact,
        formatFund(d.purpose, funds),
        d.amount,
        `${statusOf(d.status).label}${d.isTest ? ' (test)' : ''}`,
        d.tran_id,
        d.gateway && gatewayName(d.gateway),
        d.gatewayTrxId,
      ])
    );
    const now = new Date();
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    downloadFile(file, `donations-${today}.xlsx`);
  }
  return { exported: donations.length, total };
}
