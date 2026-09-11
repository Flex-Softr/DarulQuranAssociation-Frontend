'use client';

import Container from '../../components/layout/Container';
import Tabs, { TabItem } from '../../components/ui/Tabs';
import { useI18n } from '../../components/i18n/LanguageProvider';

export default function PolicyTabs() {
  const { t } = useI18n();

  const policies = (
    <ul className="space-y-3.5 list-disc ps-6 marker:text-emerald-600 text-gray-800 text-base leading-relaxed">
      {[
        t('policy1'),
        t('policy2'),
        t('policy3'),
        t('policy4'),
        t('policy5'),
        t('policy6'),
      ].map((text, idx) => (
        <li key={idx} className="ps-1">
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );

  const vision = (
    <div className="space-y-4 text-gray-800 text-base leading-relaxed">
      <p className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-100 text-lg leading-relaxed font-medium text-emerald-950">{t('vision1')}</p>
    </div>
  );

  const mission = (
    <ul className="space-y-3.5 list-disc ps-6 marker:text-emerald-600 text-gray-800 text-base leading-relaxed">
      {[
        t('mission1'),
        t('mission2'),
        t('mission3'),
        t('mission4'),
        t('mission5'),
      ].map((text, idx) => (
        <li key={idx} className="ps-1">
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );

  const activities = (
    <ul className="space-y-3.5 list-disc ps-6 marker:text-emerald-600 text-gray-800 text-base leading-relaxed">
      {[
        t('activity1'),
        t('activity2'),
        t('activity3'),
        t('activity4'),
        t('activity5'),
        t('activity6'),
        t('activity7'),
        t('activity8'),
        t('activity9'),
        t('activity10'),
        t('activity11'),
        t('activity12'),
      ].map((text, idx) => (
        <li key={idx} className="ps-1">
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );

  const faq = (
    <div className="space-y-3 text-gray-800 text-base leading-relaxed">
      <p><strong>{t('faqQuestion')}</strong> {t('faqQuestionText')}</p>
      <p><strong>{t('faqAnswer')}</strong> {t('faqAnswerText')}</p>
    </div>
  );

  const items: ReadonlyArray<TabItem> = [
    { id: 'policy', label: t('policyAndIdeals'), content: policies },
    { id: 'vision', label: t('vision'), content: vision },
    { id: 'mission', label: t('mission'), content: mission },
    { id: 'activities', label: t('associationActivities'), content: activities },
    { id: 'faq', label: t('faq'), content: faq },
  ];

  return (
    <section className="py-10">
      <Container>
        <Tabs items={items} />
      </Container>
    </section>
  );
}


