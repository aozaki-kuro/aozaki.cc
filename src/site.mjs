export const site = {
  name: 'Aozaki',
  description: 'Aozaki\'s Profile',
  url: 'https://aozaki.cc',
  twitterHandle: '@Aozaki__',
  twitterCard: 'https://aozaki.cc/twitter-card.jpg',
  analytics: {
    src: 'https://sight.aozaki.cc/api/script.js',
    siteId: '1211d1a9e1b3',
  },
  avatar: {
    src: '/images/avatar-240.webp',
    srcset: '/images/avatar-120.webp 1x, /images/avatar-240.webp 2x',
    alt: 'Aozaki\'s avatar',
    width: 120,
    height: 120,
  },
  sinceYear: 2014,
}

export const bioRows = [
  [
    { label: 'Doctor', icon: 'fa6-solid:stethoscope' },
    { label: 'Cardiologist', icon: 'fa6-solid:heart-pulse' },
    { label: 'MD', icon: 'fa6-solid:graduation-cap' },
  ],
  [
    { label: 'Photographer', icon: 'fa6-solid:camera-retro' },
    { label: 'Audiophile', icon: 'fa6-solid:headphones-simple' },
    { label: 'Cinephile', icon: 'fa6-solid:film' },
  ],
]

export const linkGroups = [
  {
    primary: true,
    items: [
      {
        name: 'My Blog',
        href: 'https://blog.aozaki.cc/',
        icon: 'fa6-solid:feather-pointed',
        featured: true,
      },
      {
        name: 'Twitter',
        href: 'https://310.im/x',
        icon: 'fa6-brands:twitter',
        external: true,
        rel: 'noopener noreferrer',
      },
      {
        name: 'Mastodon',
        href: 'https://310.im/ms',
        icon: 'fa6-brands:mastodon',
        external: true,
        rel: 'me noopener noreferrer',
      },
      {
        name: 'GitHub',
        href: 'https://310.im/gh',
        icon: 'fa6-brands:github',
        external: true,
        rel: 'noopener noreferrer',
      },
    ],
  },
  {
    items: [
      {
        name: 'DouYin',
        href: 'https://310.im/dy',
        icon: 'fa6-brands:tiktok',
        external: true,
        rel: 'noopener noreferrer',
      },
      {
        name: 'Red Note',
        href: 'https://310.im/xhs',
        icon: 'fa6-solid:book-bookmark',
        external: true,
        rel: 'noopener noreferrer',
      },
    ],
  },
  {
    items: [
      {
        name: 'Discord',
        href: 'https://310.im/dc',
        icon: 'fa6-brands:discord',
        external: true,
        rel: 'me noopener noreferrer',
      },
      {
        name: 'Telegram',
        href: 'https://310.im/tg',
        icon: 'fa6-brands:telegram',
        external: true,
        rel: 'me noopener noreferrer',
      },
      {
        name: 'i#aozaki.cc',
        href: 'mailto:i@aozaki.cc',
        icon: 'fa6-solid:envelope',
      },
    ],
  },
]
