'use client';

import ContentList, { type ContentRow } from '../../../components/admin/content/ContentList';
import { formatDay } from '../../../lib/dashboardFormat';
import { programs } from '../../../services/adminContent';
import type { Program } from '../../../types/program';

const toRow = (program: Program): ContentRow => ({
  id: program.id ?? '',
  title: program.title,
  subtitle: program.subtitle,
  image: program.thumbnail ?? '',
  meta: `Added ${formatDay(program.createdAt)}`,
  viewHref: `/programs/${program.id}`,
  keywords: `${program.slug} ${program.description}`,
});

export default function ProgramsPage() {
  return (
    <ContentList
      title="Programs"
      description="The projects shown on the Programs page and the home page"
      noun={{ one: 'program', many: 'programs' }}
      path="/dashboard/programs"
      load={programs.list}
      toRow={toRow}
    />
  );
}
