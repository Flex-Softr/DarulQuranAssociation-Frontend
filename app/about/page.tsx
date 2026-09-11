import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import AboutIntro from '../../components/about/AboutIntro';
import PolicyTabs from '../../components/about/PolicyTabs';
import FinancePolicy from '../../components/about/FinancePolicy';
import BankInfoSection from '../../components/about/BankInfoSection';

export default function AboutPage() {
  return (
    <div className="space-y-10">
      <TranslatablePageHero translationKey="about" />
      <AboutIntro />
      <PolicyTabs />
      <FinancePolicy />
      <BankInfoSection />
    </div>
  );
}


