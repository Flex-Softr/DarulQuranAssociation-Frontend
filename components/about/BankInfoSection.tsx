'use client';

import * as React from 'react';
import Container from '../layout/Container';
import { useI18n } from '../i18n/LanguageProvider';
import { Building2, CreditCard, Hash, Phone, Copy, Check } from 'lucide-react';

export default function BankInfoSection() {
  const { t } = useI18n();
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const bankDetails = [
    {
      id: 'bank',
      icon: <Building2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      label: t('bankNameLabel'),
      value: t('bankNameValue'),
      copyable: false,
    },
    {
      id: 'accName',
      icon: <CreditCard className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      label: t('accountNameLabel'),
      value: t('accountNameValue'),
      copyable: true,
    },
    {
      id: 'accNum',
      icon: <Hash className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      label: t('accountNumberLabel'),
      value: t('accountNumberValue'),
      copyable: true,
      highlight: true,
    },
    {
      id: 'branch',
      icon: <Building2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      label: t('branchLabel'),
      value: t('branchValue'),
      copyable: false,
    },
    {
      id: 'routing',
      icon: <Hash className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      label: t('routingNumberLabel'),
      value: t('routingNumberValue'),
      copyable: true,
    },
    {
      id: 'swift',
      icon: <Hash className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      label: t('swiftCodeLabel'),
      value: t('swiftCodeValue'),
      copyable: true,
    },
  ];

  return (
    <section className="py-10 bg-gradient-to-b from-white to-emerald-50/40">
      <Container>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-emerald-950 mb-3">
              {t('bankInfoTitle')}
            </h2>
            <div className="h-1 w-20 bg-emerald-600 mx-auto rounded-full" />
          </div>

          <div className="bg-white rounded-2xl border border-emerald-100 shadow-sm p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {bankDetails.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border transition flex items-center justify-between gap-3 ${
                    item.highlight
                      ? 'bg-emerald-50/80 border-emerald-300 ring-1 ring-emerald-200'
                      : 'bg-gray-50/70 border-gray-100 hover:border-emerald-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.icon}
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
                        {item.label}
                      </span>
                      <span
                        className={`block font-medium truncate ${
                          item.highlight
                            ? 'text-lg font-bold text-emerald-950'
                            : 'text-sm sm:text-base text-gray-900'
                        }`}
                      >
                        {item.value}
                      </span>
                    </div>
                  </div>
                  {item.copyable && (
                    <button
                      type="button"
                      onClick={() => copyToClipboard(item.value, item.id)}
                      className="p-2 rounded-lg text-gray-700 hover:text-emerald-700 hover:bg-white transition flex-shrink-0"
                      title="Copy"
                      aria-label={`Copy ${item.label}`}
                    >
                      {copiedField === item.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Contact numbers */}
            <div className="mt-6 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-emerald-900 text-white rounded-xl p-5">
              <div className="flex items-center gap-3">
                <Phone className="w-6 h-6 text-emerald-300 flex-shrink-0" />
                <div>
                  <span className="block text-xs uppercase tracking-wider text-emerald-200 font-semibold">
                    {t('contactPhoneLabel')}
                  </span>
                  <span className="text-base sm:text-lg font-bold tracking-wide">
                    {t('contactPhoneValue')}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="tel:+8801712583080"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-sm font-semibold transition"
                >
                  {t('callNow')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
