import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import JoinTabs from '../../components/get-involved/JoinTabs';
import { T } from '../../components/i18n/T';
import Container from '../../components/layout/Container';
import { pageMetadata } from '../../lib/seo';

export const metadata = pageMetadata({
  title: 'আমাদের সাথে যুক্ত হোন',
  description: 'নিয়মিত দাতা, আজীবন ও দাতা সদস্য অথবা স্বেচ্ছাসেবক হিসেবে দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশনের সাথে যুক্ত হোন।',
  path: '/get-involved',
});

type Props = { searchParams: Promise<{ tab?: string }> };

export default async function GetInvolvedPage({ searchParams }: Props) {
  const { tab } = await searchParams;
  return (
    <>
      <TranslatablePageHero translationKey="joinUsTitle" />
      <Container className="space-y-6 py-10">
        <h2 className="text-2xl font-semibold">
          <T k="getInvolvedHeading" />
        </h2>
        <JoinTabs initialTab={tab} />
      </Container>
    </>
  );
}
