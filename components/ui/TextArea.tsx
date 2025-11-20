import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { generateTextEnhancement } from '../../services/geminiService';

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  onEnhance?: (newValue: string) => void;
  context?: string; // Context for the AI (e.g., "Job Description", "Professional Summary")
}

export const TextArea: React.FC<TextAreaProps> = ({ 
  label, 
  className = '', 
  value, 
  onChange, 
  onEnhance, 
  context = "Resume Section",
  ...props 
}) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAiEnhance = async () => {
    if (!value) return;
    setIsGenerating(true);
    try {
      const enhancedText = await generateTextEnhancement(String(value), context);
      if (onEnhance) {
        onEnhance(enhancedText);
      }
    } catch (error) {
      console.error("Failed to enhance text", error);
      alert("Could not generate text. Check API Key or try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full relative group">
      <div className="flex justify-between items-center mb-1">
        {label && <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
        {onEnhance && (
          <button
            type="button"
            onClick={handleAiEnhance}
            disabled={isGenerating || !value}
            className="flex items-center text-xs text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 font-medium disabled:opacity-50 transition-colors"
          >
            <Sparkles className={`w-3 h-3 mr-1 ${isGenerating ? 'animate-spin' : ''}`} />
            {isGenerating ? 'Improving...' : 'AI Improve'}
          </button>
        )}
      </div>
      <textarea
        className={`flex min-h-[120px] w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 resize-y ${className}`}
        value={value}
        onChange={onChange}
        {...props}
      />
    </div>
  );
};