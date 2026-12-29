'use client';

import ContentList, { type ContentRow } from '../../../components/admin/content/ContentList';
import { formatTaka } from '../../../lib/dashboardFormat';
import { donationCategories } from '../../../services/adminContent';
import type { DonationCategory } from '../../../services/donationCategories';

const list = (amounts?: number[] | null) => (amounts ?? []).map(formatTaka).join(', ');

const amounts = (category: DonationCategory) => {
  if (category.amount?.length) return `Amounts: ${list(category.amount)}`;
  return [category.daily?.length && `Daily: ${list(category.daily)}`, category.monthly?.length && `Monthly: ${list(category.monthly)}`].filter(Boolean).join('. ');
};

const toRow = (category: DonationCategory): ContentRow => ({
  id: category.id ?? '',
  title: category.title,
  subtitle: category.subtitle,
  image: category.thumbnail ?? '',
  meta: amounts(category),
  viewHref: `/donation/${category.slug}`,
  keywords: category.slug,
});

export default function DonationCategoriesPage() {
  return (
    <ContentList
      title="Donation categories"
      description="The funds people can choose to donate to"
      noun={{ one: 'donation category', many: 'donation categories' }}
      path="/dashboard/donation-categories"
      load={donationCategories.list}
      toRow={toRow}
    />
  );
}
