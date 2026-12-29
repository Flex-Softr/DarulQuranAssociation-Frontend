'use client';

import ContentList, { type ContentRow } from '../../../components/admin/content/ContentList';
import { formatDay } from '../../../lib/dashboardFormat';
import { posts } from '../../../services/adminContent';
import type { Blog } from '../../../services/blogs/api';

const toRow = (post: Blog): ContentRow => ({
  id: post.id ?? '',
  title: post.title,
  subtitle: post.excerpt,
  image: post.thumbnail || post.images?.[0] || '',
  meta: formatDay(post.date),
  viewHref: `/blog/${post.id}`,
  keywords: post.fullContent,
});

export default function ActivitiesPage() {
  return (
    <ContentList
      title="Activities"
      description="News and stories about the work, shown on the Activities page"
      noun={{ one: 'activity', many: 'activities' }}
      path="/dashboard/blogs"
      load={posts.list}
      toRow={toRow}
    />
  );
}
