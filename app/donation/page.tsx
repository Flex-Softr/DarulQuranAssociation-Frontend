import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import DonationCard from '../../components/donation/DonationCard';
import Container from '../../components/layout/Container';
import ItemGrid from '../../components/ui/ItemGrid';
import Pagination from '../../components/ui/Pagination';
import { DEFAULT_FUNDS } from '../../lib/defaultFunds';
import { buildHref, paginate } from '../../lib/paginate';
import { pageMetadata } from '../../lib/seo';
import { getDonationCategories, toDonationItem } from '../../services/public';

const PER_PAGE = 9;

export const metadata = pageMetadata({
  title: 'দানের তহবিল',
  description: 'আপনার পছন্দের তহবিলে দান করুন: এতিম প্রতিপালন, নলকূপ, ত্রাণ, শিক্ষা ও আরও অনেক খাত।',
  path: '/donation',
});

type Props = { searchParams: Promise<{ page?: string }> };

export default async function DonationCategoriesPage({ searchParams }: Props) {
  const { page } = await searchParams;
  const categories = await getDonationCategories();
  const funds = categories.length > 0 ? categories.map(toDonationItem) : DEFAULT_FUNDS;
  const { items, currentPage, totalPages } = paginate(funds, page, PER_PAGE);

  return (
    <>
      <TranslatablePageHero translationKey="donationCategory" />
      <Container className="py-12 md:py-16">
        <ItemGrid items={items} renderItem={(item) => <DonationCard item={item} />} />
        <Pagination
          className="mt-12"
          currentPage={currentPage}
          totalPages={totalPages}
          makeHref={(p) => buildHref('/donation', { page: p })}
        />
      </Container>
    </>
  );
}
