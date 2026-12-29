import { formatFund } from '../../../lib/dashboardFormat';
import { loadAllPages } from '../../../lib/loadAllPages';
import { searchDonations, type Donation, type GetAllDonationsParams } from '../../../services/donations';
import type { Sheet } from '../ExportButton';
import { gatewayName, statusOf } from './filters';

export const loadDonationsForExport = (query: GetAllDonationsParams) => {
  // Stop at this moment, so donations arriving during the export do not shift the pages
  const until = new Date().toISOString();
  const endDate = query.endDate && query.endDate < until ? query.endDate : until;
  return loadAllPages<Donation>(async (page, limit) => {
    const { data, pagination } = await searchDonations({ ...query, endDate, page, limit });
    return { rows: data ?? [], total: pagination?.total ?? 0 };
  });
};

export const donationSheet = (funds: Record<string, string>): Sheet<Donation> => ({
  name: 'Donations',
  columns: [
    { header: 'Date', width: 20, value: (d) => (d.createdAt ? new Date(d.createdAt) : null) },
    { header: 'Donor', width: 26, value: (d) => d.name },
    { header: 'On behalf of', width: 22, value: (d) => d.behalf },
    { header: 'Contact', width: 28, value: (d) => d.contact },
    { header: 'Fund', width: 28, value: (d) => formatFund(d.purpose, funds) },
    { header: 'Amount (BDT)', width: 14, value: (d) => d.amount },
    { header: 'Status', width: 17, value: (d) => `${statusOf(d.status).label}${d.isTest ? ' (test)' : ''}` },
    { header: 'Transaction ID', width: 28, value: (d) => d.tran_id },
    { header: 'Payment gateway', width: 17, value: (d) => d.gateway && gatewayName(d.gateway) },
    { header: 'Gateway transaction ID', width: 28, value: (d) => d.gatewayTrxId },
  ],
});
