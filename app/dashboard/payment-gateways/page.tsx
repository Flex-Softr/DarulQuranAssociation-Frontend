'use client';

import * as React from 'react';
import { toast } from 'sonner';
import Button from '../../../components/ui/Button';
import {
  getGatewaySettings,
  saveGatewaySettings,
  testGateway,
  type GatewaySettings,
} from '../../../services/paymentGateways';

const LABELS = {
  sslcommerz: {
    id: 'Store ID',
    password: 'Store password',
    ipnHelp: 'Add this under IPN settings in your SSLCommerz merchant panel.',
  },
  paystation: {
    id: 'Merchant ID',
    password: 'Password',
    ipnHelp:
      'Give this to PayStation as your IPN URL. It confirms donations even when the donor closes the browser early.',
  },
} as const;

const errorText = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong');

function StatusBadge({ gateway }: { gateway: GatewaySettings }) {
  const [text, style] = !gateway.hasPassword
    ? ['Not set up', 'bg-gray-100 text-gray-700']
    : !gateway.enabled
      ? ['Off', 'bg-gray-100 text-gray-700']
      : gateway.isLive
        ? ['Live', 'bg-emerald-100 text-emerald-800']
        : ['Sandbox', 'bg-amber-100 text-amber-800'];
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>{text}</span>;
}

function GatewayCard({ gateway, onSaved }: { gateway: GatewaySettings; onSaved: (g: GatewaySettings) => void }) {
  const labels = LABELS[gateway.key];
  const [form, setForm] = React.useState({
    enabled: gateway.enabled,
    isLive: gateway.isLive,
    merchantId: gateway.merchantId,
    password: '',
    payWithCharge: gateway.payWithCharge,
  });
  const [busy, setBusy] = React.useState<'save' | 'test' | null>(null);
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const needsPassword = !gateway.hasPassword || form.merchantId.trim() !== gateway.merchantId;
  const dirty =
    form.password !== '' ||
    form.enabled !== gateway.enabled ||
    form.isLive !== gateway.isLive ||
    form.merchantId.trim() !== gateway.merchantId ||
    form.payWithCharge !== gateway.payWithCharge;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('save');
    try {
      const saved = await saveGatewaySettings(gateway.key, {
        enabled: form.enabled,
        isLive: form.isLive,
        merchantId: form.merchantId.trim(),
        password: form.password || undefined,
        ...(gateway.key === 'paystation' && { payWithCharge: form.payWithCharge }),
      });
      set('password', '');
      onSaved(saved);
      toast.success(`${gateway.name} settings saved`);
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(null);
    }
  };

  const test = async () => {
    setBusy('test');
    try {
      toast.success(`${gateway.name}: ${await testGateway(gateway.key)}`);
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setBusy(null);
    }
  };

  const copyIpn = async () => {
    try {
      await navigator.clipboard.writeText(gateway.ipnUrl);
      toast.success('IPN URL copied');
    } catch {
      toast.error('Could not copy. Select the URL and copy it yourself.');
    }
  };

  const id = (name: string) => `${gateway.key}-${name}`;
  const inputClass = 'w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100';

  return (
    <form onSubmit={save} className="rounded-2xl border bg-white p-5 shadow-sm" autoComplete="off">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{gateway.name}</h2>
        <StatusBadge gateway={gateway} />
      </div>

      <fieldset disabled={busy !== null} className="space-y-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 accent-emerald-600"
            checked={form.enabled}
            onChange={(e) => set('enabled', e.target.checked)}
          />
          <span>
            <span className="block font-medium">Accept donations with {gateway.name}</span>
            <span className="block text-sm text-gray-600">
              Donors choose between the gateways that are on.
              {gateway.key === 'sslcommerz' && ' Online membership payments also use SSLCommerz.'}
            </span>
          </span>
        </label>

        <div>
          <label htmlFor={id('mode')} className="mb-1 block text-sm font-medium">Mode</label>
          <select
            id={id('mode')}
            className={inputClass}
            value={form.isLive ? 'live' : 'sandbox'}
            onChange={(e) => set('isLive', e.target.value === 'live')}
          >
            <option value="sandbox">Sandbox (testing, no real money)</option>
            <option value="live">Live (real payments)</option>
          </select>
          {form.enabled && !form.isLive && (
            <p className="mt-1 text-sm text-amber-700">
              Donors on the website will see this test checkout, and no real money is collected.
            </p>
          )}
        </div>

        <div>
          <label htmlFor={id('merchant')} className="mb-1 block text-sm font-medium">{labels.id}</label>
          <input
            id={id('merchant')}
            className={inputClass}
            value={form.merchantId}
            onChange={(e) => set('merchantId', e.target.value)}
            autoComplete="off"
            required
          />
        </div>

        <div>
          <label htmlFor={id('password')} className="mb-1 block text-sm font-medium">{labels.password}</label>
          <input
            id={id('password')}
            type="password"
            className={inputClass}
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            autoComplete="new-password"
            placeholder={needsPassword ? '' : 'Saved. Leave empty to keep it.'}
            required={needsPassword}
          />
          <p className="mt-1 text-sm text-gray-600">Stored encrypted. It is never shown again after saving.</p>
        </div>

        {gateway.key === 'paystation' && (
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-emerald-600"
              checked={form.payWithCharge}
              onChange={(e) => set('payWithCharge', e.target.checked)}
            />
            <span>
              <span className="block font-medium">Donor pays the gateway fee</span>
              <span className="block text-sm text-gray-600">When off, PayStation takes the fee from the donation.</span>
            </span>
          </label>
        )}

        <div>
          <span className="mb-1 block text-sm font-medium">IPN URL</span>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded-lg bg-gray-100 px-3 py-2 text-xs">{gateway.ipnUrl}</code>
            <Button type="button" variant="outline" size="sm" onClick={copyIpn}>Copy</Button>
          </div>
          <p className="mt-1 text-sm text-gray-600">{labels.ipnHelp}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t pt-4">
          <Button type="submit" disabled={!dirty}>{busy === 'save' ? 'Saving...' : 'Save'}</Button>
          <Button type="button" variant="outline" onClick={test} disabled={dirty || !gateway.hasPassword}>
            {busy === 'test' ? 'Testing...' : 'Test connection'}
          </Button>
          {dirty && gateway.hasPassword && <span className="text-sm text-gray-600">Save before testing.</span>}
        </div>
      </fieldset>
    </form>
  );
}

export default function PaymentGatewaysPage(): React.ReactElement {
  const [gateways, setGateways] = React.useState<GatewaySettings[] | null>(null);
  const [error, setError] = React.useState('');

  const load = React.useCallback(async () => {
    setError('');
    try {
      setGateways(await getGatewaySettings());
    } catch (e) {
      setError(errorText(e));
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6" lang="en" dir="ltr">
      <div>
        <h1 className="text-2xl font-semibold">Payment Gateways</h1>
        <p className="text-gray-600">Connect the accounts that collect online donations.</p>
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
          <span>Could not load the settings: {error}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
        </div>
      )}
      {!gateways && !error && <p className="text-gray-600">Loading...</p>}
      {gateways && (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {gateways.map((g) => (
            <GatewayCard
              key={g.key}
              gateway={g}
              onSaved={(saved) => setGateways((prev) => prev!.map((x) => (x.key === saved.key ? saved : x)))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
