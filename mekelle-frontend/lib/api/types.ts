// Shared types mirroring the backend response DTOs.

export type ContentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface ArticleAuthor {
  id: string;
  name: string;
  image: string | null;
  username: string | null;
  headline: string | null;
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: ContentStatus;
  featured: boolean;
  editorial: boolean;
  viewCount: number;
  readMinutes: number | null;
  publishedAt: string | null;
  authorId: string;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
  author: ArticleAuthor;
  category: Category | null;
  tags: Tag[];
}

export interface ArticleAnalyticsBucket {
  start: string;
  views: number;
  saves: number;
  comments: number;
}

export interface ArticleAnalytics {
  id: string;
  title: string;
  slug: string;
  authorId: string;
  authorName: string;
  categoryId: string | null;
  categoryName: string | null;
  buckets: ArticleAnalyticsBucket[];
  totals: {
    views: number;
    saves: number;
    comments: number;
    savesPerView: number | null;
    commentsPerView: number | null;
  };
}

export interface ArticleAnalyticsResponse {
  period: "week" | "month";
  startsAt: string;
  endsAt: string;
  buckets: ArticleAnalyticsBucket[];
  totals: {
    views: number;
    saves: number;
    comments: number;
    savesPerView: number | null;
    commentsPerView: number | null;
  };
  articles: ArticleAnalytics[];
}

export interface Author {
  id: string;
  name: string;
  image: string | null;
  username: string | null;
  bio: string | null;
  headline: string | null;
  location: string | null;
  website: string | null;
  twitter: string | null;
  instagram: string | null;
  articleCount: number;
  createdAt: string;
}

export interface AuthorDetail extends Author {
  articles: Article[];
}

export type Role = "ADMIN" | "WRITER" | "PUBLIC";

export interface CategoryInput {
  name: string;
  slug: string;
  description?: string;
}

export interface TagInput {
  name: string;
  slug: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean | null;
  emailVerified: boolean;
  image: string | null;
  articleCount: number;
  createdAt: string;
}

export interface UpdateUserInput {
  role?: Role;
  banned?: boolean;
}

export interface AdminUserDetail {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean | null;
  emailVerified: boolean;
  image: string | null;
  username: string | null;
  bio: string | null;
  headline: string | null;
  location: string | null;
  website: string | null;
  twitter: string | null;
  instagram: string | null;
  articleCount: number;
  publishedCount: number;
  draftCount: number;
  totalViews: number;
  reviewCount: number;
  readingListCount: number;
  eventCount: number;
  byCategory: { category: string; count: number }[];
  recentArticles: {
    id: string;
    title: string;
    slug: string;
    status: ContentStatus;
    featured: boolean;
    editorial: boolean;
    viewCount: number;
    createdAt: string;
    publishedAt: string | null;
    category: { id: string; name: string } | null;
  }[];
  createdAt: string;
}

export interface ArticleInput {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  /** Public image URL. null clears the cover when editing. */
  coverImage?: string | null;
  status?: ContentStatus;
  featured?: boolean;
  editorial?: boolean;
  readMinutes?: number;
  categoryId?: string;
  tagIds?: string[];
}
