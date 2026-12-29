'use client';

import CardCarousel from '../ui/CardCarousel';
import ActivityCard, { type ActivityItem } from '../activity/ActivityCard';
import { useI18n } from '../i18n/LanguageProvider';

export default function ActivityCarousel({ items }: { items: ReadonlyArray<ActivityItem> }) {
  const { t } = useI18n();
  return (
    <CardCarousel title={t('activities')} items={items} moreHref="/programs" renderItem={(item) => <ActivityCard item={item} />} />
  );
}
