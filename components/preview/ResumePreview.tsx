
import React from 'react';
import { ResumeData, SectionConfig, CustomSection, SocialLink } from '../../types';
import { 
    Mail, Phone, MapPin, Globe, Link as LinkIcon, Linkedin, Github, Twitter, Instagram, Facebook,
    Briefcase, GraduationCap, Wrench, Languages, Award, Heart, 
    BookOpen, Users, FileText, Star, Layout, CheckSquare, Eye, PenTool, Mic
} from 'lucide-react';

interface ResumePreviewProps {
  data: ResumeData;
  scale?: number;
}

const ICON_MAP: Record<string, any> = {
    Layout, Star, Heart, Award, BookOpen, Briefcase, Globe, Wrench, Users, FileText, CheckSquare, Eye,
    Languages, Mic, PenTool, GraduationCap
};

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data, scale = 1 }) => {
  const { personalInfo, experience, education, skills, customSections, sectionOrder, themeColor, layout, design } = data;
  const { showIcons, socialTextDisplay } = design;

  const fontFamilyClass = {
    'sans': 'font-sans',
    'serif': 'font-serif',
    'mono': 'font-mono',
  }[design.fontFamily];

  const fontSizeBase = {
    'sm': 12,
    'base': 14,
    'md': 15,
    'lg': 16
  }[design.fontSize];

  const computedStyles = {
    '--theme-color': themeColor,
    '--line-height': design.lineHeight,
    '--page-margin': `${design.pageMargin}px`,
    '--section-spacing': `${design.sectionSpacing}px`,
    '--item-spacing': `${design.itemSpacing}px`,
    fontSize: `${fontSizeBase}px`
  } as React.CSSProperties;

  // --- Helpers ---

  const getSectionPosition = (section: SectionConfig) => {
      if (section.position) return section.position;
      
      // Default behavior fallbacks if position not strictly set
      if (section.type === 'skills') return 'sidebar';
      if (section.type === 'custom') {
          const customSection = customSections.find(cs => cs.id === section.id);
          if (customSection?.type === 'skill') return 'sidebar';
      }
      return 'main';
  };

  const getSocialIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes('linkedin')) return Linkedin;
    if (p.includes('github')) return Github;
    if (p.includes('twitter') || p.includes('x.com')) return Twitter;
    if (p.includes('instagram')) return Instagram;
    if (p.includes('facebook')) return Facebook;
    return Globe;
  };

  const formatUrl = (url: string) => {
      return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  };

  const getSocialLabel = (link: SocialLink) => {
      if (socialTextDisplay === 'url') {
          return formatUrl(link.url);
      }
      return link.platform;
  };

  const ContactItem: React.FC<{ icon?: any, text: string, link?: string, className?: string }> = ({ icon: Icon, text, link, className = "" }) => {
      if (!text) return null;
      return (
        <div className={`flex items-center gap-1.5 ${className}`}>
            {showIcons && Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
            {link ? (
                <a href={link} target="_blank" rel="noreferrer" className="hover:underline truncate">{text}</a>
            ) : (
                <span className="truncate">{text}</span>
            )}
        </div>
      );
  };

  const getLevelWidth = (level: string) => {
      switch(level.toLowerCase()) {
          case 'beginner': return '25%';
          case 'intermediate': return '50%';
          case 'advanced': return '75%';
          case 'expert': return '100%';
          default: return '50%';
      }
  };

  // --- Section Content Renderers ---

  const RenderSectionContent: React.FC<{ 
      config: SectionConfig, 
      variant?: 'modern' | 'professional' | 'simple' | 'elegant' | 'creative' | 'cool'
  }> = ({ config, variant = 'modern' }) => {
      
      const isModern = variant === 'modern';
      const isProfessional = variant === 'professional';
      const isSimple = variant === 'simple';
      const isElegant = variant === 'elegant';
      const isCreative = variant === 'creative';
      const isCool = variant === 'cool';
      
      // Helper to check if we are in sidebar context for visual tweaks
      const isSidebar = getSectionPosition(config) === 'sidebar';
      // For Creative layout, sidebar is dark mode
      const isDarkSidebar = isCreative && isSidebar;

      // Standard Experience
      if (config.type === 'experience') {
          return (
             <div className="space-y-[var(--item-spacing)]">
                 {experience.map(exp => (
                     <div key={exp.id} className={isCreative && !isSidebar ? "relative pl-6 border-l border-gray-700" : ""}>
                         {isCreative && !isSidebar && <div className="absolute left-[-4px] top-1.5 w-2 h-2 rounded-full bg-[var(--theme-color)]"></div>}
                         
                         <div className={`flex ${isProfessional || isElegant || isCool ? 'justify-between items-baseline' : 'flex-col mb-1'}`}>
                             <h3 className={`font-bold ${isElegant ? 'text-lg' : ''} ${isDarkSidebar ? 'text-white' : 'text-gray-900'}`} style={{ fontSize: '1.1em' }}>
                                 {exp.title}
                                 {exp.url && <a href={exp.url} target="_blank" rel="noreferrer" className="ml-2 text-blue-600 hover:underline inline-block"><LinkIcon className="w-3 h-3" /></a>}
                             </h3>
                             <span className={`text-xs font-medium ${isModern ? 'bg-gray-100 px-2 py-0.5 rounded w-fit mt-1 text-gray-800' : (isDarkSidebar ? 'text-gray-400' : 'text-gray-500')}`}>
                                 {exp.startDate} — {exp.current ? 'Present' : exp.endDate}
                             </span>
                         </div>
                         <div className={`font-semibold mb-2 ${isElegant ? 'italic font-normal' : ''} ${isCreative ? 'text-[var(--theme-color)]' : (isDarkSidebar ? 'text-gray-300' : 'text-gray-700')}`} style={{ fontSize: '0.95em' }}>
                             {exp.company} <span className={`${isDarkSidebar ? 'text-gray-500' : 'text-gray-400'} font-normal`}>• {exp.location}</span>
                         </div>
                         <p className={`${isDarkSidebar ? 'text-gray-300' : 'text-gray-600'} whitespace-pre-wrap text-justify`} style={{ lineHeight: 'var(--line-height)' }}>{exp.description}</p>
                     </div>
                 ))}
             </div>
          );
      }

      // Standard Education
      if (config.type === 'education') {
          return (
              <div className="space-y-[var(--item-spacing)]">
                  {education.map(edu => (
                      <div key={edu.id} className={isCreative && !isSidebar ? "relative pl-6 border-l border-gray-700" : ""}>
                          {isCreative && !isSidebar && <div className="absolute left-[-4px] top-1.5 w-2 h-2 rounded-full bg-[var(--theme-color)]"></div>}
                          
                           <div className={`flex ${isProfessional || isElegant || isCool ? 'justify-between items-baseline' : 'flex-col mb-1'}`}>
                              <h3 className={`font-bold ${isElegant ? 'text-lg' : ''} ${isDarkSidebar ? 'text-white' : 'text-gray-900'}`} style={{ fontSize: '1.1em' }}>
                                  {edu.school}
                                  {edu.url && <a href={edu.url} target="_blank" rel="noreferrer" className="ml-2 text-blue-600 hover:underline inline-block"><LinkIcon className="w-3 h-3" /></a>}
                              </h3>
                              <span className={`text-xs ${isDarkSidebar ? 'text-gray-400' : 'text-gray-500'}`}>{edu.startDate} — {edu.endDate}</span>
                          </div>
                          <div className={`${isDarkSidebar ? 'text-gray-300' : 'text-gray-700'} ${isCreative ? 'text-[var(--theme-color)] font-medium' : ''}`}>{edu.degree}</div>
                          {edu.description && <p className={`${isDarkSidebar ? 'text-gray-400' : 'text-gray-600'} mt-1 whitespace-pre-wrap`} style={{ lineHeight: 'var(--line-height)' }}>{edu.description}</p>}
                      </div>
                  ))}
              </div>
          );
      }

      // Standard Skills
      if (config.type === 'skills') {
          if (isCreative) { // Creative sidebar always uses bars or specific style
             return (
                 <div className="space-y-3">
                     {skills.map(skill => (
                         <div key={skill.id}>
                             <div className={`flex justify-between text-xs mb-1 ${isDarkSidebar ? 'text-white' : 'text-gray-900'}`}>
                                 <span>{skill.name}</span>
                             </div>
                             <div className={`w-full rounded-full h-1.5 ${isDarkSidebar ? 'bg-gray-700' : 'bg-gray-200'}`}>
                                 <div 
                                    className="bg-[var(--theme-color)] h-1.5 rounded-full" 
                                    style={{ width: getLevelWidth(skill.level) }}
                                 ></div>
                             </div>
                         </div>
                     ))}
                 </div>
             );
          }
          return (
              <div className="flex flex-wrap gap-2">
                  {skills.map(skill => (
                      <span 
                        key={skill.id} 
                        className={`text-xs font-medium px-2 py-1 rounded ${
                            isSimple ? 'border border-gray-300 bg-transparent text-gray-800' : 
                            isElegant ? 'bg-gray-50 text-gray-800 italic' : 
                            isCool ? 'bg-blue-50 text-blue-900 border border-blue-100' :
                            'bg-gray-100 text-gray-700'
                        }`}
                      >
                          {skill.name}
                      </span>
                  ))}
              </div>
          );
      }

      // Custom Sections
      if (config.type === 'custom') {
          const section = customSections.find(s => s.id === config.id);
          if (!section) return null;

          if (section.type === 'skill') {
              if (isCreative) {
                return (
                    <div className="space-y-3">
                        {(section.skills || []).map(skill => (
                            <div key={skill.id}>
                                <div className={`flex justify-between text-xs mb-1 ${isDarkSidebar ? 'text-white' : 'text-gray-900'}`}>
                                    <span>{skill.name}</span>
                                </div>
                                <div className={`w-full rounded-full h-1.5 ${isDarkSidebar ? 'bg-gray-700' : 'bg-gray-200'}`}>
                                    <div 
                                        className="bg-[var(--theme-color)] h-1.5 rounded-full" 
                                        style={{ width: getLevelWidth(skill.level) }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                );
              }
              return (
                <div className="flex flex-wrap gap-2">
                    {(section.skills || []).map(skill => (
                        <span key={skill.id} className={`text-xs font-medium px-2 py-1 rounded ${
                            isSimple ? 'border border-gray-300 bg-transparent text-gray-800' : 
                            isElegant ? 'bg-gray-50 text-gray-800 italic' : 
                            isCool ? 'bg-blue-50 text-blue-900 border border-blue-100' :
                            'bg-gray-100 text-gray-700'
                        }`}>
                            {skill.name}
                        </span>
                    ))}
                </div>
              );
          }

          return (
            <div className="space-y-[var(--item-spacing)]">
                {section.items.map(item => (
                    <div key={item.id} className={isCreative && !isSidebar ? "relative pl-6 border-l border-gray-700" : ""}>
                        {isCreative && !isSidebar && <div className="absolute left-[-4px] top-1.5 w-2 h-2 rounded-full bg-[var(--theme-color)]"></div>}
                        
                        <div className={`flex ${isProfessional || isElegant || isCool ? 'justify-between items-baseline' : 'flex-col mb-1'}`}>
                            <h3 className={`font-bold ${isElegant ? 'text-lg' : ''} ${isDarkSidebar ? 'text-white' : 'text-gray-900'}`} style={{ fontSize: '1.1em' }}>
                                {item.title}
                                {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="ml-2 text-blue-600 hover:underline inline-block"><LinkIcon className="w-3 h-3" /></a>}
                            </h3>
                            {(item.startDate || item.endDate) && (
                                <span className={`text-xs font-medium ${isModern ? 'bg-gray-100 px-2 py-0.5 rounded w-fit text-gray-800' : (isDarkSidebar ? 'text-gray-400' : 'text-gray-500')}`}>
                                    {item.startDate} {item.startDate && item.endDate ? '—' : ''} {item.endDate}
                                </span>
                            )}
                        </div>
                        {item.subtitle && <div className={`font-semibold mb-2 ${isElegant ? 'italic font-normal' : ''} ${isCreative ? 'text-[var(--theme-color)]' : (isDarkSidebar ? 'text-gray-300' : 'text-gray-700')}`} style={{ fontSize: '0.95em' }}>{item.subtitle}</div>}
                        <p className={`${isDarkSidebar ? 'text-gray-400' : 'text-gray-600'} whitespace-pre-wrap`} style={{ lineHeight: 'var(--line-height)' }}>{item.description}</p>
                    </div>
                ))}
            </div>
          );
      }
      return null;
  };

  // --- LAYOUTS ---

  const ModernLayout = () => (
    <div className={`min-h-full w-full flex flex-col bg-white ${fontFamilyClass}`} style={computedStyles}>
        {/* Header */}
        <header className="p-[var(--page-margin)] pb-6 bg-slate-50 border-b-4" style={{ borderColor: themeColor }}>
            <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                    <h1 className="text-4xl font-bold text-gray-900 uppercase tracking-tight mb-2">{personalInfo.fullName}</h1>
                    <p className="text-xl font-medium text-gray-600 mb-4" style={{ color: themeColor }}>{personalInfo.jobTitle}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-600">
                        {personalInfo.email && <ContactItem icon={Mail} text={personalInfo.email} />}
                        {personalInfo.phone && <ContactItem icon={Phone} text={personalInfo.phone} />}
                        {personalInfo.location && <ContactItem icon={MapPin} text={personalInfo.location} />}
                        {personalInfo.socialLinks.map(link => (
                            <ContactItem key={link.id} icon={getSocialIcon(link.platform)} text={getSocialLabel(link)} link={link.url} />
                        ))}
                    </div>
                </div>
                {personalInfo.photo && (
                    <img src={personalInfo.photo} alt={personalInfo.fullName} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                )}
            </div>
        </header>
        
        {/* Content */}
        <div className="p-[var(--page-margin)] pt-6 grid grid-cols-12 gap-8 flex-1">
            <div className="col-span-8">
                {personalInfo.summary && (
                    <section className="mb-[var(--section-spacing)]">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3 border-b pb-1" style={{ color: themeColor }}>Profile</h2>
                        <p className="text-gray-700 whitespace-pre-wrap" style={{ lineHeight: 'var(--line-height)' }}>{personalInfo.summary}</p>
                    </section>
                )}
                {sectionOrder.map(section => 
                    (section.isEnabled && getSectionPosition(section) === 'main') && (
                        <section key={section.id} className="mb-[var(--section-spacing)]">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 border-b pb-1" style={{ color: themeColor }}>{section.name}</h2>
                            <RenderSectionContent config={section} variant="modern" />
                        </section>
                    )
                )}
            </div>
            <div className="col-span-4">
                {sectionOrder.map(section => 
                    (section.isEnabled && getSectionPosition(section) === 'sidebar') && (
                        <section key={section.id} className="mb-[var(--section-spacing)]">
                             <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3 border-b pb-1" style={{ color: themeColor }}>{section.name}</h2>
                             <RenderSectionContent config={section} variant="modern" />
                        </section>
                    )
                )}
            </div>
        </div>
    </div>
  );

  const ProfessionalLayout = () => (
    <div className={`min-h-full w-full flex flex-col bg-white ${fontFamilyClass}`} style={computedStyles}>
        <div className="p-[var(--page-margin)]">
             {/* Header */}
             <header className="text-center border-b-2 border-gray-900 pb-6 mb-8">
                <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide mb-2">{personalInfo.fullName}</h1>
                <p className="text-lg text-gray-700 font-medium mb-3">{personalInfo.jobTitle}</p>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-gray-600">
                    {personalInfo.email && <ContactItem icon={Mail} text={personalInfo.email} />}
                    {personalInfo.phone && <ContactItem icon={Phone} text={personalInfo.phone} />}
                    {personalInfo.location && <ContactItem icon={MapPin} text={personalInfo.location} />}
                    {personalInfo.socialLinks.map(link => (
                        <ContactItem key={link.id} icon={getSocialIcon(link.platform)} text={getSocialLabel(link)} link={link.url} />
                    ))}
                </div>
             </header>

             {/* Summary */}
             {personalInfo.summary && (
                 <section className="mb-[var(--section-spacing)]">
                     <h2 className="text-base font-bold uppercase border-b border-gray-300 mb-3 text-gray-900 tracking-wider">Professional Summary</h2>
                     <p className="text-gray-800 leading-relaxed text-justify" style={{ lineHeight: 'var(--line-height)' }}>{personalInfo.summary}</p>
                 </section>
             )}

             {/* Sections - Single Column - renders everything in order */}
             {sectionOrder.map(section => 
                 section.isEnabled && (
                     <section key={section.id} className="mb-[var(--section-spacing)]">
                         <h2 className="text-base font-bold uppercase border-b border-gray-300 mb-4 text-gray-900 tracking-wider">{section.name}</h2>
                         <RenderSectionContent config={section} variant="professional" />
                     </section>
                 )
             )}
        </div>
    </div>
  );

  const SimpleLayout = () => (
      <div className={`min-h-full w-full flex flex-col bg-white ${fontFamilyClass}`} style={computedStyles}>
          <div className="p-[var(--page-margin)]">
              {/* Header */}
              <header className="mb-8">
                  <h1 className="text-4xl font-bold text-gray-900 mb-1">{personalInfo.fullName}</h1>
                  <p className="text-xl text-gray-600 mb-3">{personalInfo.jobTitle}</p>
                  <div className="flex flex-col gap-1 text-sm text-gray-500">
                      <div className="flex gap-4">
                        {personalInfo.email && <ContactItem icon={Mail} text={personalInfo.email} />}
                        {personalInfo.phone && <ContactItem icon={Phone} text={personalInfo.phone} />}
                      </div>
                      <div className="flex gap-4">
                        {personalInfo.location && <ContactItem icon={MapPin} text={personalInfo.location} />}
                        {personalInfo.socialLinks.map(link => (
                            <ContactItem key={link.id} icon={getSocialIcon(link.platform)} text={getSocialLabel(link)} link={link.url} />
                        ))}
                      </div>
                  </div>
              </header>

              {/* Summary */}
              {personalInfo.summary && (
                 <section className="mb-[var(--section-spacing)]">
                     <p className="text-gray-700 leading-relaxed border-l-2 pl-4" style={{ borderColor: themeColor, lineHeight: 'var(--line-height)' }}>{personalInfo.summary}</p>
                 </section>
              )}

              {/* Sections - Single Column */}
              {sectionOrder.map(section => 
                 section.isEnabled && (
                     <section key={section.id} className="mb-[var(--section-spacing)]">
                         <h2 className="text-lg font-bold text-gray-900 mb-3 uppercase tracking-wide" style={{ color: themeColor }}>{section.name}</h2>
                         <RenderSectionContent config={section} variant="simple" />
                     </section>
                 )
             )}
          </div>
      </div>
  );

  const ElegantLayout = () => (
      <div className={`min-h-full w-full flex flex-col bg-[#fdfbf7] ${fontFamilyClass}`} style={computedStyles}>
          <div className="p-[var(--page-margin)] max-w-3xl mx-auto w-full">
               {/* Header */}
               <header className="text-center mb-10 mt-4">
                  <div className="inline-block border-b pb-2 mb-4 border-gray-300">
                    <h1 className="text-4xl font-serif text-gray-900 mb-1 tracking-wide">{personalInfo.fullName}</h1>
                  </div>
                  <p className="text-sm uppercase tracking-[0.2em] text-gray-500 mb-4">{personalInfo.jobTitle}</p>
                  <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500 uppercase tracking-wider">
                      {personalInfo.email && <span>{personalInfo.email}</span>}
                      {personalInfo.phone && <span>{personalInfo.phone}</span>}
                      {personalInfo.location && <span>{personalInfo.location}</span>}
                      {personalInfo.socialLinks.map(link => (
                          <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="hover:text-black">{getSocialLabel(link)}</a>
                      ))}
                  </div>
               </header>

                {/* Summary */}
                {personalInfo.summary && (
                    <section className="mb-[var(--section-spacing)] text-center">
                        <p className="text-gray-700 italic" style={{ lineHeight: 'var(--line-height)' }}>{personalInfo.summary}</p>
                    </section>
                )}

                <div className="grid grid-cols-1 gap-2">
                    {sectionOrder.map(section => 
                         section.isEnabled && (
                             <section key={section.id} className="mb-[var(--section-spacing)]">
                                 <div className="flex items-center mb-6">
                                     <div className="flex-1 h-px bg-gray-200"></div>
                                     <h2 className="px-4 text-sm font-serif font-bold uppercase tracking-widest text-gray-800">{section.name}</h2>
                                     <div className="flex-1 h-px bg-gray-200"></div>
                                 </div>
                                 <RenderSectionContent config={section} variant="elegant" />
                             </section>
                         )
                    )}
                </div>
          </div>
      </div>
  );

  const CreativeLayout = () => (
      <div className={`min-h-full w-full flex flex-row bg-white ${fontFamilyClass}`} style={computedStyles}>
          {/* Left Sidebar */}
          <aside className="w-[35%] bg-gray-900 text-white p-[var(--page-margin)] flex flex-col gap-8 shrink-0">
                <div className="flex flex-col items-center text-center">
                    {personalInfo.photo ? (
                        <img 
                            src={personalInfo.photo} 
                            alt={personalInfo.fullName} 
                            className="w-32 h-32 rounded-full object-cover border-4 mb-4"
                            style={{ borderColor: themeColor }}
                        />
                    ) : (
                        <div className="w-32 h-32 rounded-full border-4 flex items-center justify-center bg-gray-800 mb-4" style={{ borderColor: themeColor }}>
                            <span className="text-4xl font-bold text-gray-600">{personalInfo.fullName.charAt(0)}</span>
                        </div>
                    )}
                    <h1 className="text-2xl font-bold uppercase tracking-wide mb-2">{personalInfo.fullName}</h1>
                    <p className="text-sm font-medium tracking-wider opacity-90" style={{ color: themeColor }}>{personalInfo.jobTitle}</p>
                </div>

                <div className="space-y-3 text-sm opacity-90">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 border-b border-gray-700 pb-2">Contact</h3>
                    {personalInfo.email && <ContactItem icon={Mail} text={personalInfo.email} />}
                    {personalInfo.phone && <ContactItem icon={Phone} text={personalInfo.phone} />}
                    {personalInfo.location && <ContactItem icon={MapPin} text={personalInfo.location} />}
                    {personalInfo.socialLinks.map(link => (
                        <ContactItem key={link.id} icon={getSocialIcon(link.platform)} text={getSocialLabel(link)} link={link.url} />
                    ))}
                </div>

                {/* Sidebar Sections - Explicitly sidebar OR type=skills if undefined */}
                {sectionOrder.map(section => {
                     if (section.isEnabled && getSectionPosition(section) === 'sidebar') {
                         return (
                             <div key={section.id}>
                                 <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 border-b border-gray-700 pb-2">{section.name}</h3>
                                 <RenderSectionContent config={section} variant="creative" />
                             </div>
                         );
                     }
                     return null;
                })}
          </aside>

          {/* Right Content */}
          <main className="flex-1 p-[var(--page-margin)] bg-white">
               {personalInfo.summary && (
                   <section className="mb-[var(--section-spacing)]">
                       <h2 className="text-xl font-bold uppercase tracking-wide mb-3 flex items-center gap-2">
                           <span className="w-8 h-1 bg-[var(--theme-color)]"></span>
                           Profile
                       </h2>
                       <p className="text-gray-700 leading-relaxed">{personalInfo.summary}</p>
                   </section>
               )}

               {sectionOrder.map(section => {
                   // Render main sections here
                   if (section.isEnabled && getSectionPosition(section) === 'main') {
                       return (
                           <section key={section.id} className="mb-[var(--section-spacing)]">
                               <h2 className="text-xl font-bold uppercase tracking-wide mb-4 flex items-center gap-2">
                                   <span className="w-8 h-1 bg-[var(--theme-color)]"></span>
                                   {section.name}
                               </h2>
                               <RenderSectionContent config={section} variant="creative" />
                           </section>
                       );
                   }
                   return null;
               })}
          </main>
      </div>
  );

  const CoolLayout = () => (
    <div className={`min-h-full w-full flex flex-col bg-white ${fontFamilyClass}`} style={computedStyles}>
        <header className="p-[var(--page-margin)] pb-4 text-center border-b-4 border-[var(--theme-color)]">
             <h1 className="text-5xl font-serif font-bold mb-2 text-[var(--theme-color)]">{personalInfo.fullName}</h1>
             <p className="text-xl text-gray-600 uppercase tracking-widest mb-4">{personalInfo.jobTitle}</p>
             <div className="flex justify-center gap-4 text-sm font-medium text-gray-500 uppercase">
                 {personalInfo.email && <span>{personalInfo.email}</span>}
                 <span>|</span>
                 {personalInfo.phone && <span>{personalInfo.phone}</span>}
                 {personalInfo.location && (
                     <>
                         <span>|</span>
                         <span>{personalInfo.location}</span>
                     </>
                 )}
             </div>
        </header>

        <div className="flex-1 grid grid-cols-12">
             {/* Left Main Column */}
             <div className="col-span-8 p-[var(--page-margin)] pr-8 border-r border-gray-200">
                 {personalInfo.summary && (
                     <section className="mb-[var(--section-spacing)]">
                         <h2 className="text-2xl font-serif text-[var(--theme-color)] border-b-2 border-gray-100 mb-4 pb-1">Profile</h2>
                         <p className="text-gray-700 italic text-lg leading-relaxed">{personalInfo.summary}</p>
                     </section>
                 )}

                 {sectionOrder.map(section => {
                      if (section.isEnabled && getSectionPosition(section) === 'main') {
                          return (
                            <section key={section.id} className="mb-[var(--section-spacing)]">
                                <h2 className="text-2xl font-serif text-[var(--theme-color)] border-b-2 border-gray-100 mb-4 pb-1">{section.name}</h2>
                                <RenderSectionContent config={section} variant="cool" />
                            </section>
                          );
                      }
                      return null;
                 })}
             </div>

             {/* Right Sidebar Column */}
             <div className="col-span-4 bg-blue-50/50 p-[var(--page-margin)] pl-6">
                 {personalInfo.photo && (
                     <div className="mb-8">
                         <img src={personalInfo.photo} alt={personalInfo.fullName} className="w-full aspect-square object-cover grayscale contrast-125" />
                     </div>
                 )}

                 <div className="space-y-8">
                     {/* Render Sidebar sections here */}
                     {sectionOrder.map(section => {
                        if (section.isEnabled && getSectionPosition(section) === 'sidebar') {
                            return (
                                <section key={section.id}>
                                    <h2 className="text-xl font-serif text-[var(--theme-color)] mb-4">{section.name}</h2>
                                    <RenderSectionContent config={section} variant="cool" />
                                </section>
                            );
                        }
                        return null;
                     })}

                     {/* Social Links */}
                     <section>
                         <h2 className="text-xl font-serif text-[var(--theme-color)] mb-4">Connect</h2>
                         <div className="space-y-2">
                            {personalInfo.socialLinks.map(link => (
                                <div key={link.id} className="text-sm text-gray-700">
                                    <a href={link.url} target="_blank" rel="noreferrer" className="hover:text-[var(--theme-color)] font-medium block">
                                        {link.platform}
                                    </a>
                                    <span className="text-xs text-gray-500 truncate block">{formatUrl(link.url)}</span>
                                </div>
                            ))}
                         </div>
                     </section>
                 </div>
             </div>
        </div>
    </div>
  );

  // --- Main Render ---

  const renderLayout = () => {
      switch(layout) {
          case 'professional': return <ProfessionalLayout />;
          case 'simple': return <SimpleLayout />;
          case 'elegant': return <ElegantLayout />;
          case 'creative': return <CreativeLayout />;
          case 'cool': return <CoolLayout />;
          case 'modern':
          default: return <ModernLayout />;
      }
  };

  return (
    <div 
      className="resume-preview-container shadow-2xl mx-auto origin-top text-left transition-all duration-300 ease-in-out bg-white"
      style={{
        width: '794px',
        minHeight: '1123px',
        transform: `scale(${scale})`,
        marginBottom: `${(1 - scale) * -1123}px`
      }}
    >
      {renderLayout()}
    </div>
  );
};
