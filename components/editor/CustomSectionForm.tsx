import React, { useState } from 'react';
import { CustomSection, CustomItem, Skill } from '../../types';
import { Input } from '../ui/Input';
import { TextArea } from '../ui/TextArea';
import { Button } from '../ui/Button';
import { Trash2, Plus, GripVertical, Link as LinkIcon, Pencil, ChevronDown, ChevronUp, Sparkles, X, CheckSquare } from 'lucide-react';
import { generateSkillSuggestions } from '../../services/geminiService';

interface CustomSectionFormProps {
  section: CustomSection;
  onChange: (updatedSection: CustomSection) => void;
}

export const CustomSectionForm: React.FC<CustomSectionFormProps> = ({ section, onChange }) => {
  // --- NORMAL ITEMS LOGIC ---
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const handleUpdateItem = (itemId: string, field: keyof CustomItem, value: string) => {
    const updatedItems = section.items.map(item => 
      item.id === itemId ? { ...item, [field]: value } : item
    );
    onChange({ ...section, items: updatedItems });
  };

  const handleAddItem = () => {
    const newItem: CustomItem = {
      id: Date.now().toString(),
      title: '',
      subtitle: '',
      url: '',
      startDate: '',
      endDate: '',
      description: ''
    };
    onChange({ ...section, items: [newItem, ...section.items] });
    setExpandedItem(newItem.id);
  };

  const handleRemoveItem = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedItems = section.items.filter(item => item.id !== itemId);
    onChange({ ...section, items: updatedItems });
  };

  const toggleExpand = (itemId: string) => {
      setExpandedItem(expandedItem === itemId ? null : itemId);
  };

  // --- SKILL TYPE LOGIC ---
  const [newSkillName, setNewSkillName] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);

  const handleAddSkill = (name: string) => {
    if (!name.trim()) return;
    const newSkills = [...(section.skills || [])];
    newSkills.push({
        id: Date.now().toString() + Math.random(),
        name: name.trim(),
        level: 'Intermediate'
    });
    onChange({ ...section, skills: newSkills });
    setNewSkillName('');
  };

  const handleRemoveSkill = (id: string) => {
      const newSkills = (section.skills || []).filter(s => s.id !== id);
      onChange({ ...section, skills: newSkills });
  };

  const handleAiSuggest = async () => {
     setIsSuggesting(true);
     // Generic suggestions based on section name
     const suggestions = await generateSkillSuggestions(section.name); 
     const currentSkills = section.skills || [];
     
     const uniqueSuggestions = suggestions.filter(
         s => !currentSkills.some(existing => existing.name.toLowerCase() === s.toLowerCase())
     );
 
     const addedSkills = uniqueSuggestions.map(name => ({
         id: Date.now().toString() + Math.random(),
         name,
         level: 'Intermediate' as const
     }));
 
     onChange({ ...section, skills: [...currentSkills, ...addedSkills] });
     setIsSuggesting(false);
  };


  // --- RENDER ---

  if (section.type === 'skill') {
      return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-800">{section.name}</h3>
                <Button 
                    size="sm" 
                    variant="secondary" 
                    onClick={handleAiSuggest} 
                    isLoading={isSuggesting}
                    icon={<Sparkles className="w-3 h-3" />}
                >
                    AI Suggest
                </Button>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex gap-2 mb-4">
                    <Input 
                        value={newSkillName}
                        onChange={(e) => setNewSkillName(e.target.value)}
                        placeholder={`Add to ${section.name} (e.g. English, Photography)`}
                        className="flex-1"
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill(newSkillName))}
                    />
                    <Button onClick={() => handleAddSkill(newSkillName)} disabled={!newSkillName.trim()}>
                        <Plus className="w-4 h-4" />
                    </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                    {(section.skills || []).map(skill => (
                        <div key={skill.id} className="flex items-center bg-white text-gray-800 px-3 py-2 rounded-md shadow-sm border border-gray-200">
                            <span>{skill.name}</span>
                            <button 
                                onClick={() => handleRemoveSkill(skill.id)} 
                                className="ml-2 text-gray-400 hover:text-red-500 focus:outline-none"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                    {(section.skills || []).length === 0 && (
                        <p className="text-sm text-gray-500 italic w-full text-center py-4">No items added yet.</p>
                    )}
                </div>
            </div>
        </div>
      );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">{section.name}</h3>
        <Button size="sm" onClick={handleAddItem} icon={<Plus className="w-4 h-4" />}>
          Add Entry
        </Button>
      </div>

      {section.items.length === 0 && (
        <div className="text-center py-12 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl text-gray-500">
          <p>No entries yet.</p>
          <Button size="sm" variant="ghost" onClick={handleAddItem} className="mt-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
             + Add one now
          </Button>
        </div>
      )}

      <div className="space-y-4">
        {section.items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:border-blue-200">
                {/* Header / Collapsed View */}
                <div 
                    className="flex items-center justify-between p-4 cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                    onClick={() => toggleExpand(item.id)}
                >
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="text-gray-400">
                             <GripVertical className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                             <span className="font-semibold text-gray-900 truncate">
                                {item.title || <span className="text-gray-400 italic">New Entry</span>}
                             </span>
                             {item.subtitle && <span className="text-xs text-gray-500 truncate">{item.subtitle}</span>}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                         <button 
                            onClick={(e) => handleRemoveItem(item.id, e)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="text-gray-400">
                            {expandedItem === item.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                    </div>
                </div>

                {/* Expanded Form */}
                {expandedItem === item.id && (
                    <div className="p-5 border-t border-gray-200 bg-white animate-fadeIn">
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <Input
                                    label="Title"
                                    value={item.title}
                                    onChange={(e) => handleUpdateItem(item.id, 'title', e.target.value)}
                                    placeholder="e.g. Project Name"
                                />
                                <Input
                                    label="Subtitle"
                                    value={item.subtitle || ''}
                                    onChange={(e) => handleUpdateItem(item.id, 'subtitle', e.target.value)}
                                    placeholder="e.g. Role"
                                />
                            </div>

                            <div className="relative">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Link</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                        <LinkIcon className="w-4 h-4" />
                                    </span>
                                    <input
                                        type="url"
                                        className="flex h-10 w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="https://..."
                                        value={item.url || ''}
                                        onChange={(e) => handleUpdateItem(item.id, 'url', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-5">
                                <Input
                                    label="Start Date"
                                    type="month"
                                    value={item.startDate || ''}
                                    onChange={(e) => handleUpdateItem(item.id, 'startDate', e.target.value)}
                                />
                                <Input
                                    label="End Date"
                                    type="month"
                                    value={item.endDate || ''}
                                    onChange={(e) => handleUpdateItem(item.id, 'endDate', e.target.value)}
                                />
                            </div>

                            <TextArea
                                label="Description"
                                value={item.description || ''}
                                onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                                onEnhance={(newVal) => handleUpdateItem(item.id, 'description', newVal)}
                                context={`Description for ${item.title}`}
                                placeholder="Describe your achievements..."
                                className="min-h-[120px]"
                            />
                            
                            <div className="flex justify-end pt-2">
                                <Button size="sm" onClick={() => toggleExpand(item.id)} icon={<CheckSquare className="w-4 h-4" />}>
                                    Done
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        ))}
      </div>
    </div>
  );
};