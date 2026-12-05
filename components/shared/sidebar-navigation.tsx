"use client";

import { useState } from "react";
import {
  ChevronDown,
  Search,
  CheckCircle,
  FileText,
  Video,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface LessonNode {
  title: string;
  type: "lesson" | "checkpoint" | "workshop";
  completed?: boolean;
  id?: string;
}

interface ChapterNode {
  title: string;
  lessons: LessonNode[];
}

interface ModuleNode {
  title: string;
  chapters: ChapterNode[];
}

interface SidebarNavigationProps {
  modules?: ModuleNode[];
  courseId?: string;
  onModuleClick?: (moduleIndex: number) => void;
  onChapterClick?: (moduleIndex: number, chapterIndex: number) => void;
  onLessonClick?: (
    moduleIndex: number,
    chapterIndex: number,
    lessonIndex: number,
  ) => void;
  selectedModuleIndex?: number;
  selectedChapterIndex?: number;
  selectedLessonIndex?: number;
}

const defaultModules: ModuleNode[] = [
  {
    title: "Introduction to Problem Solving",
    chapters: [
      {
        title: "Chapter 1: Foundations",
        lessons: [
          { title: "What is Problem Solving?", type: "lesson" },
          { title: "Algorithmic Thinking", type: "lesson" },
          { title: "Checkpoint 1", type: "checkpoint", completed: true },
        ],
      },
    ],
  },
  {
    title: "Practical Software Engineering",
    chapters: [
      {
        title: "Chapter 1: SDLC",
        lessons: [
          { title: "Waterfall vs Agile", type: "lesson" },
          { title: "Scrum Fundamentals", type: "lesson" },
        ],
      },
    ],
  },
  {
    title: "Front End UI UX Development",
    chapters: [
      {
        title: "Chapter 1: Design Principles",
        lessons: [
          { title: "Color Theory", type: "lesson" },
          { title: "Typography Basics", type: "lesson" },
        ],
      },
    ],
  },
];

const typeIcons = {
  lesson: FileText,
  checkpoint: CheckCircle,
  workshop: Video,
};

export function SidebarNavigation({
  modules = defaultModules,
  onModuleClick,
  onChapterClick,
  onLessonClick,
  selectedModuleIndex,
  selectedChapterIndex,
  selectedLessonIndex,
}: SidebarNavigationProps) {
  const [expandedModules, setExpandedModules] = useState<string[]>([
    modules[0]?.title,
  ]);
  const [expandedChapters, setExpandedChapters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  const handleModuleClick = (moduleIndex: number) => {
    if (onModuleClick) onModuleClick(moduleIndex);
  };

  const handleChapterClick = (moduleIndex: number, chapterIndex: number) => {
    if (onChapterClick) onChapterClick(moduleIndex, chapterIndex);
  };

  const handleLessonClick = (
    moduleIndex: number,
    chapterIndex: number,
    lessonIndex: number,
  ) => {
    if (onLessonClick) onLessonClick(moduleIndex, chapterIndex, lessonIndex);
  };

  const toggleModule = (moduleIndex: number) => {
    setExpandedModules((prev) =>
      prev.includes(modules[moduleIndex]?.title ?? "")
        ? prev.filter((t) => t !== modules[moduleIndex]?.title)
        : [...prev, modules[moduleIndex]?.title].filter(Boolean),
    );
  };

  const toggleChapter = (chapterIndex: number) => {
    const chapterTitles = modules.flatMap((m) =>
      m.chapters.map((c) => c.title),
    );
    setExpandedChapters((prev) =>
      prev.includes(chapterTitles[chapterIndex] ?? "")
        ? prev.filter((t) => t !== chapterTitles[chapterIndex])
        : [...prev, chapterTitles[chapterIndex] ?? ""].filter(Boolean),
    );
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredModules = query
    ? modules
        .map((mod, moduleIndex) => {
          const moduleMatch = mod.title.toLowerCase().includes(query);
          const chapters = mod.chapters
            .map((ch, chapterIndex) => {
              const chapterMatch = ch.title.toLowerCase().includes(query);
              const lessons = ch.lessons
                .map((lesson, lessonIndex) => ({ lesson, lessonIndex }))
                .filter(
                  ({ lesson }) =>
                    moduleMatch ||
                    chapterMatch ||
                    lesson.title.toLowerCase().includes(query),
                );
              return { ch, chapterIndex, chapterMatch, lessons };
            })
            .filter(
              ({ chapterMatch, lessons, ch }) =>
                moduleMatch ||
                chapterMatch ||
                lessons.length > 0 ||
                ch.title.toLowerCase().includes(query),
            );
          return { mod, moduleIndex, moduleMatch, chapters };
        })
        .filter(
          ({ moduleMatch, chapters }) => moduleMatch || chapters.length > 0,
        )
    : modules.map((mod, moduleIndex) => ({
        mod,
        moduleIndex,
        moduleMatch: false,
        chapters: mod.chapters.map((ch, chapterIndex) => ({
          ch,
          chapterIndex,
          chapterMatch: false,
          lessons: ch.lessons.map((lesson, lessonIndex) => ({
            lesson,
            lessonIndex,
          })),
        })),
      }));

  if (collapsed) {
    return (
      <div className="w-16 border-r border-hairline h-full flex flex-col bg-canvas">
        <div className="p-sm border-b border-hairline flex items-center justify-center">
          <button
            onClick={() => setCollapsed(false)}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="w-10 h-10 flex items-center justify-center bg-surface-soft border border-hairline hover:bg-canvas text-ink transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-sm px-xs flex flex-col gap-xs">
          {modules.map((mod, moduleIndex) => (
            <button
              key={mod.title}
              onClick={() => {
                handleModuleClick(moduleIndex);
                setCollapsed(false);
              }}
              title={mod.title}
              aria-label={mod.title}
              className={cn(
                "h-10 w-full flex items-center justify-center text-caption font-700 border transition-colors cursor-pointer",
                selectedModuleIndex === moduleIndex
                  ? "bg-primary/10 border-primary text-ink"
                  : "bg-canvas border-hairline text-charcoal hover:bg-surface-soft",
              )}
            >
              {String(moduleIndex + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-72 border-r border-hairline h-full flex flex-col bg-canvas">
      <div className="p-lg border-b border-hairline flex items-center gap-sm">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mute" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SuperSkill name..."
            className="w-full h-10 pl-10 pr-md bg-surface-soft text-ink text-body-sm rounded-none border-b border-hairline-strong focus-visible:outline-none"
          />
        </div>
        <button
          onClick={() => setCollapsed(true)}
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          className="shrink-0 w-10 h-10 flex items-center justify-center bg-surface-soft border border-hairline hover:bg-canvas text-ink transition-colors cursor-pointer"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredModules.length === 0 && (
          <div className="px-lg py-lg text-caption text-mute">
            No results found.
          </div>
        )}
        {filteredModules.map(({ mod, moduleIndex, chapters }) => {
          const isModOpen = query ? true : expandedModules.includes(mod.title);
          const isModuleSelected = selectedModuleIndex === moduleIndex;
          return (
            <div key={mod.title} className="border-b border-hairline">
              <button
                onClick={() => {
                  handleModuleClick(moduleIndex);
                  toggleModule(moduleIndex);
                }}
                className={cn(
                  "w-full flex items-center justify-between px-lg py-md text-body-sm font-600 hover:bg-surface-soft transition-colors bg-transparent border-none cursor-pointer",
                  isModuleSelected && "bg-primary/10 text-ink",
                )}
              >
                {mod.title}
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    isModOpen && "rotate-180",
                  )}
                />
              </button>
              <AnimatePresence>
                {isModOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    {chapters.map(({ ch, chapterIndex, lessons }) => {
                      const isChOpen = query
                        ? true
                        : expandedChapters.includes(ch.title);
                      const isChapterSelected =
                        selectedModuleIndex === moduleIndex &&
                        selectedChapterIndex === chapterIndex;
                      return (
                        <div key={ch.title}>
                          <button
                            onClick={() => {
                              handleChapterClick(moduleIndex, chapterIndex);
                              toggleChapter(chapterIndex);
                            }}
                            className={cn(
                              "w-full flex items-center justify-between pl-xl pr-lg py-sm text-caption hover:bg-surface-soft bg-transparent border-none cursor-pointer",
                              isChapterSelected && "text-ink font-600",
                            )}
                          >
                            {ch.title}
                            <ChevronDown
                              className={cn(
                                "w-3 h-3 transition-transform",
                                isChOpen && "rotate-180",
                              )}
                            />
                          </button>
                          <AnimatePresence>
                            {isChOpen && (
                              <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: "auto" }}
                                exit={{ height: 0 }}
                                className="overflow-hidden"
                              >
                                {lessons.map(({ lesson, lessonIndex }) => {
                                  const Icon = typeIcons[lesson.type];
                                  const isLessonSelected =
                                    selectedModuleIndex === moduleIndex &&
                                    selectedChapterIndex === chapterIndex &&
                                    selectedLessonIndex === lessonIndex;
                                  return (
                                    <button
                                      key={
                                        lesson.id ?? lesson.title ?? lessonIndex
                                      }
                                      onClick={() =>
                                        handleLessonClick(
                                          moduleIndex,
                                          chapterIndex,
                                          lessonIndex,
                                        )
                                      }
                                      className={cn(
                                        "w-full flex items-center gap-md pl-xxl pr-lg py-xs text-caption hover:bg-surface-soft bg-transparent border-none cursor-pointer text-left",
                                        isLessonSelected &&
                                          "text-ink font-600 bg-primary/10",
                                        lesson.completed && "text-success",
                                      )}
                                    >
                                      <Icon className="w-3 h-3 shrink-0" />
                                      <span
                                        className={cn(
                                          lesson.completed && "line-through",
                                        )}
                                      >
                                        {lesson.title}
                                      </span>
                                    </button>
                                  );
                                })}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
