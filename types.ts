
export interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  url?: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  startDate: string;
  endDate: string;
  description: string;
  url?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  socialLinks: SocialLink[];
  jobTitle: string;
  summary: string;
  photo?: string;
}

export interface CustomItem {
  id: string;
  title: string;
  subtitle?: string;
  url?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface CustomSection {
  id: string;
  name: string;
  type: 'normal' | 'skill';
  items: CustomItem[];
  skills?: Skill[];
  icon?: string;
}

export interface SectionConfig {
  id: string;
  name: string;
  type: 'experience' | 'education' | 'skills' | 'custom';
  isEnabled: boolean;
  position?: 'main' | 'sidebar';
}

export interface DesignSettings {
  fontFamily: 'sans' | 'serif' | 'mono';
  fontSize: 'sm' | 'base' | 'md' | 'lg';
  lineHeight: number;
  pageMargin: number;
  sectionSpacing: number;
  itemSpacing: number;
  showIcons: boolean;
  socialTextDisplay: 'platform' | 'url';
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  customSections: CustomSection[];
  sectionOrder: SectionConfig[];
  themeColor: string;
  layout: 'modern' | 'professional' | 'elegant' | 'simple' | 'creative' | 'cool';
  design: DesignSettings;
}

export const mockResumeData: ResumeData = {
  personalInfo: {
    fullName: 'Alex Morgan',
    jobTitle: 'Senior Product Designer',
    email: 'alex.morgan@example.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    socialLinks: [
      { id: '1', platform: 'Portfolio', url: 'https://alexmorgan.design' },
      { id: '2', platform: 'LinkedIn', url: 'https://linkedin.com/in/alexmorgan' }
    ],
    summary: 'Creative and detail-oriented Product Designer with over 5 years of experience in building user-centric digital products. Passionate about solving complex problems through intuitive design and seamless user experiences.',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  },
  experience: [
    {
      id: '1',
      title: 'Senior UI/UX Designer',
      company: 'TechFlow Solutions',
      location: 'San Francisco, CA',
      startDate: '2021-03',
      endDate: '',
      current: true,
      description: 'Leading the design system overhaul and mentoring junior designers. Collaborating with engineering teams to implement pixel-perfect interfaces.',
      url: 'https://techflow.example.com'
    },
    {
      id: '2',
      title: 'Product Designer',
      company: 'Creative Pulse',
      location: 'New York, NY',
      startDate: '2018-06',
      endDate: '2021-02',
      current: false,
      description: 'Designed mobile and web applications for fintech clients. Increased user retention by 20% through redesign of the onboarding flow.',
    }
  ],
  education: [
    {
      id: '1',
      school: 'Rhode Island School of Design',
      degree: 'BFA in Graphic Design',
      startDate: '2014-09',
      endDate: '2018-05',
      description: 'Focus on interaction design and typography.',
    }
  ],
  skills: [
    { id: '1', name: 'Figma', level: 'Expert' },
    { id: '2', name: 'React', level: 'Intermediate' },
    { id: '3', name: 'Prototyping', level: 'Advanced' },
    { id: '4', name: 'User Research', level: 'Advanced' },
  ],
  customSections: [],
  sectionOrder: [
    { id: 'experience', name: 'Experience', type: 'experience', isEnabled: true, position: 'main' },
    { id: 'education', name: 'Education', type: 'education', isEnabled: true, position: 'main' },
    { id: 'skills', name: 'Skills', type: 'skills', isEnabled: true, position: 'sidebar' },
  ],
  themeColor: '#3b82f6',
  layout: 'modern',
  design: {
    fontFamily: 'sans',
    fontSize: 'base',
    lineHeight: 1.5,
    pageMargin: 32,
    sectionSpacing: 24,
    itemSpacing: 16,
    showIcons: true,
    socialTextDisplay: 'platform'
  }
};

export const initialResumeData: ResumeData = {
  personalInfo: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    socialLinks: [],
    summary: '',
    photo: '',
  },
  experience: [],
  education: [],
  skills: [],
  customSections: [],
  sectionOrder: [
    { id: 'experience', name: 'Experience', type: 'experience', isEnabled: true, position: 'main' },
    { id: 'education', name: 'Education', type: 'education', isEnabled: true, position: 'main' },
    { id: 'skills', name: 'Skills', type: 'skills', isEnabled: true, position: 'sidebar' },
  ],
  themeColor: '#3b82f6',
  layout: 'modern',
  design: {
    fontFamily: 'sans',
    fontSize: 'base',
    lineHeight: 1.5,
    pageMargin: 32,
    sectionSpacing: 24,
    itemSpacing: 16,
    showIcons: true,
    socialTextDisplay: 'platform'
  }
};
