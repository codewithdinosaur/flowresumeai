import React from 'react';
import { ResumeData, mockResumeData } from '../../types';
import { ResumePreview } from '../preview/ResumePreview';
import { LayoutTemplate, ArrowRight, Sparkles } from 'lucide-react';

interface TemplateSelectorProps {
  onSelect: (layout: ResumeData['layout']) => void;
}

const LAYOUTS: { id: ResumeData['layout']; name: string; description: string }[] = [
  { id: 'modern', name: 'Modern', description: 'Clean and balanced design for tech and creative roles.' },
  { id: 'professional', name: 'Professional', description: 'Traditional, authoritative layout for corporate jobs.' },
  { id: 'simple', name: 'Simple', description: 'Minimalist and easy to read. Great for all industries.' },
  { id: 'elegant', name: 'Elegant', description: 'Sophisticated typography and spacing for a refined look.' },
  { id: 'creative', name: 'Creative', description: 'Bold sidebar layout to stand out from the crowd.' },
  { id: 'cool', name: 'Cool', description: 'Modern split design with a unique header style.' },
];

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({ onSelect }) => {
  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 flex flex-col animate-fade-in overflow-hidden transition-colors duration-300">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 py-4 px-4 md:py-6 md:px-8 sticky top-0 z-20 shadow-sm shrink-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <LayoutTemplate className="w-8 h-8" />
            </div>
            <div>
              <h1 className="font-bold text-2xl tracking-tight text-gray-900 dark:text-white leading-none">FlowResume<span className="text-blue-600/60 dark:text-blue-400/60 font-light">AI</span></h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium tracking-wider mt-1 uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-yellow-500" /> Select a template
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 md:mb-14 animate-slide-up">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">Choose your design</h2>
            <p className="text-base md:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
              Select a template to begin. You can easily switch layouts, customize colors, and adjust fonts later in the editor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
            {LAYOUTS.map((layout, index) => (
              <div 
                key={layout.id}
                className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-200 dark:border-gray-700 flex flex-col animate-slide-up"
                style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
              >
                {/* Preview Window */}
                <div 
                  className="relative bg-slate-100 dark:bg-slate-900/50 h-[420px] overflow-hidden cursor-pointer" 
                  onClick={() => onSelect(layout.id)}
                >
                  <div className="absolute inset-0 flex items-start justify-center pt-8 transform group-hover:scale-[1.03] group-hover:translate-y-1 transition-all duration-500 ease-out">
                     {/* Scaled Preview */}
                     <div className="pointer-events-none origin-top select-none shadow-xl ring-1 ring-black/5 dark:ring-white/10"> 
                        {/* Note: Preview always uses standard resume colors (white paper) */}
                        <ResumePreview 
                            data={{
                                ...mockResumeData, 
                                layout: layout.id,
                                design: { ...mockResumeData.design, pageMargin: 24 } 
                            }} 
                            scale={0.42} 
                        />
                     </div>
                  </div>
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-blue-900/10 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-10">
                      <button className="bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 px-8 py-3 rounded-full font-bold shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-2 scale-90 group-hover:scale-100">
                          Use Template <ArrowRight className="w-4 h-4" />
                      </button>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center bg-white dark:bg-gray-800 z-20 relative group-hover:bg-blue-50/30 dark:group-hover:bg-blue-900/20 transition-colors">
                    <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg">{layout.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 leading-snug">{layout.description}</p>
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};