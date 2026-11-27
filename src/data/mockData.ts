import { MediaItem } from '../types';

export const INITIAL_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'kube-ar-1',
    title: 'ولاد رزق 3: القاضية',
    originalTitle: 'Welad Rizk 3: El Qadia',
    type: 'movie',
    categoryId: 'arabic_cinema',
    synopsis: 'تتغير حياة الإخوة رزق للأبد حين يجدون أنفسهم في مواجهة عملية سطو تاريخية في الرياض تضعهم أمام أشرس خصم واجهوه على الإطلاق.',
    posterUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1400&q=80',
    releaseYear: 2024,
    rating: 8.6,
    ageRating: '+16',
    genres: ['أكشن', 'جريمة', 'مصري'],
    duration: 'ساعتان و 10 د',
    isFeatured: true,
    views: 48200,
    isKubeOriginal: true,
    keywords: ['فيلم ولاد رزق 3 كامل', 'مشاهدة ولاد رزق 3 القاضية', 'افلام عربية 2024', 'كيوبي موفي'],
    servers: [
      {
        id: 'srv-ar1-1',
        name: 'سيرفر VIP الذهبي',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        quality: '1080p FHD',
        type: 'direct'
      },
      {
        id: 'srv-ar1-2',
        name: 'سيرفر 1 (FHD)',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        quality: '1080p',
        type: 'direct'
      }
    ],
    createdAt: '2025-01-20'
  },
  {
    id: 'kube-ar-2',
    title: 'الحشاشين',
    originalTitle: 'El Hashashin',
    type: 'series',
    categoryId: 'arabic_cinema',
    synopsis: 'ملحمة تاريخية عربية ترصد سيرة حسن الصباح وتأسيس طائفة الحشاشين في القرن الحادي عشر الميلادي وسط الصراعات السياسية والعسكرية.',
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1400&q=80',
    releaseYear: 2024,
    rating: 8.9,
    ageRating: '+16',
    genres: ['تاريخي', 'دراما', 'مسلسل عربي'],
    isFeatured: false,
    views: 64100,
    isKubeOriginal: true,
    keywords: ['مسلسل الحشاشين كامل', 'مشاهدة الحشاشين الحلقة 30', 'مسلسلات عربية'],
    seasons: [
      {
        id: 's-ar2-1',
        seasonNumber: 1,
        title: 'الموسم الأول',
        episodes: [
          {
            id: 'ep-ar2-1',
            episodeNumber: 1,
            title: 'الحلقة 1',
            description: 'بداية رحلة حسن الصباح في بلاد فارس وتشكيل التحالف السري الأول.',
            duration: '52 دقيقة',
            servers: [
              {
                id: 's1',
                name: 'سيرفر VIP',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                quality: '1080p',
                type: 'direct'
              }
            ]
          },
          {
            id: 'ep-ar2-2',
            episodeNumber: 2,
            title: 'الحلقة 2',
            description: 'الاستيلاء على قلعة ألموت ومواجهة جيوش السلاجقة.',
            duration: '48 دقيقة',
            servers: [
              {
                id: 's1',
                name: 'سيرفر VIP',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                quality: '1080p',
                type: 'direct'
              }
            ]
          }
        ]
      }
    ],
    createdAt: '2025-01-19'
  },
  {
    id: 'kube-act-1',
    title: 'جون ويك: الفصل الرابع',
    originalTitle: 'John Wick: Chapter 4',
    type: 'movie',
    categoryId: 'foreign_action',
    synopsis: 'يكشف جون ويك طريقاً لهزيمة المجلس الأعلى، لكن قبل أن ينال حريته عليه مواجهة عدو جديد يتحالف مع قوى عالمية في باريس وبرلين وطوكيو.',
    posterUrl: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1400&q=80',
    releaseYear: 2023,
    rating: 9.1,
    ageRating: '+18',
    genres: ['أكشن', 'إثارة', 'جريمة'],
    duration: 'ساعتان و 49 د',
    isFeatured: false,
    views: 59400,
    keywords: ['فيلم جون ويك 4 مترجم', 'John Wick 4 مترجم كامل 4K', 'افلام اكشن اجنبي'],
    servers: [
      {
        id: 'srv-act1-1',
        name: 'سيرفر VIP',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        quality: '4K UHD',
        type: 'direct'
      }
    ],
    createdAt: '2025-01-18'
  },
  {
    id: 'kube-act-2',
    title: 'الولد (ذا بويز)',
    originalTitle: 'The Boys',
    type: 'series',
    categoryId: 'foreign_action',
    synopsis: 'فريق من المراقبين السريين يواجهون مجموعة من الأبطال الخارقين الفاسدين الذين يسيئون استغلال قدراتهم الخارقة تحت غطاء الشهرة.',
    posterUrl: 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1400&q=80',
    releaseYear: 2024,
    rating: 8.8,
    ageRating: '+18',
    genres: ['أكشن', 'تشويق', 'مترجم'],
    views: 42300,
    keywords: ['مسلسل The Boys مترجم', 'مسلسلات اكشن اجنبية مترجمة'],
    seasons: [
      {
        id: 's-act2-1',
        seasonNumber: 1,
        title: 'الموسم الأول',
        episodes: [
          {
            id: 'ep-act2-1',
            episodeNumber: 1,
            title: 'الحلقة 1',
            description: 'بداية الصراع الدموي مع شركة فوت والمواجهة الأولى.',
            duration: '55 دقيقة',
            servers: [
              {
                id: 's1',
                name: 'سيرفر VIP',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                quality: '1080p',
                type: 'direct'
              }
            ]
          }
        ]
      }
    ],
    createdAt: '2025-01-17'
  },
  {
    id: 'kube-dr-1',
    title: 'أوبنهايمر',
    originalTitle: 'Oppenheimer',
    type: 'movie',
    categoryId: 'foreign_drama',
    synopsis: 'القصة الملحمية لعالم الفيزياء النظري جي روبرت أوبنهايمر ودوره المحوري في تطوير القنبلة الذرية وما تبعه من أزمات أخلاقية وسياسية.',
    posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1400&q=80',
    releaseYear: 2023,
    rating: 9.0,
    ageRating: '+16',
    genres: ['دراما', 'سيرة ذاتية', 'تاريخي'],
    duration: '3 ساعات',
    views: 51700,
    keywords: ['فيلم Oppenheimer مترجم', 'مشاهدة فيلم اوبنهايمر مترجم كامل HD'],
    servers: [
      {
        id: 'srv-dr1-1',
        name: 'سيرفر VIP',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        quality: '1080p FHD',
        type: 'direct'
      }
    ],
    createdAt: '2025-01-16'
  },
  {
    id: 'kube-dr-2',
    title: 'الخلافة (Succession)',
    originalTitle: 'Succession',
    type: 'series',
    categoryId: 'foreign_drama',
    synopsis: 'صراع شرس ومكائد عائلية داخل إمبراطورية إعلامية عالمية عندما يبدأ الأب الملياردير بالتفكير في التنازل عن السيطرة.',
    posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?w=1400&q=80',
    releaseYear: 2023,
    rating: 9.2,
    ageRating: '+16',
    genres: ['دراما', 'تشويق', 'مترجم'],
    views: 37800,
    keywords: ['مسلسل Succession مترجم', 'مسلسلات دراما اجنبية مترجمة'],
    seasons: [
      {
        id: 's-dr2-1',
        seasonNumber: 1,
        title: 'الموسم الأول',
        episodes: [
          {
            id: 'ep-dr2-1',
            episodeNumber: 1,
            title: 'الحلقة 1',
            description: 'احتفال عيد الميلاد الثمانين يتحول إلى ساحة معركة على الخلافة.',
            duration: '58 دقيقة',
            servers: [
              {
                id: 's1',
                name: 'سيرفر VIP',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
                quality: '1080p',
                type: 'direct'
              }
            ]
          }
        ]
      }
    ],
    createdAt: '2025-01-15'
  },
  {
    id: 'kube-sci-1',
    title: 'كثيب: الجزء الثاني',
    originalTitle: 'Dune: Part Two',
    type: 'movie',
    categoryId: 'foreign_scifi',
    synopsis: 'يتحد بول أتريديس مع تشاني وشعب الفريمن في صحراء أراكيس لخوض حرب الانتقام ضد المتآمرين الذين دمروا عائلته وإنقاذ مستقبل الكون.',
    posterUrl: 'https://images.unsplash.com/photo-1506466010722-395aa2bef877?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1400&q=80',
    releaseYear: 2024,
    rating: 9.1,
    ageRating: '+13',
    genres: ['خيال علمي', 'مغامرة', 'ملحمي'],
    duration: 'ساعتان و 46 د',
    views: 53400,
    keywords: ['فيلم Dune 2 مترجم', 'مشاهدة فيلم كثيب الجزء الثاني مترجم كامل 4K'],
    servers: [
      {
        id: 'srv-sci1-1',
        name: 'سيرفر VIP',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        quality: '4K UHD',
        type: 'direct'
      }
    ],
    createdAt: '2025-01-14'
  },
  {
    id: 'kube-sci-2',
    title: 'الأخيرة منا (The Last of Us)',
    originalTitle: 'The Last of Us',
    type: 'series',
    categoryId: 'foreign_scifi',
    synopsis: 'بعد عشرين عاماً من انهيار الحضارة الحديثة، يُكلف مهرب محنك بتهريب فتاة مراهقة عبر أمريكا المدمرة في رحلة بقاء قاسية.',
    posterUrl: 'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1400&q=80',
    releaseYear: 2024,
    rating: 9.0,
    ageRating: '+18',
    genres: ['خيال علمي', 'رعب', 'دراما'],
    views: 49900,
    keywords: ['مسلسل The Last of Us مترجم', 'مسلسلات رعب وخيال علمي مترجمة'],
    seasons: [
      {
        id: 's-sci2-1',
        seasonNumber: 1,
        title: 'الموسم الأول',
        episodes: [
          {
            id: 'ep-sci2-1',
            episodeNumber: 1,
            title: 'الحلقة 1',
            description: 'اندلاع العدوى وبداية رحلة جويل وإيلي للنجاة.',
            duration: '62 دقيقة',
            servers: [
              {
                id: 's1',
                name: 'سيرفر VIP',
                url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                quality: '1080p',
                type: 'direct'
              }
            ]
          }
        ]
      }
    ],
    createdAt: '2025-01-13'
  }
];
