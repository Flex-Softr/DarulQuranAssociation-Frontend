import Container from '../../components/layout/Container';
import ContactForm from '../../components/contact/ContactForm';
import ContactFaq from '../../components/contact/ContactFaq';
import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import { T } from '../../components/i18n/T';
import { pageMetadata } from '../../lib/seo';

export const metadata = pageMetadata({
  title: 'যোগাযোগ',
  description: 'দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশনের ঠিকানা, ফোন নম্বর ও যোগাযোগ ফর্ম।',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <div className="space-y-10">
      <TranslatablePageHero translationKey="contact" />

      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-semibold mb-4"><T k="contactForm" /></h2>
            <ContactForm />
          </div>
          <div>
            <h2 className="text-2xl font-semibold mb-4"><T k="ourAddress" /></h2>
            <div className="rounded-2xl overflow-hidden border">
              <iframe title="Darul Quran Welfare Association" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d115849.52844855797!2d90.3341852467262!3d24.74714652230113!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x37564eb0764e52b5%3A0x446111f1c2448375!2sMymensingh!5e0!3m2!1sen!2sbd!4v1700000000000" width="100%" height="360" loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
            </div>
            <div className="mt-4 space-y-2 text-gray-700">
              <div><T k="phone" />: <T k="contactPhoneValue" /></div>
              <div><T k="address" />: <T k="contactAddress" /></div>
            </div>
          </div>
        </div>
      </Container>

      <Container>
        <h2 className="text-2xl font-semibold mb-4"><T k="frequentlyAskedQuestions" /></h2>
        <ContactFaq />
      </Container>
    </div>
  );
}


