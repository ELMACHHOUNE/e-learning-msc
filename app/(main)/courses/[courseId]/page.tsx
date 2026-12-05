"use client";

import { useState, useEffect, useRef } from "react";
import DOMPurify from "dompurify";
import { SidebarNavigation } from "@/components/shared/sidebar-navigation";
import { Badge } from "@/components/ui";
import {
  BookOpen,
  FileText,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from "lucide-react";
import LogoSpinner from "@/components/shared/logo-spinner";
import { htmlToPlainText } from "@/lib/utils";

interface LessonNode {
  title: string;
  content: string;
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

interface CourseContent {
  id: string;
  title: string;
  description: string;
  coverImage?: string;
  durationInMonths: number;
  totalSessions: number;
  content: ModuleNode[];
}

type ContentTab = "courses" | "assessment" | "resources";

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const [course, setCourse] = useState<CourseContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ContentTab>("courses");
  const [selectedModuleIndex, setSelectedModuleIndex] = useState(0);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
  const [selectedLessonIndex, setSelectedLessonIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const readerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === readerRef.current);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!focusMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocusMode(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [focusMode]);

  const toggleFullscreen = async () => {
    if (focusMode) {
      setFocusMode(false);
      return;
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (!readerRef.current) {
        return;
      } else if (!document.fullscreenEnabled) {
        setFocusMode(true);
      } else {
        await readerRef.current.requestFullscreen();
      }
    } catch (e) {
      console.warn("Native fullscreen unavailable, using focus mode:", e);
      setFocusMode(true);
    }
  };

  const focusActive = isFullscreen || focusMode;

  useEffect(() => {
    async function fetchCourse() {
      const { courseId } = await params;
      try {
        const res = await fetch(`/api/courses/${courseId}`);
        if (res.ok) {
          const data = await res.json();
          setCourse(data);
        }
      } catch (e) {
        console.error("Failed to fetch course:", e);
      } finally {
        setLoading(false);
      }
    }
    fetchCourse();
  }, [params]);

  if (loading) {
    return (
      <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-64px)]">
        <div className="hidden lg:block shrink-0 w-72 border-r border-hairline bg-canvas">
          <LogoSpinner />
        </div>
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 flex items-center justify-center">
            <LogoSpinner />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-64px)]">
        <div className="hidden lg:block shrink-0 w-72 border-r border-hairline bg-canvas" />
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-body-md text-mute">Course not found</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Transform course content for SidebarNavigation
  const modules: ModuleNode[] = (course.content ?? []).map((mod) => ({
    title: mod.title,
    chapters: (mod.chapters ?? []).map((ch) => ({
      title: ch.title,
      lessons: (ch.lessons ?? []).map((les) => ({
        title: les.title,
        content: les.content ?? "",
        type: les.type,
        completed: les.completed ?? false,
        id: les.id,
      })),
    })),
  }));

  const selectedModule = modules[selectedModuleIndex];
  const selectedChapter = selectedModule?.chapters[selectedChapterIndex];
  const selectedLesson = selectedChapter?.lessons[selectedLessonIndex];

  const handleModuleClick = (index: number) => {
    setSelectedModuleIndex(index);
    setSelectedChapterIndex(0);
    setSelectedLessonIndex(0);
  };

  const handleChapterClick = (moduleIndex: number, chapterIndex: number) => {
    setSelectedModuleIndex(moduleIndex);
    setSelectedChapterIndex(chapterIndex);
    setSelectedLessonIndex(0);
  };

  const handleLessonClick = (
    moduleIndex: number,
    chapterIndex: number,
    lessonIndex: number,
  ) => {
    setSelectedModuleIndex(moduleIndex);
    setSelectedChapterIndex(chapterIndex);
    setSelectedLessonIndex(lessonIndex);
  };

  const hasNextModule = selectedModuleIndex < modules.length - 1;
  const hasPrevModule = selectedModuleIndex > 0;

  const handleNextModule = () => {
    if (hasNextModule) {
      setSelectedModuleIndex(selectedModuleIndex + 1);
      setSelectedChapterIndex(0);
      setSelectedLessonIndex(0);
    }
  };
  const handlePrevModule = () => {
    if (hasPrevModule) {
      setSelectedModuleIndex(selectedModuleIndex - 1);
      setSelectedChapterIndex(0);
      setSelectedLessonIndex(0);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-64px)]">
      <div className="hidden lg:block shrink-0">
        <SidebarNavigation
          modules={modules}
          courseId={course.id}
          onModuleClick={handleModuleClick}
          onChapterClick={handleChapterClick}
          onLessonClick={handleLessonClick}
          selectedModuleIndex={selectedModuleIndex}
          selectedChapterIndex={selectedChapterIndex}
          selectedLessonIndex={selectedLessonIndex}
        />
      </div>

      <div
        ref={readerRef}
        className={`flex-1 flex flex-col min-w-0 bg-canvas ${
          focusActive ? "fixed inset-0 z-[100] h-screen w-screen" : ""
        }`}
      >
        <div className="flex items-center border-b border-hairline bg-canvas">
          <div className="flex items-center gap-2 lg:gap-4 px-md lg:px-xxl py-lg overflow-x-auto flex-1 min-w-0">
            {[
              { id: "courses" as const, label: "Courses", icon: BookOpen },
              { id: "assessment" as const, label: "Assessment", icon: FileText },
              {
                id: "resources" as const,
                label: "These Resources Can Help You",
                icon: FileText,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-lg py-sm text-button-sm bg-transparent border-none cursor-pointer transition-colors rounded-pill shrink-0 whitespace-nowrap ${
                    isActive
                      ? "bg-surface-dark text-on-dark dark:bg-primary dark:text-on-primary"
                      : "text-charcoal hover:text-ink"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            onClick={toggleFullscreen}
            title={focusActive ? "Exit full screen" : "Read in full screen"}
            aria-label={focusActive ? "Exit full screen" : "Read in full screen"}
            className="shrink-0 flex items-center gap-2 px-md lg:px-lg py-lg border-l border-hairline bg-transparent text-charcoal hover:text-ink hover:bg-surface-soft text-button-sm cursor-pointer transition-colors"
          >
            {focusActive ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
            <span className="hidden lg:inline">
              {focusActive ? "Exit full screen" : "Full screen"}
            </span>
          </button>
        </div>

        {selectedModule && activeTab === "courses" && (
          <div className="flex-1 overflow-y-auto px-md lg:px-xxl py-xxl">
            <div className="max-w-6xl mx-auto">
              <div className="mb-lg">
                <Badge variant="new" className="mr-2">
                  Module {selectedModuleIndex + 1}
                </Badge>
                <span className="text-caption text-mute">
                  {selectedModuleIndex + 1} of {modules.length}
                </span>
              </div>
              <h1 className="text-display-lg text-ink font-700 leading-[0.95] mb-lg">
                {selectedModule.title}
              </h1>

              <div>
                {selectedChapter ? (
                  <>
                    <h2 className="text-heading-md text-ink font-700 mt-xxl mb-lg">
                      {selectedChapter.title}
                    </h2>
                    <div className="space-y-lg">
                      {selectedChapter.lessons.map((lesson, lessonIndex) => (
                        <button
                          key={lesson.id ?? lessonIndex}
                          onClick={() =>
                            handleLessonClick(
                              selectedModuleIndex,
                              selectedChapterIndex,
                              lessonIndex,
                            )
                          }
                          className={`w-full flex items-center gap-md p-md rounded-none transition-colors text-left ${
                            selectedLessonIndex === lessonIndex
                              ? "bg-primary/10 border border-primary"
                              : lesson.completed
                                ? "bg-success/10 border border-success"
                                : "bg-canvas border border-hairline hover:bg-surface-soft"
                          }`}
                        >
                          <div className="w-8 h-8 flex items-center justify-center shrink-0">
                            {lesson.type === "checkpoint" && (
                              <span className="text-warning font-bold">◆</span>
                            )}
                            {lesson.type === "workshop" && (
                              <span className="text-info font-bold">⬢</span>
                            )}
                            {lesson.type === "lesson" && (
                              <span className="text-mute">●</span>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-body-sm text-ink font-600">
                              {lesson.title}
                              {lesson.type !== "lesson" && (
                                <span className="ml-2 text-caption uppercase font-bold">
                                  {lesson.type}
                                </span>
                              )}
                            </p>
                            {lesson.content && (
                              <p className="text-body-sm text-mute mt-1 line-clamp-2">
                                {htmlToPlainText(lesson.content)}
                              </p>
                            )}
                          </div>
                          {lesson.completed && (
                            <span className="text-success text-caption font-600">
                              Completed
                            </span>
                          )}
                          {selectedLessonIndex === lessonIndex && (
                            <span className="text-primary text-caption font-600">
                              Active
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    {selectedLesson && (
                      <div className="mt-xxl p-xl bg-surface-soft border border-hairline rounded-none">
                        <h3 className="text-heading-sm text-ink font-700 mb-lg">
                          {selectedLesson.title}
                        </h3>
                        {selectedLesson.type !== "lesson" && (
                          <Badge
                            variant={
                              selectedLesson.type === "checkpoint"
                                ? "warning"
                                : "info"
                            }
                            className="mb-md"
                          >
                            {selectedLesson.type}
                          </Badge>
                        )}
                        <div className="md-content">
                          {selectedLesson.content ? (
                            <div
                              dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(
                                  selectedLesson.content,
                                ),
                              }}
                            />
                          ) : (
                            <p className="text-body-md text-mute">
                              No content available for this lesson yet.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-md">
                    {selectedModule.chapters.map((chapter, chapterIndex) => (
                      <button
                        key={chapter.title}
                        onClick={() =>
                          handleChapterClick(selectedModuleIndex, chapterIndex)
                        }
                        className={`w-full flex items-center justify-between p-lg rounded-none transition-colors text-left ${
                          selectedChapterIndex === chapterIndex
                            ? "bg-primary/10 border border-primary"
                            : "bg-canvas border border-hairline hover:bg-surface-soft"
                        }`}
                      >
                        <div className="flex items-center gap-md">
                          <div className="w-10 h-10 flex items-center justify-center shrink-0 bg-surface-soft border border-hairline">
                            <BookOpen className="w-5 h-5 text-mute" />
                          </div>
                          <div>
                            <p className="text-body-md text-ink font-600">
                              {chapter.title}
                            </p>
                            <p className="text-caption text-mute">
                              {chapter.lessons.length} lessons
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-mute" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-md px-md lg:px-xxl py-lg border-t border-hairline bg-canvas">
          <button
            onClick={handlePrevModule}
            disabled={!hasPrevModule}
            className="flex items-center gap-2 text-button-md bg-transparent border-none cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Module
          </button>
          <div className="text-caption text-mute">
            {selectedModuleIndex + 1} / {modules.length}
          </div>
          <button
            onClick={handleNextModule}
            disabled={!hasNextModule}
            className="flex items-center gap-2 text-button-md bg-transparent border-none cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next Module
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
