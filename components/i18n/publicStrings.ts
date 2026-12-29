/** Texts of the public pages that were missing or hard-coded in one language */
export const PUBLIC_STRINGS = {
  programDescription: { bn: 'কর্মসূচির বিবরণ', en: 'Program Description', ar: 'وصف البرنامج' },
  program: { bn: 'কর্মসূচি', en: 'Program', ar: 'برنامج' },
  regularActivity: { bn: 'নিয়মিত কার্যক্রম', en: 'Regular Program', ar: 'برنامج مستمر' },
  enterPhoneNumber: { bn: 'মোবাইল নম্বর লিখুন', en: 'Enter phone number', ar: 'أدخل رقم الهاتف' },
  profileUpdatedSuccessfully: { bn: 'প্রোফাইল হালনাগাদ হয়েছে', en: 'Profile updated successfully', ar: 'تم تحديث الملف الشخصي بنجاح' },
  failedToUpdateProfile: { bn: 'প্রোফাইল হালনাগাদ করা যায়নি', en: 'Failed to update profile', ar: 'فشل تحديث الملف الشخصي' },
  noChangesToSave: { bn: 'সংরক্ষণ করার মতো কোনো পরিবর্তন নেই', en: 'No changes to save', ar: 'لا توجد تغييرات للحفظ' },
  saving: { bn: 'সংরক্ষণ হচ্ছে...', en: 'Saving...', ar: 'جاري الحفظ...' },
  myProfile: { bn: 'আমার প্রোফাইল', en: 'My Profile', ar: 'ملفي الشخصي' },
  logoutLabel: { bn: 'লগআউট', en: 'Logout', ar: 'تسجيل الخروج' },

  // Lists
  galleryCategories: { bn: 'বিভাগ', en: 'Categories', ar: 'الفئات' },
  allYears: { bn: 'সব বছর', en: 'All Years', ar: 'كل السنوات' },
  searchPlaceholder: { bn: 'খুঁজুন...', en: 'Search...', ar: 'ابحث...' },
  clearSearch: { bn: 'মুছুন', en: 'Clear', ar: 'مسح' },
  nothingFound: { bn: 'কিছু পাওয়া যায়নি', en: 'Nothing found', ar: 'لم يتم العثور على شيء' },
  nothingFoundHint: { bn: 'অন্য শব্দ দিয়ে খুঁজুন অথবা ফিল্টার বদলান।', en: 'Try another word or change the filter.', ar: 'جرّب كلمة أخرى أو غيّر عامل التصفية.' },
  nothingYet: { bn: 'এখনো কিছু যোগ করা হয়নি', en: 'Nothing has been added yet', ar: 'لم تتم إضافة أي شيء بعد' },
  closeLabel: { bn: 'বন্ধ করুন', en: 'Close', ar: 'إغلاق' },

  // Sharing
  shareTitle: { bn: 'শেয়ার করুন', en: 'Share', ar: 'مشاركة' },
  copyLink: { bn: 'লিংক কপি করুন', en: 'Copy link', ar: 'نسخ الرابط' },
  linkCopied: { bn: 'লিংক কপি হয়েছে', en: 'Link copied', ar: 'تم نسخ الرابط' },
  linkCopyFailed: { bn: 'লিংক কপি করা যায়নি', en: 'Could not copy the link', ar: 'تعذر نسخ الرابط' },

  // Notices
  backToNoticeBoard: { bn: 'নোটিশ বোর্ডে ফিরে যান', en: 'Back to Notice Board', ar: 'العودة إلى لوحة الإعلانات' },
  printLabel: { bn: 'প্রিন্ট করুন', en: 'Print', ar: 'طباعة' },

  // Error pages
  pageNotFoundTitle: { bn: 'পাতাটি পাওয়া যায়নি', en: 'Page not found', ar: 'الصفحة غير موجودة' },
  pageNotFoundBody: {
    bn: 'আপনি যে পাতাটি খুঁজছেন সেটি নেই অথবা সরিয়ে ফেলা হয়েছে।',
    en: 'The page you are looking for does not exist or has been removed.',
    ar: 'الصفحة التي تبحث عنها غير موجودة أو تمت إزالتها.',
  },
  pageErrorTitle: { bn: 'একটি সমস্যা হয়েছে', en: 'Something went wrong', ar: 'حدث خطأ ما' },
  pageErrorBody: {
    bn: 'পাতাটি এই মুহূর্তে দেখানো যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।',
    en: 'This page cannot be shown right now. Please try again in a moment.',
    ar: 'لا يمكن عرض هذه الصفحة الآن. يرجى المحاولة مرة أخرى بعد قليل.',
  },
  backToHome: { bn: 'হোমে ফিরে যান', en: 'Back to Home', ar: 'العودة إلى الرئيسية' },

  // Newsletter and volunteer form
  newsletterFailed: {
    bn: 'সাবস্ক্রাইব করা যায়নি। একটু পরে আবার চেষ্টা করুন।',
    en: 'Could not subscribe. Please try again in a moment.',
    ar: 'تعذر الاشتراك. يرجى المحاولة مرة أخرى بعد قليل.',
  },
  sameAsCurrentAddress: { bn: 'বর্তমান ঠিকানার মতোই', en: 'Same as current address', ar: 'نفس العنوان الحالي' },
} satisfies Record<string, Record<'bn' | 'en' | 'ar', string>>;
