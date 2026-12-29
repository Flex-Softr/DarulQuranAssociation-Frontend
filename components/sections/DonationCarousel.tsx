'use client';

import CardCarousel from '../ui/CardCarousel';
import DonationCard, { type DonationItem } from '../donation/DonationCard';
import { useI18n } from '../i18n/LanguageProvider';

export default function DonationCarousel({ funds }: { funds: ReadonlyArray<DonationItem> }) {
  const { t } = useI18n();
  return (
    <CardCarousel
      title={t('danerTohobilBayerKhat')}
      items={funds}
      moreHref="/donation"
      renderItem={(fund) => <DonationCard item={fund} />}
    />
  );
}
