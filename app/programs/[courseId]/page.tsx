import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Layers, Calendar, Check, CheckCircle2, FileText, Wrench } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import Course from "@/models/Course";
import CourseContent from "@/models/CourseContent";

interface ContentModule {
  title: string
  description?: string
  chapters: Array<{
    title: string
    lessons: Array<{
      title: string
      content: string
      type: 'lesson' | 'checkpoint' | 'workshop'
    }>
  }>
}

function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function moduleTitle(module: ContentModule): string {
  const stripped = module.title.replace(/^\s*module\s+\d+\s*[:.\-–]\s*/i, '').trim()
  return stripped || module.title
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

function describeModule(module: ContentModule): string {
  const explicit = module.description?.trim()
  if (explicit) return explicit

  const lessons = module.chapters.flatMap((chapter) => chapter.lessons ?? [])
  const first = lessons.find((lesson) => plainText(lesson.content).length > 0)
  if (!first) {
    return 'A focused module of guided lessons, checkpoints, and hands-on practice.'
  }

  const text = plainText(first.content)
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  await connectToDatabase();

  const [course, courseContent] = await Promise.all([
    Course.findOne({ _id: courseId, active: { $ne: false } })
      .select('title description coverImage price active durationInMonths totalSessions category moduleCount createdAt')
      .lean(),
    CourseContent.findOne({ courseId }).lean(),
  ]);
  if (!course) notFound();

  const content: ContentModule[] = courseContent?.content ?? [];
  const moduleCount = course.moduleCount ?? content.length;
  const totalLessons = content.reduce(
    (sum, m) =>
      sum + m.chapters.reduce(
        (s, c) => s + (c.lessons?.length ?? 0),
        0,
      ),
    0,
  );

  return (
    <>
      <nav className="h-[60px] bg-canvas border-b border-hairline">
        <div className="max-w-[1440px] mx-auto px-6 h-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 no-underline">
            <Image src="/images/icon.png" alt="" width={28} height={28} className="object-contain" />
            <span className="text-[14.4px] font-bold uppercase tracking-[0.144px] text-ink">e-Teaching</span>
          </Link>
          <Link href="/programs" className="flex items-center gap-2 text-button-sm font-bold uppercase tracking-[0.144px] text-ink no-underline hover:opacity-70 transition-opacity">
            <ArrowLeft className="w-4 h-4" /> Back to Programs
          </Link>
        </div>
      </nav>

      {/* Hero section */}
      <section className="relative h-[60vh] min-h-[400px] overflow-hidden bg-surface-dark">
        <Image
          src={course.coverImage || "/images/cover.png"}
          alt={course.title}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-dark via-surface-dark/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 z-10 pb-12">
          <div className="max-w-[1440px] mx-auto px-6">
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-3">
              Program Overview
            </p>
            <h1 className="text-display-xl text-on-dark font-bold uppercase leading-[0.95] max-w-3xl">
              {course.title}
            </h1>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-b border-hairline bg-canvas">
        <div className="max-w-[1440px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-8">
          <div className="flex flex-wrap items-center gap-8">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-mute" />
              <div>
                <p className="text-heading-sm text-ink font-700">{course.durationInMonths}</p>
                <p className="text-caption text-mute">Months</p>
              </div>
            </div>
            <div className="w-px h-8 bg-hairline" />
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-mute" />
              <div>
                <p className="text-heading-sm text-ink font-700">{course.totalSessions}</p>
                <p className="text-caption text-mute">Sessions</p>
              </div>
            </div>
            <div className="w-px h-8 bg-hairline" />
            <div className="flex items-center gap-3">
                <Layers className="w-5 h-5 text-mute" />
              <div>
                <p className="text-heading-sm text-ink font-700">{moduleCount}</p>
                <p className="text-caption text-mute">Modules</p>
              </div>
            </div>
            <div className="w-px h-8 bg-hairline" />
            <div className="flex items-center gap-3">
              <Check className="w-5 h-5 text-mute" />
              <div>
                <p className="text-heading-sm text-ink font-700">{totalLessons}</p>
                <p className="text-caption text-mute">Lessons</p>
              </div>
            </div>
          </div>
          <div className="ml-auto text-right shrink-0">
            <p className="text-caption text-mute uppercase tracking-[0.2em] font-bold">Price</p>
            <p className={`text-heading-lg font-700 leading-[1.1] ${course.price ? 'text-ink' : 'text-success'}`}>
              {course.price ? `${course.price}` : 'Free'}
            </p>
            <p className="text-caption text-mute">{course.price ? 'MAD' : 'No cost'}</p>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="bg-canvas py-16">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="max-w-3xl">
            <p className="text-[10px] font-bold text-ink uppercase mb-3 tracking-[0.2em]">About This Program</p>
            <p className="text-body-lg text-body leading-relaxed">{course.description}</p>
          </div>
        </div>
      </section>

      {/* Curriculum */}
      <section className="bg-surface-soft py-16 md:py-20">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
            <div>
              <p className="text-[10px] font-bold text-mute uppercase tracking-[0.2em] mb-3">
                Learning Path
              </p>
              <h2 className="text-heading-lg text-ink font-bold uppercase leading-[0.95]">
                Curriculum
              </h2>
            </div>
            <p className="text-body-sm text-mute max-w-[420px] leading-relaxed">
              A module-by-module overview of the program. Each module blends guided
              lessons, checkpoints, and hands-on workshops.
            </p>
          </div>

          {content.length === 0 ? (
            <div className="border border-hairline bg-canvas p-10 text-center">
              <p className="text-body-md text-mute">
                The curriculum for this program is being finalized.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {content.map((module, mi) => {
                const chapters = module.chapters ?? []
                const lessons = chapters.flatMap((chapter) => chapter.lessons ?? [])
                const checkpoints = lessons.filter((lesson) => lesson.type === "checkpoint").length
                const workshops = lessons.filter((lesson) => lesson.type === "workshop").length

                return (
                  <article
                    key={mi}
                    className="group relative flex flex-col border border-hairline bg-canvas p-6 transition-colors hover:border-ink"
                  >
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center bg-ink text-on-dark text-button-md font-bold">
                        {String(mi + 1).padStart(2, "0")}
                      </span>
                      <span className="text-caption uppercase tracking-[0.18em] font-bold text-mute">
                        Module
                      </span>
                    </div>

                    <h3 className="text-heading-md font-bold uppercase leading-[1.05] text-ink mb-3">
                      {moduleTitle(module)}
                    </h3>
                    <p className="text-body-sm text-mute leading-relaxed line-clamp-3">
                      {describeModule(module)}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-hairline pt-4 text-caption text-charcoal">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-mute" />
                          {plural(chapters.length, "chapter")}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-mute" />
                          {plural(lessons.length, "lesson")}
                        </span>
                        {checkpoints > 0 && (
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-mute" />
                            {plural(checkpoints, "checkpoint")}
                          </span>
                        )}
                        {workshops > 0 && (
                          <span className="inline-flex items-center gap-1.5">
                            <Wrench className="h-3.5 w-3.5 text-mute" />
                            {plural(workshops, "workshop")}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16">
        <div className="max-w-[1440px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-display-md font-bold uppercase leading-[0.95] text-on-primary">
              Ready to Start This Journey?
            </p>
            <p className="text-body-md text-on-primary/80 mt-4">
              {moduleCount} modules &middot; {totalLessons} lessons &middot; {course.totalSessions} sessions
            </p>
          </div>
          <a
            href={`https://wa.me/212649455082?text=${encodeURIComponent(`I want to enroll in the program: ${course.title}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-surface-dark text-on-dark text-button-md font-bold uppercase tracking-[0.144px] py-4 px-8 rounded-[2px] hover:bg-surface-deep transition-colors whitespace-nowrap h-fit no-underline shrink-0 inline-flex items-center gap-2"
          >
            Enroll via WhatsApp
          </a>
        </div>
      </section>

      <footer className="bg-surface-dark border-t border-divider-dark pt-16 pb-8 px-6">
        <div className="max-w-[1440px] mx-auto">
          <div className="border-t border-divider-dark pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[12px] text-zinc-500 font-normal">
              &copy; {new Date().getFullYear()} e-Teaching. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}