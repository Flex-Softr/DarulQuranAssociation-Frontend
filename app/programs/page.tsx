import ActivityCard from '../../components/activity/ActivityCard';
import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import Container from '../../components/layout/Container';
import ItemGrid from '../../components/ui/ItemGrid';
import Pagination from '../../components/ui/Pagination';
import SearchForm from '../../components/ui/SearchForm';
import { buildHref, matchesSearch, paginate } from '../../lib/paginate';
import { pageMetadata } from '../../lib/seo';
import { getPrograms, toActivityItem } from '../../services/public';

const PER_PAGE = 9;

export const metadata = pageMetadata({
  title: 'কর্মসূচিসমূহ',
  description: 'দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশনের শিক্ষা, সেবা ও দাওয়াহ কর্মসূচিসমূহ।',
  path: '/programs',
});

type Props = { searchParams: Promise<{ page?: string; q?: string }> };

export default async function ProgramsPage({ searchParams }: Props) {
  const { page, q } = await searchParams;
  const programs = (await getPrograms()).filter((p) => matchesSearch(q, p.title, p.subtitle, p.description, p.area));
  const { items, currentPage, totalPages } = paginate(programs.map(toActivityItem), page, PER_PAGE);

  return (
    <>
      <TranslatablePageHero translationKey="programsArchive" />
      <Container className="py-12 md:py-16">
        <SearchForm action="/programs" defaultValue={q} />
        <ItemGrid items={items} filtered={Boolean(q)} renderItem={(item) => <ActivityCard item={item} />} />
        <Pagination
          className="mt-12"
          currentPage={currentPage}
          totalPages={totalPages}
          makeHref={(p) => buildHref('/programs', { q, page: p })}
        />
      </Container>
    </>
  );
}
