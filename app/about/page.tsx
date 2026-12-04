import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { getFooterSection, getNavbarSection } from "@/lib/site-content";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteNavbar } from "@/components/shared/site-navbar";
import FrostedFolderLookbook from "@/components/ui/frosted-folder-lookbook";
import type { FolderSheet } from "@/components/ui/frosted-folder-lookbook";
import Course from "@/models/Course";

export const metadata: Metadata = {
  title: "About — e-Teaching",
  description:
    "e-Teaching is a structured learning platform with defined programs, cohort-based instruction, reviewed milestones, and measurable outcomes.",
};

type ProgramLite = {
  _id: { toString(): string };
  title: string;
  coverImage?: string;
  durationInMonths: number;
  totalSessions: number;
};

const principles = [
  {
    title: "Structure over noise",
    body: "Programs are organised into modules, chapters, and checkpoints so learners always know where they are and what comes next.",
  },
  {
    title: "Practice over theory",
    body: "Every pathway includes workshops, project submissions, and validation gates reviewed by an instructor — not just videos to watch.",
  },
  {
    title: "Proof over promises",
    body: "Attendance, project grades, and graduation records are tracked in one place, producing a verifiable record of what was completed.",
  },
];

const roles = [
  {
    icon: ShieldCheck,
    title: "Admin Layer",
    body: "Define programs, manage accounts, assign cohorts, and keep the catalogue and platform settings in one command surface.",
  },
  {
    icon: Terminal,
    title: "Instructor Console",
    body: "Run sessions, log attendance, review project deliverables, and guide learners through each milestone of the curriculum.",
  },
  {
    icon: GraduationCap,
    title: "Student Workspace",
    body: "Follow a module-by-module path, submit work, track feedback, and graduate with a registered certificate.",
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function programArtwork(title: string, index: number): string {
  const palettes = [
    { bg: "#0b0b0d", accent: "#ffed00", ink: "#ffffff" },
    { bg: "#111113", accent: "#62c8d4", ink: "#ffffff" },
    { bg: "#1c1c1f", accent: "#8dc572", ink: "#ffffff" },
    { bg: "#0a0a0c", accent: "#d4a84b", ink: "#ffffff" },
  ];
  const palette = palettes[index % palettes.length];
  const number = String(index + 1).padStart(2, "0");
  const initials =
    title
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "ET";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="816" viewBox="0 0 600 816">
    <rect width="600" height="816" fill="${palette.bg}"/>
    <path d="M0 0 L600 816" stroke="${palette.accent}" stroke-width="1" opacity="0.28"/>
    <path d="M0 816 L600 0" stroke="${palette.accent}" stroke-width="1" opacity="0.14"/>
    <circle cx="470" cy="150" r="190" fill="${palette.accent}" opacity="0.12"/>
    <circle cx="470" cy="150" r="120" fill="none" stroke="${palette.accent}" stroke-width="2" opacity="0.45"/>
    <text x="52" y="116" fill="${palette.accent}" font-family="Arial, sans-serif" font-size="20" letter-spacing="6">E-TEACHING</text>
    <text x="46" y="372" fill="${palette.ink}" font-family="Arial Black, Arial, sans-serif" font-size="210" font-weight="900" letter-spacing="-10">${number}</text>
    <text x="52" y="676" fill="${palette.ink}" font-family="Arial, sans-serif" font-size="46" font-weight="700" letter-spacing="2">${escapeXml(initials)}</text>
    <text x="52" y="732" fill="${palette.ink}" opacity="0.62" font-family="Arial, sans-serif" font-size="18" letter-spacing="4">PROGRAM PATH</text>
    <rect x="52" y="768" width="128" height="4" fill="${palette.accent}"/>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildSheets(programs: ProgramLite[]): FolderSheet[] {
  if (programs.length === 0) {
    const fallbacks = [
      { title: "Software Engineering", detail: "Full-stack pathway" },
      { title: "Data Science", detail: "Analytics pathway" },
      { title: "UI/UX Design", detail: "Product design pathway" },
      { title: "DevOps", detail: "Platform pathway" },
    ];
    return fallbacks.map((item, index) => ({
      image: programArtwork(item.title, index),
      alt: `${item.title} program`,
      code: `Program ${String(index + 1).padStart(2, "0")}`,
      title: item.title,
      detail: item.detail,
    }));
  }

  return programs.slice(0, 4).map((program, index) => ({
    image: program.coverImage?.trim()
      ? program.coverImage
      : programArtwork(program.title, index),
    alt: `${program.title} program`,
    code: `Program ${String(index + 1).padStart(2, "0")}`,
    title: program.title,
    detail: `${program.durationInMonths} months · ${program.totalSessions} sessions`,
  }));
}

export default async function AboutPage() {
  const [session, navbar, footer, rawPrograms] = await Promise.all([
    auth(),
    getNavbarSection(),
    getFooterSection(),
    connectToDatabase().then(() =>
      Course.find({ active: { $ne: false } })
        .select("title coverImage durationInMonths totalSessions")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
    ),
  ]);

  const programs = rawPrograms as unknown as ProgramLite[];
  const totalSessions = programs.reduce(
    (sum, program) => sum + (program.totalSessions || 0),
    0,
  );
  const sheets = buildSheets(programs);

  const stats = [
    { value: "3", label: "Platform roles" },
    { value: String(programs.length), label: "Active programs" },
    { value: String(totalSessions), label: "Planned sessions" },
    { value: "1", label: "Shared standard" },
  ];

  return (
    <>
      <SiteNavbar user={session?.user} section={navbar} />

      <section className="bg-surface-soft dark:bg-surface-dark pt-20 pb-16 md:pt-28 md:pb-20">
        <div className="max-w-[1440px] mx-auto px-6">
          <p className="text-[10px] font-bold text-ink dark:text-primary uppercase tracking-[0.2em] mb-4">
            About the platform
          </p>
          <h1 className="text-display-md md:text-display-lg lg:text-display-xl text-ink dark:text-on-dark font-bold uppercase leading-[0.95] max-w-[900px]">
            Education engineered for measurable outcomes.
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-10 lg:gap-20 mt-10 items-end">
            <p className="text-body-lg text-body dark:text-on-dark-mute leading-relaxed max-w-[640px]">
              e-Teaching is a structured learning environment for people who want
              more than a playlist of videos. Programs are built as modules, cohorts
              move together, and every milestone is reviewed by an instructor.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/programs"
                className="inline-flex items-center gap-2 bg-primary text-on-primary text-button-md font-bold uppercase tracking-[0.144px] py-3 px-6 rounded-[2px] no-underline hover:bg-primary-deep transition-colors"
              >
                Explore programs <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 border border-hairline-strong dark:border-divider-dark text-ink dark:text-on-dark text-button-md font-bold uppercase tracking-[0.144px] py-3 px-6 rounded-[2px] no-underline hover:bg-canvas dark:hover:bg-surface-deep transition-colors"
              >
                Enter workspace
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-2 md:grid-cols-4 border-t border-hairline dark:border-divider-dark mt-14 pt-8 gap-8">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-caption text-mute dark:text-on-dark-mute uppercase tracking-[0.2em]">
                  {stat.label}
                </dt>
                <dd className="text-display-md text-ink dark:text-on-dark font-bold leading-[0.95] mt-2">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="lookbook" className="about-lookbook-stage bg-surface-soft dark:bg-surface-dark border-t border-hairline dark:border-divider-dark pt-20 md:pt-28">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold text-ink dark:text-primary uppercase tracking-[0.2em] mb-3">
                Program lookbook
              </p>
              <h2 className="text-display-md text-ink dark:text-on-dark font-bold uppercase leading-[0.95]">
                Open the file. Choose your path.
              </h2>
            </div>
            <p className="text-body-sm text-mute dark:text-on-dark-mute leading-relaxed max-w-[420px]">
              Move your cursor across the folder, then open it to browse the
              active programs inside.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <FrostedFolderLookbook
            title="Programs"
            subtitle="Four paths. One standard."
            line="e-Teaching · 2026"
            footer="Open to explore"
            wordmark="MSC"
            sheets={sheets}
            openLabel="Open the lookbook"
            closeLabel="Close the lookbook"
            tint="#ffed00"
            paper="#f7f7f7"
            background="var(--ffl-stage)"
            height="clamp(560px, 82svh, 820px)"
          />
        </div>
      </section>

      <section className="bg-canvas py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          <div>
            <p className="text-[10px] font-bold text-ink uppercase tracking-[0.2em] mb-3">
              Why we exist
            </p>
            <h2 className="text-display-md text-ink font-bold uppercase leading-[0.95] mb-6">
              Structure is the advantage.
            </h2>
            <div className="space-y-5 text-body-md text-body leading-relaxed max-w-[560px]">
              <p>
                Most online learning optimises for access. We optimise for
                completion. A program is not a folder of resources — it is a
                sequence of modules, checkpoints, and deliverables with a clear
                definition of done.
              </p>
              <p>
                That structure is visible to everyone involved. Administrators
                see how programs are built. Instructors see who is moving and who
                needs help. Students see the next step instead of a vague
                promise.
              </p>
              <p>
                The result is a learning record that means something: attendance,
                validated work, and a graduation path that can be verified.
              </p>
            </div>
          </div>

          <div className="border border-hairline self-start">
            {principles.map((principle, index) => (
              <div
                key={principle.title}
                className="flex gap-5 p-6 border-b border-hairline last:border-b-0"
              >
                <span className="text-caption font-bold text-mute">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-button-md font-bold uppercase tracking-[0.144px] text-ink mb-2">
                    {principle.title}
                  </h3>
                  <p className="text-body-sm text-mute leading-relaxed">
                    {principle.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface-soft py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div>
              <p className="text-[10px] font-bold text-mute uppercase tracking-[0.2em] mb-3">
                How it works
              </p>
              <h2 className="text-display-md text-ink font-bold uppercase leading-[0.95]">
                One platform. Three command surfaces.
              </h2>
            </div>
            <p className="text-body-sm text-mute leading-relaxed max-w-[420px]">
              Each role sees the same structured data from a different angle, so
              decisions stay connected from curriculum design to graduation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roles.map((role, index) => {
              const Icon = role.icon;
              return (
                <article
                  key={role.title}
                  className="flex flex-col border border-hairline bg-canvas p-6 hover:border-ink transition-colors"
                >
                  <div className="flex items-center justify-between mb-8">
                    <Icon className="w-7 h-7 text-ink" />
                    <span className="text-caption font-bold text-mute">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-heading-sm text-ink font-bold uppercase leading-[0.95] mb-3">
                    {role.title}
                  </h3>
                  <p className="text-body-sm text-mute leading-relaxed">
                    {role.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-primary py-16">
        <div className="max-w-[1440px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-[640px]">
            <p className="text-[10px] font-bold text-on-primary/70 uppercase tracking-[0.2em] mb-3">
              Start with structure
            </p>
            <p className="text-display-md font-bold uppercase leading-[0.95] text-on-primary">
              Pick a program and build proof.
            </p>
            <p className="text-body-md text-on-primary/70 mt-4">
              Browse the catalogue, compare pathways, and enroll through the
              program page.
            </p>
          </div>
          <Link
            href="/programs"
            className="inline-flex items-center gap-2 bg-surface-dark text-on-dark text-button-md font-bold uppercase tracking-[0.144px] py-4 px-8 rounded-[2px] no-underline hover:bg-surface-deep transition-colors whitespace-nowrap"
          >
            Browse programs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter section={footer} />
    </>
  );
}
