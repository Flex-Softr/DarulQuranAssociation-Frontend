import type { DonationItem } from '../components/donation/DonationCard';

/** Shown until donation categories are added in the dashboard. They lead to the general donation form. */
export const DEFAULT_FUNDS: ReadonlyArray<DonationItem> = [
  {
    id: 'tube-well',
    title: 'নলকূপ স্থাপন',
    description: 'বিশুদ্ধ খাবার পানির তীব্র সংকট দূর করতে প্রত্যন্ত ও দরিদ্র অঞ্চলে নলকূপ স্থাপন প্রকল্প।',
    image: 'https://images.unsplash.com/photo-1505764706515-aa95265c5abc?q=80&w=1600&auto=format&fit=crop',
    href: '/#donate',
  },
  {
    id: 'emergency-relief',
    title: 'দুর্যোগে জরুরী ত্রাণ বিতরণ',
    description: 'বন্যা, ঘুর্ণিঝড় ও প্রাকৃতিক দুর্যোগ কবলিত বিপদাপন্ন মানুষের মাঝে জরুরি খাদ্য ও ত্রাণ সামগ্রী বিতরণ।',
    image: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?q=80&w=1600&auto=format&fit=crop',
    href: '/#donate',
  },
  {
    id: 'orphan-care',
    title: 'অসহায় এতিমদের শিক্ষা ও ভরণপোষণ',
    description: 'অবহেলিত ও অসহায় এতিম শিশুদের ধর্মীয় ও আধুনিক শিক্ষা এবং সার্বিক ভরণপোষণের দায়িত্ব গ্রহণ।',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1600&auto=format&fit=crop',
    href: '/#donate',
  },
  {
    id: 'skill-dev',
    title: 'বৃত্তিমূলক কারিগরি প্রশিক্ষণ ও পুনর্বাসন',
    description: 'হতদরিদ্র এতিম ও বেকার যুবকদের কারিগরি প্রশিক্ষণের মাধ্যমে আত্মনির্ভরশীল করে গড়ে তোলা।',
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=1600&auto=format&fit=crop',
    href: '/#donate',
  },
  {
    id: 'mosque-wudu',
    title: 'মসজিদ, মাদরাসা ও অজুখানা নির্মাণ',
    description: 'সমাজের কল্যাণে মসজিদ, নূরানী মক্তব, মাদরাসা ও অজুখানা নির্মাণ এবং পরিচালনা তহবিল।',
    image: 'https://images.unsplash.com/photo-1591604466107-b7155a6a9c3e?q=80&w=1600&auto=format&fit=crop',
    href: '/#donate',
  },
  {
    id: 'iftar-qurbani',
    title: 'ইফতার ও কুরবানী প্রোগ্রাম',
    description: 'পবিত্র মাহে রমজানে রোজাদারদের মাঝে ইফতার এবং সুবিধাবঞ্চিত পরিবারে কুরবানীর গোশত বিতরণ।',
    image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1600&auto=format&fit=crop',
    href: '/#donate',
  },
];
