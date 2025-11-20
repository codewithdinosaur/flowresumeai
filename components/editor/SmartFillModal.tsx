import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { suggestMissingSections, generateSectionContent } from '../../services/geminiService';
import { Sparkles, ArrowRight, CheckCircle, RefreshCw } from 'lucide-react';
import { CustomSection } from '../../types';

interface SmartFillModalProps {
    isOpen: boolean;
    onClose: () => void;
    jobTitle: string;
    currentSections: string[];
    onAddGeneratedSection: (section: CustomSection) => void;
}

export const SmartFillModal: React.FC<SmartFillModalProps> = ({ 
    isOpen, 
    onClose, 
    jobTitle, 
    currentSections, 
    onAddGeneratedSection 
}) => {
    const [step, setStep] = useState<'input' | 'loading' | 'preview'>('input');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [customTopic, setCustomTopic] = useState('');
    const [generatedData, setGeneratedData] = useState<any>(null);
    const [selectedTitle, setSelectedTitle] = useState('');

    useEffect(() => {
        if (isOpen) {
            setStep('input');
            setSuggestions([]);
            setCustomTopic('');
            loadSuggestions();
        }
    }, [isOpen]);

    const loadSuggestions = async () => {
        if (!jobTitle) return;
        const result = await suggestMissingSections(jobTitle, currentSections);
        setSuggestions(result);
    };

    const handleGenerate = async (topic: string) => {
        setSelectedTitle(topic);
        setStep('loading');
        try {
            const data = await generateSectionContent(topic, jobTitle);
            setGeneratedData(data);
            setStep('preview');
        } catch (error) {
            console.error("Failed to generate", error);
            setStep('input');
            // Optional: Show error toast
        }
    };

    const handleConfirm = () => {
        if (!generatedData) return;
        
        const newSection: CustomSection = {
            id: `smart-${Date.now()}`,
            name: selectedTitle,
            type: generatedData.type || 'normal',
            items: (generatedData.items || []).map((item: any) => ({
                ...item,
                id: Date.now().toString() + Math.random()
            })),
            skills: (generatedData.skills || []).map((skill: any) => ({
                ...skill,
                id: Date.now().toString() + Math.random()
            }))
        };
        
        onAddGeneratedSection(newSection);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Smart Fill: Use Free Space" maxWidth="max-w-2xl">
            {step === 'input' && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-100">
                        <div className="flex items-start gap-3">
                            <Sparkles className="w-5 h-5 text-purple-600 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-gray-900">Optimize your layout</h3>
                                <p className="text-sm text-gray-600">
                                    Have empty space at the bottom of your resume? Add a meaningful section to showcase your personality or extra skills.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Suggested for you:</label>
                        {suggestions.length === 0 ? (
                             <div className="flex gap-2">
                                {[1,2,3].map(i => <div key={i} className="h-10 bg-gray-100 rounded animate-pulse w-32"></div>)}
                             </div>
                        ) : (
                            <div className="flex flex-wrap gap-3">
                                {suggestions.map(s => (
                                    <button
                                        key={s}
                                        onClick={() => handleGenerate(s)}
                                        className="px-4 py-2 rounded-full bg-white border border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 transition-colors text-sm font-medium flex items-center gap-2"
                                    >
                                        <Sparkles className="w-3 h-3" />
                                        {s}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-gray-200" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white px-2 text-gray-500">Or type your own</span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Input 
                            value={customTopic} 
                            onChange={(e) => setCustomTopic(e.target.value)}
                            placeholder="e.g. Books I've Read, Hackathons, Leadership"
                            className="flex-1"
                        />
                        <Button onClick={() => handleGenerate(customTopic)} disabled={!customTopic.trim()}>
                            Generate <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                </div>
            )}

            {step === 'loading' && (
                <div className="flex flex-col items-center justify-center py-12 animate-fadeIn">
                    <div className="relative">
                        <div className="w-16 h-16 rounded-full border-4 border-purple-100 animate-pulse"></div>
                        <div className="absolute top-0 left-0 w-16 h-16 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
                        <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-purple-500 w-6 h-6" />
                    </div>
                    <h3 className="mt-6 text-lg font-semibold text-gray-900">Generating Content...</h3>
                    <p className="text-gray-500">Crafting a professional "{selectedTitle}" section for you.</p>
                </div>
            )}

            {step === 'preview' && generatedData && (
                <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-900">Preview: {selectedTitle}</h3>
                        <Button variant="ghost" size="sm" onClick={() => handleGenerate(selectedTitle)} icon={<RefreshCw className="w-3 h-3" />}>
                            Regenerate
                        </Button>
                    </div>

                    <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 max-h-[300px] overflow-y-auto">
                        {generatedData.type === 'skill' ? (
                            <div className="flex flex-wrap gap-2">
                                {(generatedData.skills || []).map((s: any, i: number) => (
                                    <span key={i} className="px-3 py-1 bg-white border border-gray-300 rounded text-sm text-gray-700">
                                        {s.name}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {(generatedData.items || []).map((item: any, i: number) => (
                                    <div key={i} className="pb-3 border-b border-gray-200 last:border-0 last:pb-0">
                                        <div className="font-bold text-gray-800">{item.title}</div>
                                        <div className="text-sm text-gray-600 mb-1">{item.subtitle}</div>
                                        <p className="text-sm text-gray-500">{item.description}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="ghost" onClick={() => setStep('input')}>Back</Button>
                        <Button onClick={handleConfirm} icon={<CheckCircle className="w-4 h-4" />}>
                            Add to Resume
                        </Button>
                    </div>
                </div>
            )}
        </Modal>
    );
};
