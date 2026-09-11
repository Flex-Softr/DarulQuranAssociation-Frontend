import React from 'react';
import Container from '../../components/layout/Container';
import DonationCard, { type DonationItem } from '../../components/donation/DonationCard';
import Pagination from '../../components/ui/Pagination';
import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import { getAllDonationCategoriesPublic, type DonationCategory } from '../../services/donationCategories';
import { getImageUrl } from '../../lib/imageUtils';

export default async function DonationCategoriesPage({ searchParams }: { searchParams?: Promise<{ page?: string }> }): Promise<React.ReactElement> {
  const perPage = 9;
  const params = await searchParams;
  const current = Math.max(1, Number(params?.page || '1'));

  const res = await getAllDonationCategoriesPublic();
  const list: DonationCategory[] = Array.isArray(res?.data) ? (res.data as DonationCategory[]) : [];
  
  const defaultDonationItems: DonationItem[] = [
    {
      id: 'tube-well',
      title: 'নলকূপ স্থাপন',
      description: 'বিশুদ্ধ খাবার পানির তীব্র সংকট দূর করতে প্রত্যন্ত ও দরিদ্র অঞ্চলে নলকূপ স্থাপন প্রকল্প।',
      tag: 'নলকূপ স্থাপন',
      image: 'https://images.unsplash.com/photo-1505764706515-aa95265c5abc?q=80&w=1600&auto=format&fit=crop',
      href: '/donation',
    },
    {
      id: 'emergency-relief',
      title: 'দুর্যোগে জরুরী ত্রাণ বিতরণ',
      description: 'বন্যা, ঘুর্ণিঝড় ও প্রাকৃতিক দুর্যোগ কবলিত বিপদাপন্ন মানুষের মাঝে জরুরি খাদ্য ও ত্রাণ সামগ্রী বিতরণ।',
      tag: 'জরুরী ত্রাণ',
      image: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?q=80&w=1600&auto=format&fit=crop',
      href: '/donation',
    },
    {
      id: 'orphan-care',
      title: 'অসহায় এতিমদের শিক্ষা ও ভরণপোষণ',
      description: 'অবহেলিত ও অসহায় এতিম শিশুদের ধর্মীয় ও আধুনিক শিক্ষা এবং সার্বিক ভরণপোষণের দায়িত্ব গ্রহণ।',
      tag: 'এতিম প্রতিপালন',
      image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1600&auto=format&fit=crop',
      href: '/donation',
    },
    {
      id: 'skill-dev',
      title: 'বৃত্তিমূলক কারিগরি প্রশিক্ষণ ও পুনর্বাসন',
      description: 'হতদরিদ্র এতিম ও বেকার যুবকদের কারিগরি প্রশিক্ষণের মাধ্যমে আত্মনির্ভরশীল করে গড়ে তোলা।',
      tag: 'কর্মসংস্থান',
      image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=1600&auto=format&fit=crop',
      href: '/donation',
    },
    {
      id: 'mosque-wudu',
      title: 'মসজিদ, মাদরাসা ও অজুখানা নির্মাণ',
      description: 'সমাজের কল্যাণে মসজিদ, নূরানী মক্তব, মাদরাসা ও অজুখানা নির্মাণ এবং পরিচালনা তহবিল।',
      tag: 'নির্মাণ তহবিল',
      image: 'https://images.unsplash.com/photo-1591604466107-b7155a6a9c3e?q=80&w=1600&auto=format&fit=crop',
      href: '/donation',
    },
    {
      id: 'iftar-qurbani',
      title: 'ইফতার ও কুরবানী প্রোগ্রাম',
      description: 'পবিত্র মাহে রমজানে রোজাদারদের মাঝে ইফতার এবং সুবিধাবঞ্চিত পরিবারে কুরবানীর গোশত বিতরণ।',
      tag: 'মৌসুমি কর্মসূচি',
      image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop',
      href: '/donation',
    },
  ];

  const all: DonationItem[] = list.length > 0 
    ? list.map((d) => ({
        id: String(d.id ?? d.slug ?? ''),
        title: String(d.title ?? ''),
        description: String(d.subtitle ?? d.description ?? ''),
        tag: String(d.slug ?? ''),
        image: getImageUrl(d.thumbnail ?? ''),
        href: `/donation/${d.slug ?? ''}`,
      }))
    : defaultDonationItems;
  const totalPages = Math.max(1, Math.ceil(all.length / perPage));
  const start = (current - 1) * perPage;
  const items = all.slice(start, start + perPage);

  const makeHref = (p: number) => `/donation?page=${p}`;

  return (
    <div className="py-0">
      <TranslatablePageHero translationKey="donationCategory" />
      <Container>
        <div className="py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {items.map((it) => (
              <DonationCard key={it.id} item={it} />
            ))}
          </div>

          <div className="mt-12 md:mt-16">
            <Pagination currentPage={current} totalPages={totalPages} makeHref={makeHref} />
          </div>
        </div>
      </Container>
    </div>
  );
}



