export type Role = 'admin' | 'instructor' | 'student'
export type AttendanceStatus = 'present' | 'absent' | 'late'

export type OneToOneStatus = 'available' | 'booked' | 'cancelled'

export interface IOneToOne {
  _id: string
  instructorId: string
  studentId?: string
  guildId: string
  title?: string
  date: Date | string
  duration: number
  status: OneToOneStatus
  createdAt: Date | string
  updatedAt: Date | string
}

export interface ITechStackCard {
  title: string
  description: string
  src: string
  ctaText: string
  ctaLink: string
  content: string[]
}

export interface ITechStackSection {
  sectionEyebrow: string
  sectionTitle: string
  cards: ITechStackCard[]
}

export interface IHeroSection {
  image: string
  heading: string
  subtitle: string
  ctaText: string
  ctaLink: string
}

export interface IOverviewStat {
  value: string
  label: string
}

export interface IOverviewSection {
  eyebrow: string
  title: string
  description: string
  image: string
  stats: IOverviewStat[]
}

export interface IRoleCard {
  title: string
  description: string
  icon: string
}

export interface IRolesSection {
  title: string
  cards: IRoleCard[]
}

export interface INavLink {
  label: string
  href: string
}

export interface INavbarSection {
  brandName: string
  brandImage: string
  navLinks: INavLink[]
}

export interface IFooterSection {
  brandName: string
  brandImage: string
  tagline: string
  portalTitle: string
  portals: INavLink[]
  legalTitle: string
  legalLinks: string[]
  copyright: string
  credit: string
}

export interface IContactSection {
  eyebrow: string
  title: string
  heading: string
  description: string
  image: string
  whatsappNumber: string
  whatsappDisplay: string
  email: string
}

export interface IFeaturedCoursesSection {
  eyebrow: string
  title: string
  courseIds: string[]
}

export interface ILoginSection {
  eyebrow: string
  tagline: string
  image: string
  title: string
  subtitle: string
}

export interface IForgotPasswordSection {
  leftTitle: string
  title: string
  description: string
  successTitle: string
  successDescription: string
}

export interface ISiteContent {
  _id: string
  key: string
  content: Record<string, unknown>
  updatedBy?: string
  updatedAt: Date | string
  createdAt: Date | string
}

export interface IUser {
  _id: string
  name: string
  email: string
  phone?: string
  password?: string
  avatar?: string
  role: Role
  createdAt: Date | string
}

export type Category = string

export interface ICategory {
  _id: string
  name: string
  createdAt: Date | string
}

export interface ICourse {
  _id: string
  title: string
  description: string
  coverImage?: string
  price?: number
  active?: boolean
  durationInMonths: number
  totalSessions: number
  category?: Category
  content?: IModule[]
  moduleCount?: number
  createdAt: Date | string
}

export interface IModule {
  title: string
  description?: string
  chapters: IChapter[]
}

export interface IChapter {
  title: string
  lessons: ILesson[]
}

export interface ILesson {
  title: string
  content: string
  type: 'lesson' | 'checkpoint' | 'workshop'
}

export interface IGuild {
  _id: string
  name: string
  courseId: string
  instructorId: string
  studentIds: string[]
  currentSession: number
  skillsTotal: number
  skillsAchieved: number
  createdAt: Date | string
}

export interface IAttendanceRecord {
  studentId: string
  status: AttendanceStatus
}

export interface ISessionLog {
  _id: string
  guildId: string
  sessionNumber: number
  date: Date | string
  records: IAttendanceRecord[]
}

export interface IMessage {
  _id: string
  name: string
  email: string
  authorEmail?: string
  userId?: string
  message: string
  isAdmin?: boolean
  read?: boolean
  createdAt: Date | string
}

export type LabPhaseStatus = 'pending' | 'approved' | 'rejected'

export interface ILabPhase {
  _id: string
  title: string
  description: string
  instructions: string
  duration: string
  image?: string
  category?: Category
  status: LabPhaseStatus
  createdBy: string
  rejectionReason?: string
  createdAt: Date | string
}

export type ProjectStep = 'presentation' | 'gitRepo' | 'deployment'

export interface IStepValidation {
  url: string
  score?: number
  validated: boolean
}

export type ProjectStatus = 'pending' | 'approved' | 'in_progress' | 'completed' | 'rejected'

export interface IProjectApplication {
  _id: string
  studentId: string
  labPhaseId: string
  guildId?: string
  status: ProjectStatus
  presentation: IStepValidation
  gitRepo: IStepValidation
  deployment: IStepValidation
  finalGrade?: number
  createdAt: Date | string
}
