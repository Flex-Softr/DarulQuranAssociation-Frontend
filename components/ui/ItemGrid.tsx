import React from 'react';
import EmptyState from './EmptyState';

type Props<T> = {
  items: ReadonlyArray<T>;
  renderItem: (item: T) => React.ReactNode;
  filtered?: boolean;
};

/** Responsive card grid of the list pages, with a message when there is nothing to show */
export default function ItemGrid<T extends { id: string }>({ items, renderItem, filtered }: Props<T>) {
  if (items.length === 0) return <EmptyState filtered={filtered} />;
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
      {items.map((item) => (
        <React.Fragment key={item.id}>{renderItem(item)}</React.Fragment>
      ))}
    </div>
  );
}
