import type { Category } from "./validation";

type CategoryMeta = {
  label: string;
  plural: string;
  gradient: string;
  badge: string;
};

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  concert: {
    label: "Concert",
    plural: "Concerts",
    gradient: "from-fuchsia-500 via-purple-600 to-indigo-900",
    badge: "bg-fuchsia-500/12 text-fuchsia-700 dark:text-fuchsia-300",
  },
  conference: {
    label: "Conference",
    plural: "Conferences",
    gradient: "from-sky-400 via-blue-600 to-indigo-900",
    badge: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  },
  sports: {
    label: "Sports",
    plural: "Sports",
    gradient: "from-lime-400 via-emerald-600 to-teal-900",
    badge: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
  theatre: {
    label: "Theatre",
    plural: "Theatre",
    gradient: "from-amber-400 via-orange-600 to-rose-900",
    badge: "bg-amber-500/14 text-amber-700 dark:text-amber-300",
  },
};