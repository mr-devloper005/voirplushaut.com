import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'Directory & Journal',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: 'Directory & Journal',
    primaryLinks: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Get started', href: '/signup' },
      secondary: { label: 'Sign in', href: '/login' },
    },
  },
  footer: {
    tagline: 'Directory & Journal',
    description:
      'A quiet home for the places worth visiting and the stories worth reading — one connected surface for the local directory and the journal.',
    ctaStrip: {
      headline: 'Add a place. Send a story. Reach the neighbourhood.',
      primary: { label: 'Submit', href: '/create' },
      secondary: { label: 'Get in touch', href: '/contact' },
    },
    columns: [
      {
        title: 'Discover',
        links: [
          { label: 'Local Directory', href: '/listing' },
          { label: 'Stories & Guides', href: '/article' },
          { label: 'Search', href: '/search' },
        ],
      },
      {
        title: 'Resources',
        links: [
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
        ],
      },
      {
        title: 'Account',
        links: [
          { label: 'Sign in', href: '/login' },
          { label: 'Get started', href: '/signup' },
          { label: 'Submit', href: '/create' },
        ],
      },
    ],
    social: [
      { label: 'Instagram', href: '#' },
      { label: 'Twitter', href: '#' },
      { label: 'RSS', href: '#' },
    ],
    bottomNote: 'A calm corner of the internet for the local and the well-told.',
  },
  commonLabels: {
    readMore: 'Keep reading',
    viewAll: 'See all',
    explore: 'Explore',
    latest: 'Fresh in',
    related: 'Also worth a look',
    published: 'Published',
  },
} as const
