import { T } from '../i18n/T';

/** Shown instead of an empty grid. `filtered` means a search or filter is active. */
export default function EmptyState({ filtered }: { filtered?: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <p className="text-xl font-semibold text-gray-800">
        <T k={filtered ? 'nothingFound' : 'nothingYet'} />
      </p>
      {filtered ? (
        <p className="mt-2 text-gray-600">
          <T k="nothingFoundHint" />
        </p>
      ) : null}
    </div>
  );
}
