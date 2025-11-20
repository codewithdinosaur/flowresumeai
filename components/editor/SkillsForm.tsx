import React, { useState } from 'react';
import { Skill } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { X, Plus, Sparkles } from 'lucide-react';
import { generateSkillSuggestions } from '../../services/geminiService';

interface SkillsFormProps {
  skills: Skill[];
  onChange: (newSkills: Skill[]) => void;
  jobTitle: string;
}

export const SkillsForm: React.FC<SkillsFormProps> = ({ skills, onChange, jobTitle }) => {
  const [newSkill, setNewSkill] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleAdd = (name: string) => {
    if (!name.trim()) return;
    const skill: Skill = {
      id: Date.now().toString() + Math.random().toString(),
      name: name.trim(),
      level: 'Intermediate'
    };
    onChange([...skills, skill]);
    setNewSkill('');
  };

  const handleRemove = (id: string) => {
    onChange(skills.filter(s => s.id !== id));
  };

  const handleAiSuggest = async () => {
    if (!jobTitle) return;
    setIsSuggesting(true);
    const suggestions = await generateSkillSuggestions(jobTitle);
    
    // Filter out duplicates
    const uniqueSuggestions = suggestions.filter(
        s => !skills.some(existing => existing.name.toLowerCase() === s.toLowerCase())
    );

    const newSkills = uniqueSuggestions.map(name => ({
        id: Date.now().toString() + Math.random().toString(),
        name,
        level: 'Intermediate' as const
    }));

    onChange([...skills, ...newSkills]);
    setIsSuggesting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Skills</h3>
        <Button 
            size="sm" 
            variant="secondary" 
            onClick={handleAiSuggest} 
            isLoading={isSuggesting}
            disabled={!jobTitle}
            icon={<Sparkles className="w-3 h-3" />}
        >
          AI Suggest
        </Button>
      </div>

      <div className="flex gap-2">
        <Input 
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          placeholder="Add a skill (e.g. Project Management)"
          className="flex-1"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleAdd(newSkill);
            }
          }}
        />
        <Button onClick={() => handleAdd(newSkill)} disabled={!newSkill.trim()}>
            <Plus className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {skills.map(skill => (
          <div key={skill.id} className="flex items-center bg-gray-100 text-gray-800 px-3 py-1.5 rounded-full text-sm border border-gray-200">
            <span>{skill.name}</span>
            <button 
              onClick={() => handleRemove(skill.id)} 
              className="ml-2 text-gray-400 hover:text-red-500 focus:outline-none"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        {skills.length === 0 && (
            <p className="text-sm text-gray-500 italic">No skills added yet.</p>
        )}
      </div>
    </div>
  );
};