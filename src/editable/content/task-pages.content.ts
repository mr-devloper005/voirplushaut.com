import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
  displayLabel: string
  displayLabelSingular: string
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Journal',
    headline: 'Stories & Guides worth the slow scroll.',
    description:
      'Essays, city guides, deep dives, and quiet reads. Curated for anyone who likes context before a click.',
    filterLabel: 'Choose a topic',
    secondaryNote: 'Long-form deserves space. This shelf is unhurried on purpose.',
    chips: ['Slow reads', 'City guides', 'Deep dives'],
    displayLabel: 'Stories & Guides',
    displayLabelSingular: 'Story',
  },
  classified: {
    eyebrow: 'Marketplace',
    headline: 'Time-sensitive offers, moves, and finds.',
    description:
      'Quick, practical posts you can act on today. Fewer words, more signal.',
    filterLabel: 'Filter marketplace',
    secondaryNote: 'Speed and clarity come first here.',
    chips: ['Live offers', 'Local deals', 'Act fast'],
    displayLabel: 'Marketplace',
    displayLabelSingular: 'Offer',
  },
  sbm: {
    eyebrow: 'Shelf',
    headline: 'Bookmarks worth keeping.',
    description:
      'Handpicked tools, references, and links. A shelf, not a firehose.',
    filterLabel: 'Filter shelf',
    secondaryNote: 'Curation over volume — every entry earned the shelf.',
    chips: ['Curated', 'Reference', 'Saved'],
    displayLabel: 'The Shelf',
    displayLabelSingular: 'Resource',
  },
  profile: {
    eyebrow: 'People',
    headline: 'Creators, owners, and neighbours.',
    description:
      'The humans behind the businesses and stories. Identity first, follow-through second.',
    filterLabel: 'Filter people',
    secondaryNote: 'Reputation is the whole point of a profile page.',
    chips: ['Owners', 'Creators', 'Trusted'],
    displayLabel: 'People',
    displayLabelSingular: 'Profile',
  },
  pdf: {
    eyebrow: 'Library',
    headline: 'Downloadable guides & references.',
    description:
      'Reports, guides, files. Keepable, printable, sharable.',
    filterLabel: 'Filter document type',
    secondaryNote: 'A quiet library for the long-form file.',
    chips: ['Guides', 'Reports', 'Reference'],
    displayLabel: 'Library',
    displayLabelSingular: 'Document',
  },
  listing: {
    eyebrow: 'Directory',
    headline: 'The Local Directory — places worth visiting.',
    description:
      'Businesses, spots, and services you can actually walk into. Address, phone, hours, and honest signals — no filler.',
    filterLabel: 'Filter category',
    secondaryNote: 'Verified details. Real photos. The kind of directory you would share with a friend.',
    chips: ['Verified', 'Local first', 'With hours'],
    displayLabel: 'Local Directory',
    displayLabelSingular: 'Place',
  },
  image: {
    eyebrow: 'Portfolio',
    headline: 'Image-led posts, gallery-first.',
    description:
      'Visual stories, portfolios, and shots that carry the page themselves.',
    filterLabel: 'Filter visuals',
    secondaryNote: 'Let the frame do the talking.',
    chips: ['Gallery', 'Visual', 'Portfolio'],
    displayLabel: 'Portfolio',
    displayLabelSingular: 'Image post',
  },
} satisfies Record<TaskKey, TaskPageVoice>

/** Display label for a task, used everywhere the user sees the category name. */
export function getTaskDisplayLabel(task: TaskKey) {
  return taskPageVoices[task]?.displayLabel || task
}

export function getTaskDisplayLabelSingular(task: TaskKey) {
  return taskPageVoices[task]?.displayLabelSingular || task
}
