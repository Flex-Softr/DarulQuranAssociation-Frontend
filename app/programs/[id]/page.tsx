import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProgramDetail from '../../../components/program/ProgramDetail';
import { getImageUrl } from '../../../lib/imageUtils';
import { pageMetadata } from '../../../lib/seo';
import { getDonationCategories, getProgram } from '../../../services/public';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const program = await getProgram((await params).id);
  if (!program) return {};
  return pageMetadata({
    title: program.title,
    description: program.subtitle || program.description,
    path: `/programs/${program.id}`,
    image: getImageUrl(program.thumbnail),
    type: 'article',
    publishedTime: program.createdAt,
  });
}

export default async function ProgramDetailPage({ params }: Props) {
  const program = await getProgram((await params).id);
  if (!program) notFound();

  // A program only has its own donation page when a donation category uses the same slug
  const categories = await getDonationCategories();
  const hasOwnFund = categories.some((category) => category.slug === program.slug);

  return (
    <ProgramDetail
      program={{
        id: String(program.id),
        title: program.title,
        subtitle: program.subtitle || undefined,
        date: program.createdAt,
        description: program.description ?? '',
        image: getImageUrl(program.thumbnail),
        galleryImages: (program.media ?? []).map(getImageUrl).filter(Boolean),
        videoUrl: program.video,
        goals: program.projectGoalsAndObjectives ?? [],
        activities: program.activities ?? [],
        beneficiaries: program.beneficiary ?? [],
        expenditureCategories: program.expenseCategory ?? [],
        projectArea: program.area ?? undefined,
        duration: program.duration ?? undefined,
        donateHref: hasOwnFund ? `/donation/${program.slug}` : '/donation',
      }}
    />
  );
}
