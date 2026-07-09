import type { TaskKey } from "@/lib/site-config";

export const slot4TaskSupport = {
  article: true,
  classified: false,
  sbm: false,
  profile: false,
  pdf: false,
  listing: true,
  image: false,
} satisfies Record<TaskKey, boolean>;

export const slot4TaskNotes = {
  article: "Journal shelf and detail backlinks",
  classified: "Marketplace shelf and detail backlinks",
  sbm: "Bookmark shelf and detail backlinks",
  profile: "Profile pages",
  pdf: "Library shelf and detail backlinks",
  listing: "Local Directory shelf and detail backlinks",
  image: "Portfolio shelf and detail backlinks",
} satisfies Record<TaskKey, string>;
