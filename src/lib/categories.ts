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
    badge: "bg-fuchsia-600/90 text-white shadow-sm",
  },
  conference: {
    label: "Conference",
    plural: "Conferences",
    gradient: "from-sky-400 via-blue-600 to-indigo-900",
    badge: "bg-sky-600/90 text-white shadow-sm",
  },
  sports: {
    label: "Sports",
    plural: "Sports",
    gradient: "from-lime-400 via-emerald-600 to-teal-900",
    badge: "bg-emerald-600/90 text-white shadow-sm",
  },
  theatre: {
    label: "Theatre",
    plural: "Theatre",
    gradient: "from-amber-400 via-orange-600 to-rose-900",
    badge: "bg-amber-600/90 text-white shadow-sm",
  },
};