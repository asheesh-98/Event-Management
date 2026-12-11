import {
  Drama,
  Music2,
  Presentation,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/lib/types";

export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  concert: Music2,
  conference: Presentation,
  sports: Trophy,
  theatre: Drama,
};