import BlogCard from '../../components/blog/BlogCard';
import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import Container from '../../components/layout/Container';
import ItemGrid from '../../components/ui/ItemGrid';
import Pagination from '../../components/ui/Pagination';
import SearchForm from '../../components/ui/SearchForm';
import { buildHref, matchesSearch, paginate } from '../../lib/paginate';
import { pageMetadata } from '../../lib/seo';
import { getBlogs, toBlogPost } from '../../services/public';

const PER_PAGE = 12;

export const metadata = pageMetadata({
  title: 'কার্যক্রমসমূহ',
  description: 'দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশনের সাম্প্রতিক কার্যক্রম ও লেখা।',
  path: '/blog',
});

type Props = { searchParams: Promise<{ page?: string; q?: string }> };

export default async function BlogArchive({ searchParams }: Props) {
  const { page, q } = await searchParams;
  const blogs = (await getBlogs()).filter((b) => matchesSearch(q, b.title, b.excerpt, b.fullContent));
  const { items, currentPage, totalPages } = paginate(blogs.map(toBlogPost), page, PER_PAGE);

  return (
    <>
      <TranslatablePageHero translationKey="blogArchive" />
      <Container className="py-12 md:py-16">
        <SearchForm action="/blog" defaultValue={q} />
        <ItemGrid items={items} filtered={Boolean(q)} renderItem={(post) => <BlogCard post={post} />} />
        <Pagination
          className="mt-12"
          currentPage={currentPage}
          totalPages={totalPages}
          makeHref={(p) => buildHref('/blog', { q, page: p })}
        />
      </Container>
    </>
  );
}
