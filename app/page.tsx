import Hero from '../components/hero/Hero';
import ActivityCarousel from '../components/sections/ActivityCarousel';
import BlogList from '../components/sections/BlogList';
import DonationCarousel from '../components/sections/DonationCarousel';
import Gallery from '../components/sections/Gallery';
import ImpactVideo from '../components/sections/ImpactVideo';
import JoinUs from '../components/sections/JoinUs';
import MissionTriplet from '../components/sections/MissionTriplet';
import { DEFAULT_FUNDS } from '../lib/defaultFunds';
import {
  getBlogs,
  getDonationCategories,
  getGallery,
  getHeroSlides,
  getPrograms,
  toActivityItem,
  toBlogPost,
  toDonationItem,
} from '../services/public';

const CAROUSEL_ITEMS = 12;
const GALLERY_ITEMS = 6;

// Always show what is in the dashboard now
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [slides, programs, categories, gallery, blogs] = await Promise.all([
    getHeroSlides(),
    getPrograms(),
    getDonationCategories(),
    getGallery('image'),
    getBlogs(),
  ]);
  const funds = categories.length > 0 ? categories.slice(0, CAROUSEL_ITEMS).map(toDonationItem) : DEFAULT_FUNDS;

  return (
    <>
      <Hero slides={slides} />
      <MissionTriplet />
      <ActivityCarousel items={programs.slice(0, CAROUSEL_ITEMS).map(toActivityItem)} />
      <DonationCarousel funds={funds} />
      <ImpactVideo />
      <JoinUs />
      <Gallery items={gallery.slice(0, GALLERY_ITEMS)} />
      <BlogList posts={blogs.slice(0, CAROUSEL_ITEMS).map(toBlogPost)} />
    </>
  );
}
