export type CategoryId =
  | 'arabic_cinema'
  | 'foreign_action'
  | 'foreign_drama'
  | 'foreign_scifi'
  | 'kube_originals';

export interface CategoryInfo {
  id: CategoryId;
  titleAr: string;
  order: number;
  descriptionAr: string;
}

export const CATEGORIES_ORDERED: CategoryInfo[] = [
  {
    id: 'arabic_cinema',
    titleAr: 'عربي',
    order: 1,
    descriptionAr: 'أحدث الأفلام والمسلسلات العربية والمصرية والخليجية الحصرية'
  },
  {
    id: 'foreign_action',
    titleAr: 'أكشن وإثارة',
    order: 2,
    descriptionAr: 'أقوى أفلام ومسلسلات الأكشن والإثارة الأجنبية المترجمة 4K'
  },
  {
    id: 'foreign_drama',
    titleAr: 'دراما أجنبية',
    order: 3,
    descriptionAr: 'روائع المسلسلات والأفلام الدرامية الأجنبية المترجمة كاملة'
  },
  {
    id: 'foreign_scifi',
    titleAr: 'خيال ورعب',
    order: 4,
    descriptionAr: 'أفلام ومسلسلات الخيال العلمي والغموض والرعب المترجمة'
  }
];

export interface ServerSource {
  id: string;
  name: string;
  url: string;
  quality?: string;
  type?: 'embed' | 'direct' | 'youtube';
}

export interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  description?: string;
  duration?: string;
  thumbnail?: string;
  views?: number;
  servers: ServerSource[];
  downloadUrl?: string;
}

export interface Season {
  id: string;
  seasonNumber: number;
  title: string;
  episodes: Episode[];
}

export type MediaType = 'movie' | 'series';

export interface MediaItem {
  id: string;
  title: string;
  originalTitle?: string;
  type: MediaType;
  categoryId: CategoryId;
  synopsis: string;
  posterUrl: string;
  backdropUrl: string;
  releaseYear: number;
  rating?: number;
  ageRating?: string;
  genres: string[];
  duration?: string;
  isFeatured?: boolean;
  views: number;
  isKubeOriginal?: boolean;
  keywords?: string[];
  servers?: ServerSource[];
  downloadUrl?: string;
  seasons?: Season[];
  createdAt: string;
  updatedAt?: string;
}

export interface AdminUser {
  username: string;
  role: 'admin';
  isAuthenticated: boolean;
}

export interface AdSettings {
  isEnabled: boolean;
  headerScript: string;
  playerBannerHtml: string;
  homeBannerHtml: string;
}
