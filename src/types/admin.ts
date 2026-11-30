export interface LocalizedText {
  en: string;
  mr: string;
  hi: string;
}

export interface GallerySlide {
  label: string;
  caption: string;
  imageUrl?: string;
  publicId?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin';
}

export interface AdminProduct {
  _id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  category: string;
  brand: string;
  price: number;
  unit: string;
  showPrice: boolean;
  inStock: boolean;
  isFeatured: boolean;
  badge: string;
  isPremium: boolean;
  rating: number;
  reviewCount: number;
  packSizes: string[];
  highlights: string[];
  keyBenefits: string[];
  usageInstructions: string[];
  gallerySlides: GallerySlide[];
  image: string;
  imagePublicId: string;
  createdAt?: string;
}

export type CropSeason = 'kharif' | 'rabi' | 'summer' | 'annual';

export interface AdminCropGuide {
  _id: string;
  slug: string;
  name: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  season: CropSeason;
  sowingShort: string;
  sowingSeason: string;
  harvestTime: string;
  soil: string;
  water: string;
  isPopular: boolean;
  keyTips: string[];
  commonDiseases: string[];
  gallerySlides: GallerySlide[];
}

export type ServiceIconKey =
  | 'consultation'
  | 'soil'
  | 'fertilizer'
  | 'pest'
  | 'disease'
  | 'farming'
  | 'weather'
  | 'schemes';

export interface AdminService {
  _id: string;
  slug: string;
  title: LocalizedText;
  shortDesc: LocalizedText;
  highlights: string[];
  icon: ServiceIconKey;
  whatsappPrompt: string;
  isActive: boolean;
  order: number;
}

export type EnquiryStatus = 'new' | 'contacted' | 'resolved';

export interface AdminEnquiry {
  _id: string;
  name: string;
  mobile: string;
  email: string;
  subject: string;
  message: string;
  locale: 'en' | 'mr' | 'hi';
  productSlug: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
}