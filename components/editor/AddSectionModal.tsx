import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { 
    Briefcase, GraduationCap, Wrench, Languages, Award, Heart, 
    BookOpen, Globe, Users, FileText, Star, Layout, User, 
    FileCheck, Mic, PenTool, Eye, FolderOpen, CheckSquare
} from 'lucide-react';

interface AddSectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddSection: (name: string, type: 'normal' | 'skill', icon?: string, presetType?: string) => void;
    existingSections: string[];
}

const PRESETS = [
    { id: 'experience', name: 'Professional Experience', icon: Briefcase, type: 'preset' },
    { id: 'education', name: 'Education', icon: GraduationCap, type: 'preset' },
    { id: 'skills', name: 'Skills', icon: Wrench, type: 'preset' },
    { id: 'languages', name: 'Languages', icon: Languages, type: 'custom', variant: 'skill' },
    { id: 'certificates', name: 'Certificates', icon: Award, type: 'custom', variant: 'normal' },
    { id: 'interests', name: 'Interests', icon: Heart, type: 'custom', variant: 'skill' },
    { id: 'projects', name: 'Projects', icon: FolderOpen, type: 'custom', variant: 'normal' },
    { id: 'courses', name: 'Courses', icon: BookOpen, type: 'custom', variant: 'normal' },
    { id: 'awards', name: 'Awards', icon: Star, type: 'custom', variant: 'normal' },
    { id: 'organisations', name: 'Organisations', icon: Users, type: 'custom', variant: 'normal' },
    { id: 'publications', name: 'Publications', icon: FileText, type: 'custom', variant: 'normal' },
    { id: 'references', name: 'References', icon: User, type: 'custom', variant: 'normal' },
    { id: 'soft-skills', name: 'Soft Skills', icon: Mic, type: 'custom', variant: 'skill' },
    { id: 'declaration', name: 'Declaration', icon: PenTool, type: 'custom', variant: 'normal' },
    { id: 'custom', name: 'Custom', icon: Layout, type: 'custom-builder' },
];

const ICONS_LIST = [
    { name: 'Layout', icon: Layout },
    { name: 'Star', icon: Star },
    { name: 'Heart', icon: Heart },
    { name: 'Award', icon: Award },
    { name: 'BookOpen', icon: BookOpen },
    { name: 'Briefcase', icon: Briefcase },
    { name: 'Globe', icon: Globe },
    { name: 'Wrench', icon: Wrench },
    { name: 'Users', icon: Users },
    { name: 'FileText', icon: FileText },
    { name: 'CheckSquare', icon: CheckSquare },
    { name: 'Eye', icon: Eye },
];

export const AddSectionModal: React.FC<AddSectionModalProps> = ({ isOpen, onClose, onAddSection, existingSections }) => {
    const [step, setStep] = useState<'grid' | 'custom'>('grid');
    const [customConfig, setCustomConfig] = useState({
        name: '',
        type: 'normal' as 'normal' | 'skill',
        icon: 'Layout'
    });

    const handlePresetClick = (preset: any) => {
        if (preset.type === 'custom-builder') {
            setStep('custom');
            setCustomConfig({ name: 'Custom Section', type: 'normal', icon: 'Layout' });
        } else if (preset.type === 'preset') {
            onAddSection(preset.name, 'normal', undefined, preset.id);
            onClose();
        } else {
            // Preset custom section
            onAddSection(preset.name, preset.variant, preset.icon.displayName || preset.name);
            onClose();
        }
    };

    const handleAddCustom = () => {
        if (!customConfig.name.trim()) return;
        onAddSection(customConfig.name, customConfig.type, customConfig.icon);
        onClose();
        setStep('grid'); // Reset for next time
    };

    const handleClose = () => {
        setStep('grid');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={step === 'grid' ? "Add Content" : "New Custom Section"} maxWidth="max-w-4xl">
            {step === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {PRESETS.map((preset) => {
                        const Icon = preset.icon;
                        return (
                            <button
                                key={preset.id}
                                onClick={() => handlePresetClick(preset)}
                                className="flex flex-col items-start p-4 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50/50 transition-all group text-left"
                            >
                                <div className="mb-3 p-2 bg-gray-100 rounded-lg group-hover:bg-blue-100 transition-colors">
                                    <Icon className="w-6 h-6 text-gray-600 group-hover:text-blue-600" />
                                </div>
                                <span className="font-semibold text-gray-900 group-hover:text-blue-700">{preset.name}</span>
                                <p className="text-xs text-gray-500 mt-1">
                                    {preset.type === 'custom-builder' 
                                        ? "Create your own section" 
                                        : "Add this section to your resume"}
                                </p>
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="space-y-6">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                             <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
                             <div className="grid grid-cols-6 gap-2 p-2 border rounded-lg max-h-40 overflow-y-auto">
                                 {ICONS_LIST.map(item => {
                                     const Icon = item.icon;
                                     return (
                                         <button
                                             key={item.name}
                                             onClick={() => setCustomConfig({...customConfig, icon: item.name})}
                                             className={`p-2 rounded flex items-center justify-center hover:bg-gray-100 ${customConfig.icon === item.name ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-500' : 'text-gray-500'}`}
                                         >
                                             <Icon className="w-5 h-5" />
                                         </button>
                                     );
                                 })}
                             </div>
                         </div>
                         <div className="space-y-4">
                            <Input 
                                label="Heading" 
                                value={customConfig.name} 
                                onChange={(e) => setCustomConfig({...customConfig, name: e.target.value})}
                                placeholder="e.g. Achievements"
                            />
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                                <div className="flex rounded-lg border border-gray-200 p-1 bg-gray-50">
                                    <button
                                        onClick={() => setCustomConfig({...customConfig, type: 'normal'})}
                                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${customConfig.type === 'normal' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        Normal
                                    </button>
                                    <button
                                        onClick={() => setCustomConfig({...customConfig, type: 'skill'})}
                                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${customConfig.type === 'skill' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                                    >
                                        Skill
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    {customConfig.type === 'normal' 
                                        ? "Best for lists of items with titles, dates, and descriptions (e.g., Projects, Awards)." 
                                        : "Best for comma-separated tags or lists of single items (e.g., Languages, Interests)."}
                                </p>
                            </div>
                         </div>
                     </div>
                     
                     <div className="pt-4 flex justify-end gap-3 border-t">
                         <Button variant="ghost" onClick={() => setStep('grid')}>Back</Button>
                         <Button onClick={handleAddCustom} disabled={!customConfig.name.trim()}>Create Section</Button>
                     </div>
                </div>
            )}
        </Modal>
    );
};