'use client';

import Button from '../../components/ui/Button';
import Container from '../../components/layout/Container';
import { useI18n } from '../../components/i18n/LanguageProvider';
import { IoSchool } from "react-icons/io5";
import { FaHandshake } from "react-icons/fa";
import { FaBookQuran } from "react-icons/fa6";
import Link from 'next/link';

type Feature = {
  titleKey: keyof ReturnType<typeof useI18n>['t'];
  bodyKey: keyof ReturnType<typeof useI18n>['t'];
  icon: React.ReactElement;
};

function FeatureCard({ titleKey, bodyKey, icon }: Feature) {
  const { t } = useI18n();
  return (
    <div className="text-center px-4 flex flex-col items-center">
      <div className="mx-auto mb-4 flex h-14 items-center justify-center text-amber-700">{icon}</div>
      <h3 className="text-3xl font-extrabold text-emerald-900 mb-3">{t(titleKey)}</h3>
      <p className="text-gray-700 leading-8">{t(bodyKey)}</p>
    </div>
  );
}

export default function MissionTriplet() {
  const { t } = useI18n();
  const features: ReadonlyArray<Feature> = [
    {
      titleKey: 'education' as keyof ReturnType<typeof useI18n>['t'],
      bodyKey: 'educationDesc' as keyof ReturnType<typeof useI18n>['t'],
      icon: <IoSchool className='text-6xl'/>
    },
    {
      titleKey: 'service' as keyof ReturnType<typeof useI18n>['t'],
      bodyKey: 'serviceDesc' as keyof ReturnType<typeof useI18n>['t'],
      icon: <FaHandshake className='text-6xl'/>
    },
    {
      titleKey: 'dawah' as keyof ReturnType<typeof useI18n>['t'],
      bodyKey: 'dawahDesc' as keyof ReturnType<typeof useI18n>['t'],
      icon: <FaBookQuran className='text-5xl'/>
    },
  ];

  return (
    <section className="py-10 md:py-16">
      <Container>
        <h2 className="text-center text-4xl sm:text-5xl font-extrabold text-emerald-900 mb-12">{t('missionTitle')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {features.map((f, idx) => (
            <FeatureCard key={idx} {...f} />
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild className="px-6 py-3 text-base">
            <Link href="/about">{t('learnMore')}</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}


