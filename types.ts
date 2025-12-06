
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  RESUME = 'RESUME',
  INTERVIEW = 'INTERVIEW',
  STRATEGY = 'STRATEGY',
  IMAGE_STUDIO = 'IMAGE_STUDIO',
  CHAT = 'CHAT'
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location?: string;
  duration: string;
  details: string; // Bullet points
  supervisor?: string;
}

export interface Education {
  id: string;
  degree: string; // Qualification
  school: string; // Institution
  fieldOfStudy?: string;
  year: string;
  grade?: string;
  achievements?: string;
}

export interface LeadershipRole {
  id: string;
  position: string;
  institution: string;
  duration: string;
  contributions: string;
}

export interface Achievement {
  id: string;
  title: string;
  year: string;
  description: string;
}

export interface Referee {
  id: string;
  name: string;
  title: string;
  organization: string;
  phone: string;
  email?: string;
}

export interface Certification {
  id: string;
  title: string;
  institution: string;
  date: string;
  description?: string;
}

export interface CareerProfile {
  shortTermGoal: string;
  longTermGoal: string;
  desiredJobTitle: string;
  salaryExpectation: string;
  locationPreference: string;
  workType: string; // Remote/Hybrid/Onsite
  noticePeriod?: string;
  interviewStrengths: string;
  interviewWeaknesses: string;
  pastChallenges?: string;
  areasForCoaching?: string;
}

export interface ResumeData {
  // Profile
  fullName: string;
  email: string;
  phone: string;
  location: string;
  nationality: string;
  dob: string;
  gender?: string;
  linkedin?: string;
  maritalStatus: string;
  occupation: string;
  photo?: string; // Base64 image
  
  summary: string; // Career Objective
  
  // Skills (Categorized)
  skillsTeaching?: string;
  skillsTechnical?: string;
  skillsSoft?: string;
  skillsLeadership?: string;
  skills: string; // Legacy/Combined display

  // Lists
  experiences: Experience[];
  education: Education[];
  leadershipRoles: LeadershipRole[];
  certificationsList: Certification[];
  achievementsList: Achievement[];
  referees: Referee[];
  
  // Legacy fields (mapped to new structures where possible)
  awards: string; 
  certifications: string;

  // Career Coaching Data (Not on Resume)
  careerProfile?: CareerProfile;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
  groundingMetadata?: any; // For search/maps grounding
}

export enum ImageAspectRatio {
  SQUARE = "1:1",
  PORTRAIT = "9:16",
  LANDSCAPE = "16:9",
  WIDE = "21:9",
  STANDARD = "4:3",
  ALT_STANDARD = "3:4"
}

export enum ImageSize {
  SIZE_1K = "1K",
  SIZE_2K = "2K",
  SIZE_4K = "4K"
}
export enum ResumeTemplate {
  CLASSIC = 'CLASSIC',
  MODERN = 'MODERN',
  MINIMAL = 'MINIMAL',
  BOLD = 'BOLD',
  EXECUTIVE = 'EXECUTIVE',
  ATS_FRIENDLY = 'ATS_FRIENDLY'
}

export enum PageSize {
  A4 = 'A4',
  LETTER = 'Letter',
  LEGAL = 'Legal'
}

export enum PageOrientation {
  PORTRAIT = 'portrait',
  LANDSCAPE = 'landscape'
}
