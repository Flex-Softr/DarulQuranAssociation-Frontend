import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import DonationDetail from '../../../components/donation/DonationDetail';
import { getImageUrl } from '../../../lib/imageUtils';
import { pageMetadata } from '../../../lib/seo';
import { getDonationCategory } from '../../../services/public';

type Props = { params: Promise<{ slug: string }> };

const loadCategory = async (params: Props['params']) => {
  const { slug } = await params;
  return getDonationCategory(decodeURIComponent(slug));
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await loadCategory(params);
  if (!category) return {};
  return pageMetadata({
    title: category.title,
    description: category.subtitle || category.description,
    path: `/donation/${encodeURIComponent(category.slug)}`,
    image: getImageUrl(category.thumbnail),
  });
}

export default async function DonationCategoryDetailPage({ params }: Props) {
  const category = await loadCategory(params);
  if (!category) notFound();

  return (
    <DonationDetail
      data={{
        id: String(category.id ?? category.slug),
        slug: category.slug,
        title: category.title,
        subtitle: category.subtitle ?? '',
        description: category.description ?? '',
        image: getImageUrl(category.thumbnail),
        videoUrl: category.video ?? '',
        expenditureCategories: category.expenseCategory,
        formTitle: category.formTitle ?? '',
        formDescription: category.formDescription ?? '',
        daily: category.daily ?? undefined,
        monthly: category.monthly ?? undefined,
        amount: category.amount ?? undefined,
      }}
    />
  );
}
