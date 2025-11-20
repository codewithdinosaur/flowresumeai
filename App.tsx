import React, { useState, useRef, useEffect } from 'react';
import { initialResumeData, mockResumeData, ResumeData, PersonalInfo, Experience, Education, Skill, CustomSection, SectionConfig, DesignSettings } from './types';
import { PersonalForm } from './components/editor/PersonalForm';
import { ExperienceForm } from './components/editor/ExperienceForm';
import { EducationForm } from './components/editor/EducationForm';
import { SkillsForm } from './components/editor/SkillsForm';
import { CustomSectionForm } from './components/editor/CustomSectionForm';
import { StructureForm } from './components/editor/StructureForm';
import { AiAssistant } from './components/editor/AiAssistant';
import { ResumePreview } from './components/preview/ResumePreview';
import { TemplateSelector } from './components/editor/TemplateSelector';
import { Button } from './components/ui/Button';
import { AddSectionModal } from './components/editor/AddSectionModal';
import { SmartFillModal } from './components/editor/SmartFillModal';
import { FileDown, LayoutTemplate, User, Briefcase, GraduationCap, Wrench, Palette, Check, Layers, Star, FolderGit2, Type, AlignVerticalSpaceAround, Scaling, Settings, Sparkles, Globe, ToggleLeft, ToggleRight, Eye, Edit, Moon, Sun } from 'lucide-react';

type TabId = 'ai-assistant' | 'design' | 'personal' | 'structure' | string;

const App: React.FC = () => {
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
  const [activeTab, setActiveTab] = useState<TabId>('ai-assistant');
  const [previewScale, setPreviewScale] = useState(0.65);
  const [isAddContentModalOpen, setIsAddContentModalOpen] = useState(false);
  const [isSmartFillOpen, setIsSmartFillOpen] = useState(false);
  const [hasSelectedInitialDesign, setHasSelectedInitialDesign] = useState(false);
  const [isMobilePreviewOpen, setIsMobilePreviewOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const previewRef = useRef<HTMLDivElement>(null);

  // Initialize Theme
  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDarkMode(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDarkMode(false);
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDarkMode(true);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 1024) {
        const targetScale = Math.min((width - 32) / 794, 1);
        setPreviewScale(targetScale);
      } else if (window.innerWidth < 1400) {
        setPreviewScale(0.6);
      } else {
        setPreviewScale(0.75);
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleInitialTemplateSelect = (layout: ResumeData['layout']) => {
    setResumeData(prev => ({ ...prev, layout }));
    setHasSelectedInitialDesign(true);
  };

  const hasUserContent = (data: ResumeData) => {
      return data.personalInfo.fullName.trim() !== '' || data.experience.length > 0 || data.education.length > 0 || data.skills.length > 0;
  };

  const previewData = hasUserContent(resumeData) ? resumeData : {
      ...mockResumeData,
      themeColor: resumeData.themeColor,
      layout: resumeData.layout,
      design: resumeData.design,
      sectionOrder: resumeData.sectionOrder
  };

  const updatePersonalInfo = (field: keyof PersonalInfo, value: any) => {
    setResumeData(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: value } }));
  };

  const updateExperience = (newExp: Experience[]) => {
    setResumeData(prev => ({ ...prev, experience: newExp }));
  };

  const updateEducation = (newEdu: Education[]) => {
    setResumeData(prev => ({ ...prev, education: newEdu }));
  };

  const updateSkills = (newSkills: Skill[]) => {
    setResumeData(prev => ({ ...prev, skills: newSkills }));
  };

  const updateCustomSection = (updatedSection: CustomSection) => {
    setResumeData(prev => ({
        ...prev,
        customSections: prev.customSections.map(s => s.id === updatedSection.id ? updatedSection : s)
    }));
  };

  const updateDesign = (field: keyof DesignSettings, value: any) => {
      setResumeData(prev => ({
          ...prev,
          design: { ...prev.design, [field]: value }
      }));
  };

  const handleReorderSections = (newOrder: SectionConfig[]) => {
    setResumeData(prev => ({ ...prev, sectionOrder: newOrder }));
  };

  const handleAddSection = (name: string, type: 'normal' | 'skill' = 'normal', icon?: string, presetId?: string) => {
    if (presetId && ['experience', 'education', 'skills'].includes(presetId)) {
        const exists = resumeData.sectionOrder.find(s => s.id === presetId);
        if (exists && !exists.isEnabled) {
            setResumeData(prev => ({
                ...prev,
                sectionOrder: prev.sectionOrder.map(s => s.id === presetId ? { ...s, isEnabled: true } : s)
            }));
            setActiveTab(presetId);
            return;
        } else if (exists) {
            setActiveTab(presetId);
            return;
        }
    }

    const newId = `custom-${Date.now()}`;
    const newSection: CustomSection = { 
        id: newId, 
        name, 
        type, 
        items: [], 
        skills: [],
        icon 
    };
    const newOrder: SectionConfig = { id: newId, name, type: 'custom', isEnabled: true };

    setResumeData(prev => ({
        ...prev,
        customSections: [...prev.customSections, newSection],
        sectionOrder: [...prev.sectionOrder, newOrder]
    }));
    
    setActiveTab(newId);
  };

  const handleAddGeneratedSection = (section: CustomSection) => {
      const newOrder: SectionConfig = { id: section.id, name: section.name, type: 'custom', isEnabled: true };
      setResumeData(prev => ({
          ...prev,
          customSections: [...prev.customSections, section],
          sectionOrder: [...prev.sectionOrder, newOrder]
      }));
      setActiveTab(section.id);
  };

  const handleRemoveSection = (id: string) => {
      setResumeData(prev => ({
          ...prev,
          customSections: prev.customSections.filter(s => s.id !== id),
          sectionOrder: prev.sectionOrder.filter(s => s.id !== id)
      }));
      if (activeTab === id) {
          setActiveTab('structure');
      }
  };

  const handlePrint = () => {
    window.print();
  };

  const getTabIcon = (type: string) => {
      switch(type) {
          case 'experience': return <Briefcase className="w-4 h-4" />;
          case 'education': return <GraduationCap className="w-4 h-4" />;
          case 'skills': return <Wrench className="w-4 h-4" />;
          default: return <FolderGit2 className="w-4 h-4" />;
      }
  };

  const renderTabs = () => {
      const fixedStartTabs = [
          { id: 'ai-assistant', icon: <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />, label: 'AI Builder' },
          { id: 'design', icon: <Palette className="w-4 h-4" />, label: 'Design' },
          { id: 'personal', icon: <User className="w-4 h-4" />, label: 'Personal' },
          { id: 'structure', icon: <Layers className="w-4 h-4" />, label: 'Structure' },
      ];
      
      const dynamicTabs = resumeData.sectionOrder
        .filter(section => section.isEnabled)
        .map(section => ({
            id: section.id,
            icon: getTabIcon(section.type),
            label: section.name
        }));

      return [...fixedStartTabs, ...dynamicTabs];
  };

  const layoutOptions = [
      { id: 'modern', name: 'Modern', color: 'bg-gray-100' },
      { id: 'professional', name: 'Professional', color: 'bg-white border border-gray-200' },
      { id: 'elegant', name: 'Elegant', color: 'bg-slate-800 text-white' },
      { id: 'simple', name: 'Simple', color: 'bg-white border border-gray-200' },
      { id: 'creative', name: 'Creative', color: 'bg-gray-900 text-white' },
      { id: 'cool', name: 'Cool', color: 'bg-blue-50 border border-blue-200' },
  ];

  const renderContent = () => {
      // We wrap content in a fade-in container
      const contentWrapper = (children: React.ReactNode) => (
        <div key={activeTab} className="animate-fade-in">
            {children}
        </div>
      );

      if (activeTab === 'ai-assistant') {
        return contentWrapper(<AiAssistant resumeData={resumeData} setResumeData={setResumeData} />);
      }
      if (activeTab === 'personal') {
          return contentWrapper(<PersonalForm data={resumeData.personalInfo} onChange={updatePersonalInfo} />);
      }
      if (activeTab === 'structure') {
          return contentWrapper(
            <StructureForm 
                sections={resumeData.sectionOrder} 
                onReorder={handleReorderSections}
                onOpenAddModal={() => setIsAddContentModalOpen(true)}
                onRemoveSection={handleRemoveSection}
                onSmartFill={() => setIsSmartFillOpen(true)}
            />
          );
      }
      if (activeTab === 'design') {
          return contentWrapper(
            <div className="space-y-8 pb-10">
                <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
                        <LayoutTemplate className="w-4 h-4" /> Layout
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        {layoutOptions.map(layout => (
                            <button
                            key={layout.id}
                            onClick={() => setResumeData(prev => ({...prev, layout: layout.id as any}))}
                            className={`relative p-4 rounded-xl border-2 transition-all text-left group hover:border-blue-300 active:scale-95 ${
                                resumeData.layout === layout.id 
                                ? 'border-blue-600 ring-1 ring-blue-600 bg-blue-50/50 dark:bg-blue-900/30' 
                                : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:shadow-md'
                            }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                <span className={`font-semibold ${resumeData.layout === layout.id ? 'text-blue-800 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'}`}>{layout.name}</span>
                                {resumeData.layout === layout.id && <div className="bg-blue-600 text-white rounded-full p-0.5"><Check className="w-3 h-3" /></div>}
                                </div>
                                <div className={`w-full h-20 rounded-md opacity-50 ${layout.color} flex flex-col p-2 gap-1 overflow-hidden`}>
                                    <div className={`w-1/2 h-2 rounded-sm bg-current opacity-20`}></div>
                                    <div className="w-1/3 h-1.5 bg-current opacity-10 rounded-sm"></div>
                                    <div className="w-full h-px bg-current opacity-10 my-1"></div>
                                    <div className="w-3/4 h-1.5 bg-current opacity-10 rounded-sm"></div>
                                    <div className="w-3/4 h-1.5 bg-current opacity-10 rounded-sm"></div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
                
                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
                        <Palette className="w-4 h-4" /> Accent Color
                    </h3>
                    <div className="flex flex-wrap gap-3">
                        {['#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#f59e0b', '#0ea5e9', '#ec4899', '#6366f1', '#111827'].map(color => (
                            <button
                            key={color}
                            onClick={() => setResumeData(prev => ({...prev, themeColor: color}))}
                            className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 active:scale-95 flex items-center justify-center shadow-sm ${resumeData.themeColor === color ? 'border-white ring-2 ring-blue-400 shadow-lg' : 'border-transparent'}`}
                            style={{ backgroundColor: color }}
                            >
                                {resumeData.themeColor === color && <Check className="w-5 h-5 text-white drop-shadow-md" />}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
                        <Globe className="w-4 h-4" /> Iconography & Links
                    </h3>
                    
                    <div className="space-y-4 bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Show Icons</label>
                            <button 
                                onClick={() => updateDesign('showIcons', !resumeData.design.showIcons)}
                                className={`text-2xl transition-colors ${resumeData.design.showIcons ? 'text-blue-600' : 'text-gray-300 dark:text-gray-600 hover:text-gray-400'}`}
                            >
                                {resumeData.design.showIcons ? <ToggleRight className="w-9 h-9" /> : <ToggleLeft className="w-9 h-9" />}
                            </button>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2 block">Link Text Style</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => updateDesign('socialTextDisplay', 'platform')}
                                    className={`px-3 py-2.5 text-sm border rounded-lg transition-all ${resumeData.design.socialTextDisplay === 'platform' ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-500 font-medium shadow-sm' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
                                >
                                    Platform (e.g. LinkedIn)
                                </button>
                                <button
                                    onClick={() => updateDesign('socialTextDisplay', 'url')}
                                    className={`px-3 py-2.5 text-sm border rounded-lg transition-all ${resumeData.design.socialTextDisplay === 'url' ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-500 font-medium shadow-sm' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}
                                >
                                    Full URL
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
                        <Type className="w-4 h-4" /> Typography
                    </h3>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Font Family</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['sans', 'serif', 'mono'].map((font) => (
                                    <button
                                        key={font}
                                        onClick={() => updateDesign('fontFamily', font)}
                                        className={`px-3 py-2 text-sm border rounded-md transition-colors capitalize ${resumeData.design.fontFamily === font ? 'bg-blue-50 border-blue-500 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 font-medium' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:border-gray-300'}`}
                                    >
                                        {font}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          );
      }

      if (activeTab === 'experience') {
          return contentWrapper(<ExperienceForm experiences={resumeData.experience} onChange={updateExperience} />);
      }
      if (activeTab === 'education') {
          return contentWrapper(<EducationForm education={resumeData.education} onChange={updateEducation} />);
      }
      if (activeTab === 'skills') {
          return contentWrapper(<SkillsForm skills={resumeData.skills} onChange={updateSkills} jobTitle={resumeData.personalInfo.jobTitle} />);
      }

      const customSection = resumeData.customSections.find(s => s.id === activeTab);
      if (customSection) {
          return contentWrapper(<CustomSectionForm section={customSection} onChange={updateCustomSection} />);
      }

      return null;
  };

  if (!hasSelectedInitialDesign) {
    return <TemplateSelector onSelect={handleInitialTemplateSelect} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900 font-sans relative transition-colors duration-300">
      
      {/* Sidebar - Hidden on mobile if preview is open */}
      <aside className={`
        w-full lg:w-[500px] xl:w-[600px] flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 shadow-xl z-10 no-print transition-all duration-300
        ${isMobilePreviewOpen ? 'hidden lg:flex' : 'flex'}
      `}>
        
        <div className="h-16 border-b dark:border-gray-700 flex items-center px-4 md:px-6 justify-between bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-20 transition-colors">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 group cursor-default">
                <div className="p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-lg group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition-colors">
                    <LayoutTemplate className="w-5 h-5" />
                </div>
                <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">FlowResume<span className="text-blue-500 font-light">AI</span></span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
                title="Toggle Theme"
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              
              <Button size="sm" onClick={handlePrint} icon={<FileDown className="w-4 h-4" />} className="shadow-sm">
                  <span className="hidden md:inline">Download PDF</span>
                  <span className="md:hidden">PDF</span>
              </Button>
            </div>
        </div>

        <div className="flex overflow-x-auto scrollbar-hide border-b dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 px-2 transition-colors">
          {renderTabs().map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-all duration-200 outline-none ${
                activeTab === tab.id 
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white/50 dark:bg-gray-700/30' 
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100/50 dark:hover:bg-gray-700/30'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <div className={`flex-1 overflow-y-auto bg-gray-50/30 dark:bg-gray-900 scrollbar-thin ${activeTab === 'ai-assistant' ? 'p-0' : 'p-4 md:p-6'}`}>
          <div className={activeTab === 'ai-assistant' ? 'h-full' : 'max-w-2xl mx-auto'}>
            {renderContent()}
          </div>
        </div>
      </aside>

      {/* Main Preview - Hidden on mobile if preview is NOT open */}
      <main className={`
        flex-1 relative items-start justify-center overflow-y-auto p-4 lg:p-8 print-only
        bg-gradient-to-br from-slate-100 to-slate-200/50 dark:from-gray-800 dark:to-gray-900
        ${isMobilePreviewOpen ? 'flex' : 'hidden lg:flex'}
        print:p-0 print:bg-white print:overflow-visible transition-colors duration-300
      `}>
        <div className="sticky top-8 h-fit print:w-full print:h-auto print:static transition-transform origin-top duration-300 ease-out">
             {/* Note: ResumePreview stays white to mimic paper */}
             <ResumePreview data={previewData} scale={previewScale} />
        </div>
      </main>

      {/* Mobile Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50 lg:hidden no-print">
          <Button 
              className="shadow-2xl rounded-full w-14 h-14 p-0 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white ring-4 ring-white/30 dark:ring-black/30" 
              onClick={() => setIsMobilePreviewOpen(!isMobilePreviewOpen)}
              aria-label={isMobilePreviewOpen ? "Edit Resume" : "View Preview"}
          >
              {isMobilePreviewOpen ? <Edit className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
          </Button>
      </div>

      <AddSectionModal 
        isOpen={isAddContentModalOpen}
        onClose={() => setIsAddContentModalOpen(false)}
        onAddSection={handleAddSection}
        existingSections={resumeData.sectionOrder.map(s => s.id)}
      />

      <SmartFillModal
        isOpen={isSmartFillOpen}
        onClose={() => setIsSmartFillOpen(false)}
        jobTitle={resumeData.personalInfo.jobTitle}
        currentSections={resumeData.sectionOrder.filter(s => s.isEnabled).map(s => s.name)}
        onAddGeneratedSection={handleAddGeneratedSection}
      />

    </div>
  );
};

export default App;