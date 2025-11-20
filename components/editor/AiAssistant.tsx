import React, { useState, useEffect, useRef } from 'react';
import { createResumeChat, extractResumeFromFile } from '../../services/geminiService';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Send, Sparkles, User, Bot, RefreshCw, AlertCircle, Paperclip, Loader2 } from 'lucide-react';
import { ResumeData, Experience, Education, Skill, CustomItem, SocialLink } from '../../types';

interface AiAssistantProps {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
}

interface Message {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ resumeData, setResumeData }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initChat = async () => {
      try {
        const chat = createResumeChat();
        setChatSession(chat);
        const result = await chat.sendMessage({ message: "Start the resume building interview." });
        setMessages([{ role: 'model', text: result.text || "Hello! I'm your AI Resume Builder. You can chat with me to build your resume step-by-step, or upload an existing resume (PDF/Image) for me to analyze." }]);
      } catch (error) {
        console.error("Failed to init chat", error);
        setMessages([{ role: 'model', text: "Error initializing AI. Please check your API Key configuration.", isError: true }]);
      }
    };
    initChat();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleFunctionCall = (call: any) => {
    const { name, args } = call;
    if (name === 'updatePersonalInfo') {
      setResumeData(prev => {
        const newSocialLinks: SocialLink[] = [...prev.personalInfo.socialLinks];
        const addOrUpdateLink = (platform: string, url: string) => {
            if (!url) return;
            const index = newSocialLinks.findIndex(l => l.platform.toLowerCase() === platform.toLowerCase());
            if (index !== -1) {
                newSocialLinks[index] = { ...newSocialLinks[index], url };
            } else {
                newSocialLinks.push({ id: Date.now().toString() + Math.random(), platform, url });
            }
        };

        if (args.linkedin) addOrUpdateLink('LinkedIn', args.linkedin);
        if (args.github) addOrUpdateLink('GitHub', args.github);
        if (args.portfolio) addOrUpdateLink('Portfolio', args.portfolio);

        return {
            ...prev,
            personalInfo: { 
                ...prev.personalInfo, 
                fullName: args.fullName || prev.personalInfo.fullName,
                email: args.email || prev.personalInfo.email,
                phone: args.phone || prev.personalInfo.phone,
                location: args.location || prev.personalInfo.location,
                jobTitle: args.jobTitle || prev.personalInfo.jobTitle,
                summary: args.summary || prev.personalInfo.summary,
                socialLinks: newSocialLinks
            }
        };
      });
    } else if (name === 'addExperience') {
      const newExp: Experience = {
        id: Date.now().toString() + Math.random(),
        title: args.title,
        company: args.company,
        location: args.location || '',
        startDate: args.startDate || '',
        endDate: args.endDate || '',
        current: args.current || false,
        description: args.description || '',
        url: ''
      };
      setResumeData(prev => ({ ...prev, experience: [...prev.experience, newExp] }));
    } else if (name === 'addEducation') {
      const newEdu: Education = {
        id: Date.now().toString() + Math.random(),
        school: args.school,
        degree: args.degree,
        startDate: args.startDate || '',
        endDate: args.endDate || '',
        description: args.description || '',
        url: ''
      };
      setResumeData(prev => ({ ...prev, education: [...prev.education, newEdu] }));
    } else if (name === 'addSkill') {
      const newSkill: Skill = {
        id: Date.now().toString() + Math.random(),
        name: args.name,
        level: args.level || 'Intermediate',
      };
      setResumeData(prev => ({ ...prev, skills: [...prev.skills, newSkill] }));
    } else if (name === 'addProject') {
      setResumeData(prev => {
        let projectsSection = prev.customSections.find(s => s.name === 'Projects');
        let newSections = prev.customSections;
        let newOrder = prev.sectionOrder;
        let sectionId = projectsSection?.id;

        if (!projectsSection) {
            sectionId = `custom-${Date.now()}`;
            projectsSection = { id: sectionId, name: 'Projects', type: 'normal', items: [] };
            newSections = [...newSections, projectsSection];
            newOrder = [...newOrder, { id: sectionId, name: 'Projects', type: 'custom', isEnabled: true, position: 'main' }];
        }

        const newItem: CustomItem = {
            id: Date.now().toString() + Math.random(),
            title: args.title,
            subtitle: args.tools ? `Tools: ${args.tools}` : '',
            description: args.description || '',
        };

        return {
            ...prev,
            customSections: newSections.map(s => s.id === sectionId ? { ...s, items: [...s.items, newItem] } : s),
            sectionOrder: newOrder
        };
      });
    } else if (name === 'addCertification') {
        setResumeData(prev => {
            let certSection = prev.customSections.find(s => s.name === 'Certifications');
            let newSections = prev.customSections;
            let newOrder = prev.sectionOrder;
            let sectionId = certSection?.id;
    
            if (!certSection) {
                sectionId = `custom-${Date.now()}`;
                certSection = { id: sectionId, name: 'Certifications', type: 'normal', items: [] };
                newSections = [...newSections, certSection];
                newOrder = [...newOrder, { id: sectionId, name: 'Certifications', type: 'custom', isEnabled: true, position: 'main' }];
            }
    
            const newItem: CustomItem = {
                id: Date.now().toString() + Math.random(),
                title: args.name,
                subtitle: args.platform,
                startDate: args.year,
                description: '',
            };
    
            return {
                ...prev,
                customSections: newSections.map(s => s.id === sectionId ? { ...s, items: [...s.items, newItem] } : s),
                sectionOrder: newOrder
            };
        });
    } else if (name === 'moveSection') {
        const { sectionName, position } = args;
        setResumeData(prev => ({
            ...prev,
            sectionOrder: prev.sectionOrder.map(s => {
                if (s.name.toLowerCase().includes(sectionName.toLowerCase())) {
                    return { ...s, position: position.toLowerCase() };
                }
                return s;
            })
        }));
    }
  };

  const handleSend = async (retryText?: string) => {
    const userMsg = retryText || input.trim();
    if (!userMsg || !chatSession || isLoading) return;

    if (!retryText) {
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    }
    
    setIsLoading(true);

    try {
      let response = await chatSession.sendMessage({ message: userMsg });
      let loopCount = 0;
      while (response.functionCalls && response.functionCalls.length > 0 && loopCount < 5) {
        loopCount++;
        for (const call of response.functionCalls) {
           handleFunctionCall(call);
        }
        response = await chatSession.sendMessage({ 
            message: "The requested updates have been applied successfully. Please continue with the next step of the interview." 
        });
      }
      if (response.text) {
        setMessages(prev => [...prev, { role: 'model', text: response.text }]);
      }
    } catch (error: any) {
      let errorMessage = "Sorry, I encountered an error. Please try again.";
      if (error.message?.includes('API Key')) errorMessage = "API Key is missing or invalid.";
      setMessages(prev => [...prev, { role: 'model', text: errorMessage, isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
          setMessages(prev => [...prev, { role: 'model', text: "Sorry, I can only process PDF or Image files.", isError: true }]);
          return;
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
      setIsUploading(true);
      setMessages(prev => [...prev, { role: 'user', text: `Uploaded: ${file.name}` }]);

      try {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onloadend = async () => {
              const base64String = reader.result as string;
              const base64Data = base64String.split(',')[1];
              setMessages(prev => [...prev, { role: 'model', text: "I'm analyzing your resume document... This might take a few seconds." }]);
              try {
                  const response = await extractResumeFromFile(base64Data, file.type);
                  if (response.functionCalls) {
                      for (const call of response.functionCalls) {
                          handleFunctionCall(call);
                      }
                  }
                  setMessages(prev => [...prev, { role: 'model', text: "I've successfully extracted information from your resume and updated the builder! You can now review the data or ask me to make further changes." }]);
              } catch (error) {
                  setMessages(prev => [...prev, { role: 'model', text: "Failed to parse the document. Please ensure the file is readable.", isError: true }]);
              } finally {
                  setIsUploading(false);
              }
          };
      } catch (error) {
          setIsUploading(false);
      }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden animate-fade-in">
      <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
            <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                <Sparkles className="w-4 h-4" />
            </div>
            <div>
                <h3 className="font-bold text-sm">AI Architect</h3>
                <p className="text-[10px] opacity-80 font-medium tracking-wide">POWERED BY GEMINI</p>
            </div>
        </div>
        <span className="text-[10px] bg-white/20 px-2 py-1 rounded-full font-medium backdrop-blur-sm">Beta</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-slate-50/50 dark:bg-gray-900/50" ref={scrollRef}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex items-start gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border ${
                msg.role === 'user' 
                ? 'bg-white dark:bg-gray-700 border-gray-100 dark:border-gray-600' 
                : msg.isError 
                  ? 'bg-red-50 dark:bg-red-900/30 border-red-100 dark:border-red-800' 
                  : 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-100 dark:border-indigo-800'
            }`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-gray-600 dark:text-gray-300" /> : <Bot className={`w-4 h-4 ${msg.isError ? 'text-red-500' : 'text-indigo-600 dark:text-indigo-400'}`} />}
            </div>
            
            <div className={`max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : msg.isError 
                        ? 'bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-800 dark:text-red-200 rounded-tl-none' 
                        : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-tl-none'
                }`}>
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
                {msg.isError && (
                    <button onClick={() => handleSend(messages.slice().reverse().find(m => m.role === 'user')?.text)} className="mt-2 text-xs flex items-center gap-1 text-red-600 hover:underline bg-white px-2 py-1 rounded-full shadow-sm border border-gray-100">
                        <RefreshCw className="w-3 h-3" /> Retry
                    </button>
                )}
            </div>
          </div>
        ))}
        {(isLoading || isUploading) && (
           <div className="flex items-start gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center shadow-sm">
                 <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                 {isUploading ? (
                     <>
                        <Loader2 className="w-3 h-3 animate-spin text-indigo-600 dark:text-indigo-400" />
                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Reading document...</span>
                     </>
                 ) : (
                     <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce delay-150"></div>
                     </div>
                 )}
              </div>
           </div>
        )}
      </div>

      <div className="p-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
        <div className="flex gap-2 items-end bg-gray-50 dark:bg-gray-700/50 p-2 rounded-xl border border-gray-200 dark:border-gray-600 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400/20 transition-all">
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".pdf,.png,.jpg,.jpeg,.webp" className="hidden" />
          <Button 
            variant="ghost" 
            size="sm"
            className="h-8 w-8 p-0 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-400"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isUploading}
            title="Upload PDF/Image"
          >
             <Paperclip className="w-4 h-4" />
          </Button>
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                }
            }}
            placeholder="Type message..."
            disabled={isLoading || isUploading}
            className="flex-1 bg-transparent border-none focus:ring-0 p-1.5 text-sm max-h-32 resize-none placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-white"
            rows={1}
            style={{ minHeight: '32px' }}
          />
          <Button 
            size="sm"
            onClick={() => handleSend()} 
            disabled={isLoading || isUploading || !input.trim()} 
            className={`h-8 w-8 p-0 rounded-lg transition-all ${!input.trim() ? 'bg-gray-300 dark:bg-gray-600' : 'bg-blue-600 hover:bg-blue-700 shadow-sm'}`}
          >
            <Send className="w-3.5 h-3.5 text-white" />
          </Button>
        </div>
        <div className="text-[10px] text-center text-gray-400 dark:text-gray-500 mt-2">
            AI can make mistakes. Please review generated content.
        </div>
      </div>
    </div>
  );
};