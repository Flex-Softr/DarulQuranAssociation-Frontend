export interface Program {
  id?: string;
  tag: string;
  image: string;
  title: string;
  subtitle: string;
  thumbnail: string;
  video: string;
  description: string;
  media: string[];
  slug: string;
  area?: string | null;
  duration?: string | null;
  beneficiary?: string[];
  expenseCategory?: string[];
  projectGoalsAndObjectives?: string[];
  activities?: string[];
  createdAt?: string;
  updatedAt?: string;
}
