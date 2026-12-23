export type LiteratureType = 'Azərbaycan ədəbiyyatı' | 'Dünya ədəbiyyatı';

export interface Book {
  id: string;
  slug: string;
  title: string;
  authorId: string;
  authorName: string;
  publisherId: string;
  publisherName: string;
  genreId: string;
  genreName: string;
  categoryId?: string;
  categoryName?: string;
  literatureType: LiteratureType;
  isbn: string;
  publicationYear: number;
  pages: number;
  language: string;
  description: string;
  price: number;
  discountPercent?: number;
  stock: number;
  coverUrl?: string;
  bindingColor?: string;
  isNewRelease?: boolean;
  isBestseller?: boolean;
  rating?: number;
  likesCount?: number;
  createdAt?: string;
}

export interface Author {
  id: string;
  slug: string;
  fullName: string;
  nationality: string;
  origin: 'azerbaijani' | 'foreign';
  era: 'classic' | 'modern';
  birthYear?: string;
  deathYear?: string;
  shortBio: string;
  detailedBio: string;
  literaryCareer?: string;
  achievements?: string;
  literaryStyle?: string;
  famousWorks?: string[];
  portraitUrl?: string;
  isPopular?: boolean;
}

export interface Publisher {
  id: string;
  slug: string;
  name: string;
  country: string;
  description: string;
  foundedYear?: string;
  monogram?: string;
}

export interface Genre {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
  order?: number;
}

export interface CuratedCollection {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  bookIds: string[];
  order?: number;
}

export interface LiteraryQuote {
  id: string;
  text: string;
  author: string;
  work?: string;
  isActive: boolean;
}

export interface SiteSettings {
  bookOfTheDayId: string;
  activeQuoteId?: string;
  announcement?: string;
  freeShippingThreshold?: number;
  shippingFee?: number;
}

export interface UserProfile {
  uid: string;
  displayName?: string;
  email: string;
  phone?: string;
  city?: string;
  address?: string;
  createdAt?: string;
}

export interface CartItem {
  bookId: string;
  quantity: number;
  updatedAt?: string;
}

export interface Review {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export type OrderStatus =
  | 'Gözləmədə'
  | 'Təsdiqləndi'
  | 'Hazırlanır'
  | 'Çatdırılmada'
  | 'Tamamlandı'
  | 'Ləğv edildi';

export interface OrderItemSnapshot {
  bookId: string;
  title: string;
  authorName: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note?: string;
  paymentMethod: 'cash' | 'card';
  status: OrderStatus;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}
