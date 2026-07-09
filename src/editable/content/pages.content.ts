import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: `${slot4BrandConfig.siteName} — Local Directory & Journal`,
      description:
        'The Local Directory of places worth visiting, and the Journal of stories worth reading. One connected home for both.',
      openGraphTitle: `${slot4BrandConfig.siteName} — Local Directory & Journal`,
      openGraphDescription:
        'Discover neighbourhood businesses and thoughtful stories on one connected surface.',
      keywords: ['local directory', 'neighbourhood businesses', 'stories', 'city guides', 'journal'],
    },
    hero: {
      badge: 'Directory · Journal',
      title: ['Local places.', 'Slow reads.'],
      description:
        'A quieter corner for the neighbourhood — hand-picked businesses in the Local Directory and unhurried Stories & Guides in the Journal.',
      primaryCta: { label: 'Browse the directory', href: '/listing' },
      secondaryCta: { label: 'Open the journal', href: '/article' },
      searchPlaceholder: 'Search for a place, a topic, a story…',
      focusLabel: 'In focus',
      featureCardBadge: 'This week on the shelf',
      featureCardTitle: 'The latest additions shape the front of the site.',
      featureCardDescription:
        'Fresh places and new stories rotate through the cover as they are published.',
    },
    intro: {
      badge: 'What we are',
      title: 'Two surfaces, one calm home — a directory and a journal.',
      paragraphs: [
        'The Local Directory holds the places you can actually visit — with hours, addresses, and honest signals.',
        'The Journal is where the reads live — city guides, quiet essays, and the kind of long-form you save for the weekend.',
        'Move between them without losing your place. The whole point of one house is that the doors are always open.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Directory listings with map, hours, contact, and photos.',
        'Journal reads set on an editorial column — no clutter.',
        'A calmer rhythm across every page, from hero to footer.',
        'Curation over volume — every entry has to earn its spot.',
      ],
      primaryLink: { label: 'Browse the directory', href: '/listing' },
      secondaryLink: { label: 'Open the journal', href: '/article' },
    },
    stats: {
      eyebrow: 'By the numbers',
      title: 'A small platform, mostly on purpose.',
      items: [
        { value: 'Local', label: 'First' },
        { value: 'Slow', label: 'By design' },
        { value: 'Curated', label: 'Not crawled' },
        { value: 'Ad-light', label: 'On purpose' },
      ],
    },
    value: {
      eyebrow: 'Why bother',
      title: 'Made for the reader and the visitor — not the algorithm.',
      items: [
        {
          title: 'Real details',
          description:
            'Addresses that match. Hours that are current. Photos taken by someone who was actually there.',
        },
        {
          title: 'Unhurried reads',
          description:
            'Long-form set on an editorial column. Room to breathe between paragraphs.',
        },
        {
          title: 'One connected surface',
          description:
            'The Directory and the Journal live under the same roof — one nav, one voice, one visual system.',
        },
        {
          title: 'Small on purpose',
          description:
            'Fewer entries done well beats an infinite scroll of noise. Every listing earns its spot.',
        },
      ],
    },
    process: {
      eyebrow: 'How it works',
      title: 'From an empty page to a full shelf.',
      steps: [
        { number: '01', title: 'Send it in', body: 'Submit a place or a story with a few clean details.' },
        { number: '02', title: 'We check', body: 'Hours, address, links, photos — the boring bits that matter.' },
        { number: '03', title: 'Set the tone', body: 'Copy is trimmed to the calm voice of the rest of the site.' },
        { number: '04', title: 'Publish', body: 'It goes live on the Directory or the Journal, wherever it fits.' },
      ],
    },
    faq: {
      eyebrow: 'Common questions',
      title: 'Answers before you ask.',
      items: [
        {
          q: 'Who is this for?',
          a: 'Anyone who wants a quieter way to find neighbourhood places and thoughtful reading in one spot.',
        },
        {
          q: 'How do listings get added?',
          a: 'Owners or readers submit; we verify hours, address, and photos before publishing.',
        },
        {
          q: 'Do you charge?',
          a: 'The Directory and the Journal are free to browse. Featured slots and premium placement are optional.',
        },
        {
          q: 'Can I contribute a story?',
          a: 'Yes. Send a short pitch through the contact page — we like well-told local writing.',
        },
      ],
    },
    cta: {
      badge: 'Come inside',
      title: 'Add a place. Send a story. Stay a while.',
      description:
        'Submit a business to the Local Directory, or a piece to the Journal. Everything gets a careful read.',
      primaryCta: { label: 'Submit', href: '/create' },
      secondaryCta: { label: 'Say hello', href: '/contact' },
    },
    taskSection: {
      heading: 'Fresh in {label}',
      descriptionSuffix: 'The latest additions in this shelf.',
    },
  },
  about: {
    badge: 'About',
    title: 'A calmer, clearer way to find and read.',
    description: '',
    paragraphs: [
      'The Directory is what you open when you want to actually visit somewhere — hours, address, contact, and a map that works.',
      'The Journal is what you open when you want to sit down and read — long-form essays, quiet guides, and the occasional short.',
      'Both surfaces share one voice, one visual language, and one goal: fewer things, better told.',
    ],
    values: [
      {
        title: 'Verified over voluminous',
        description: 'Every listing gets a check — address, hours, phone. If it is not right, it does not go in.',
      },
      {
        title: 'Editorial calm',
        description: 'Reads are set on a proper column with real hierarchy. Nothing shouts.',
      },
      {
        title: 'Local first',
        description: 'This is a shelf, not a marketplace. The neighbourhood comes before the algorithm.',
      },
    ],
  },
  contact: {
    eyebrow: `Get in touch`,
    title: 'A message-shaped door, not a form-shaped wall.',
    description:
      'Add a listing to the Local Directory. Pitch a piece to the Journal. Fix a detail on your own page. Tell us what you need — no wrong lane.',
    formTitle: 'Send a note',
  },
  search: {
    metadata: {
      title: 'Search',
      description: 'Search across the Local Directory and Stories & Guides.',
    },
    hero: {
      badge: 'Search',
      title: 'Find a place. Find a story.',
      description:
        'One box, both shelves. Type a name, a topic, or a category — we look across the Directory and the Journal.',
      placeholder: 'Try a neighbourhood, a topic, or a business name',
    },
    resultsTitle: 'Fresh across both shelves',
  },
  create: {
    metadata: {
      title: 'Submit',
      description: 'Submit a listing or a story.',
    },
    locked: {
      badge: 'Sign in required',
      title: 'Sign in to submit a listing or a story.',
      description:
        'Members can submit to the Local Directory and pitch to the Journal. Sign in or create an account to open the submit window.',
    },
    hero: {
      badge: 'Submit',
      title: 'Add a place, or send in a story.',
      description:
        'Pick the shelf, fill the details, keep it honest. We review every entry before it goes live.',
    },
    formTitle: 'Submission details',
    submitLabel: 'Send it in',
    successTitle: 'Thanks — we have it. Expect a reply soon.',
  },
  auth: {
    login: {
      metadataDescription: 'Sign in to your account.',
      badge: 'Members',
      title: 'Welcome back.',
      description:
        'Sign in to submit a listing to the Directory, pitch a piece to the Journal, or manage what you have already sent.',
      formTitle: 'Sign in',
      submitLabel: 'Continue',
      noAccount: 'That email and password did not match. Create an account first.',
      success: 'Signed in. Taking you home…',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create your account.',
      badge: 'New here',
      title: 'Create an account.',
      description:
        'An account lets you submit to the Local Directory, send pitches to the Journal, and keep an eye on your submissions.',
      formTitle: 'Get started',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account ready. Taking you home…',
      loginCta: 'Sign in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Also in the Journal',
      fallbackTitle: 'Story',
    },
    listing: {
      relatedTitle: 'More from the Directory',
      fallbackTitle: 'Place',
    },
    image: {
      relatedTitle: 'More visuals',
      fallbackTitle: 'Image post',
    },
    profile: {
      relatedTitle: 'Related reads',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit official site',
    },
  },
} as const
