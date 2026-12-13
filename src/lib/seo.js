const routeMetadata = {
  '/': {
    title: 'Zeal Icon Advertisement | Photography & Films in Pune',
    description: 'Photography-first creative media, films and visual campaigns from Zeal Icon Advertisement in Pune.',
  },
  '/photography': {
    title: 'Photography Portfolio | Zeal Icon Advertisement',
    description: 'Explore wedding, commercial, fashion, hospitality, real estate, corporate and event photography samples from Zeal Icon Advertisement.',
  },
  '/videography': {
    title: 'Videography & Behind the Scenes | Zeal Icon Advertisement',
    description: 'Explore wedding film and behind-the-scenes video demos for movies, webseries and music videos from Zeal Icon Advertisement.',
  },
  '/magazines': {
    title: 'Magazines Coming Soon | Zeal Icon Advertisement',
    description: 'Editorial magazine issues from Zeal Icon Advertisement are in preparation. Contact the studio for current photography services.',
  },
  '/articles': {
    title: 'Articles Coming Soon | Zeal Icon Advertisement',
    description: 'Stories and creative ideas from Zeal Icon Advertisement are in preparation. Contact the studio for current photography services.',
  },
  '/about': {
    title: 'About Zeal Icon Advertisement | Pune Creative Media Studio',
    description: 'Meet Zeal Icon Advertisement, a Pune photography-first creative media studio for photography, films and visual campaigns.',
  },
  '/contact': {
    title: 'Contact Zeal Icon Advertisement | Pune',
    description: 'Contact Zeal Icon Advertisement in Pune about photography, wedding films, events and creative campaigns.',
  },
}

export function getRouteMetadata(pathname) {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  return routeMetadata[normalizedPath] || {
    title: 'Page Not Found | Zeal Icon Advertisement',
    description: 'The requested Zeal Icon Advertisement page could not be found.',
    noIndex: true,
  }
}