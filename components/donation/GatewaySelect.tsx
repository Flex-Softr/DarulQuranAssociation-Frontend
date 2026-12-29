'use client';

import * as React from 'react';
import { useI18n } from '../i18n/LanguageProvider';
import { getPublicGateways, type GatewayKey, type PublicGateway } from '../../services/paymentGateways';

/**
 * Loads the enabled gateways and keeps the donor's choice.
 * `gateway` is undefined when the list could not be loaded; the backend then uses its default.
 */
export function useGateways() {
  const [gateways, setGateways] = React.useState<PublicGateway[] | null>(null);
  const [gateway, setGateway] = React.useState<GatewayKey | undefined>();

  React.useEffect(() => {
    let active = true;
    void getPublicGateways().then((list) => {
      if (!active) return;
      setGateways(list);
      setGateway(list?.[0]?.key);
    });
    return () => {
      active = false;
    };
  }, []);

  return { gateways, gateway, setGateway, unavailable: gateways !== null && gateways.length === 0 };
}

type Props = {
  gateways: PublicGateway[] | null;
  value?: GatewayKey;
  onChange: (key: GatewayKey) => void;
  /** Over the hero image */
  onDark?: boolean;
};

export default function GatewaySelect({ gateways, value, onChange, onDark = false }: Props) {
  const { t } = useI18n();
  if (!gateways) return null;
  if (gateways.length === 0) {
    return (
      <p role="alert" className={onDark ? 'text-red-200' : 'text-red-600'}>
        {t('noGatewayAvailable')}
      </p>
    );
  }
  // Nothing to choose
  if (gateways.length === 1) return null;

  const idle = onDark ? 'border-white/40 bg-white/10 text-white' : 'border-gray-300 bg-white text-gray-900';
  const active = onDark ? 'border-white bg-white text-black' : 'border-emerald-600 bg-emerald-50 text-emerald-800';

  return (
    <fieldset>
      <legend className={`mb-2 font-semibold ${onDark ? 'text-[18px] text-white drop-shadow-md' : 'text-sm'}`}>
        {t('chooseGateway')}
      </legend>
      <div className="flex flex-wrap gap-3">
        {gateways.map((g) => (
          <label
            key={g.key}
            className={`flex flex-1 basis-32 cursor-pointer items-center gap-2 rounded-lg border px-4 py-3 font-semibold focus-within:ring-2 focus-within:ring-emerald-400 ${
              value === g.key ? active : idle
            }`}
          >
            <input
              type="radio"
              name="gateway"
              value={g.key}
              checked={value === g.key}
              onChange={() => onChange(g.key)}
              className="accent-emerald-600"
            />
            {g.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
