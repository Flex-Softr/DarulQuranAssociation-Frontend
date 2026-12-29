/** An activity on the website; the API calls it a blog post */
export interface Blog {
  id?: string;
  title: string;
  excerpt: string;
  /** 2026-12-29 */
  date: string;
  thumbnail: string;
  images: string[];
  fullContent: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Notice {
  id?: string;
  title: string;
  subTitle: string;
  date: string;
  category: string;
  fullContent: string;
  createdAt?: string;
  updatedAt?: string;
}
