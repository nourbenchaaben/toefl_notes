"use client";

import {
  AlertTriangle,
  BookOpen,
  BookmarkCheck,
  BookMarked,
  ClipboardList,
  Copy,
  FileText,
  Headphones,
  Home,
  Layers,
  LayoutGrid,
  Lightbulb,
  MessageSquare,
  NotebookPen,
  PenLine,
  Search,
  Sparkles,
  Star,
  Target,
  Type,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import type { CategoryId, SectionId, ViewId } from "@/lib/types";

export const SectionIcon: Record<SectionId, LucideIcon> = {
  reading: BookOpen,
  listening: Headphones,
  speaking: MessageSquare,
  writing: PenLine,
};

export const CategoryIcon: Record<CategoryId, LucideIcon> = {
  vocabulary: Type,
  flashcards: Layers,
  tips: Lightbulb,
  methods: Target,
  templates: ClipboardList,
  expressions: Sparkles,
  mistakes: AlertTriangle,
  personal: NotebookPen,
};

export const ViewIcon: Record<Exclude<ViewId, "search">, LucideIcon> = {
  home: Home,
  reading: BookOpen,
  listening: Headphones,
  speaking: MessageSquare,
  writing: PenLine,
  vocabulary: BookMarked,
  flashcards: Layers,
  "all-notes": LayoutGrid,
};

export const BrandIcon = BookmarkCheck;
export const SearchIcon = Search;
export const CopyIcon = Copy;
export const FavoriteIcon = Star;
export const AddIcon = WandSparkles;
export const FileIcon = FileText;
