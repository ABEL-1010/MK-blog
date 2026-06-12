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

export interface ArticleInput {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  status?: ContentStatus;
  featured?: boolean;
  readMinutes?: number;
  categoryId?: string;
  tagIds?: string[];
}
