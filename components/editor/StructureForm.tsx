
import React, { useState, useRef } from 'react';
import { SectionConfig } from '../../types';
import { Button } from '../ui/Button';
import { Eye, EyeOff, Trash2, GripVertical, Plus, Sparkles, Columns, PanelLeft } from 'lucide-react';

interface StructureFormProps {
  sections: SectionConfig[];
  onReorder: (newOrder: SectionConfig[]) => void;
  onOpenAddModal: () => void;
  onRemoveSection: (id: string) => void;
  onSmartFill?: () => void;
}

export const StructureForm: React.FC<StructureFormProps> = ({ 
  sections, 
  onReorder, 
  onOpenAddModal,
  onRemoveSection,
  onSmartFill
}) => {
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const dragOverItemIndex = useRef<number | null>(null);

  const handleToggleVisibility = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newSections = sections.map(s => 
      s.id === id ? { ...s, isEnabled: !s.isEnabled } : s
    );
    onReorder(newSections);
  };

  const handleTogglePosition = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      const newSections = sections.map(s => {
          if (s.id === id) {
              const currentPos = s.position || (s.type === 'skills' ? 'sidebar' : 'main');
              return { ...s, position: currentPos === 'main' ? 'sidebar' : 'main' as 'main' | 'sidebar' };
          }
          return s;
      });
      onReorder(newSections);
  }

  const handleRemove = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      onRemoveSection(id);
  }

  const onDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggingIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    const ghost = e.currentTarget.cloneNode(true) as HTMLElement;
    ghost.style.opacity = '0.5';
    ghost.style.position = 'absolute';
    ghost.style.top = '-1000px';
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, 0, 0);
    setTimeout(() => document.body.removeChild(ghost), 0);
  };

  const onDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragOverItemIndex.current = index;
  };

  const onDragEnd = () => {
    const dragIndex = draggingIndex;
    const dropIndex = dragOverItemIndex.current;

    if (dragIndex !== null && dropIndex !== null && dragIndex !== dropIndex) {
        const newSections = [...sections];
        const draggedItem = newSections[dragIndex];
        newSections.splice(dragIndex, 1);
        newSections.splice(dropIndex, 0, draggedItem);
        onReorder(newSections);
    }

    setDraggingIndex(null);
    dragOverItemIndex.current = null;
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Resume Sections</h3>
        <p className="text-sm text-gray-600 mb-6">
          Drag to reorder. Use the column icon to move sections between main area and sidebar.
        </p>
        
        <div className="space-y-3 mb-8">
          {sections.map((section, index) => {
             const isSidebar = section.position === 'sidebar' || (!section.position && section.type === 'skills');

             return (
                <div 
                key={section.id} 
                draggable
                onDragStart={(e) => onDragStart(e, index)}
                onDragEnter={(e) => onDragEnter(e, index)}
                onDragEnd={onDragEnd}
                onDragOver={onDragOver}
                className={`flex items-center p-3 rounded-lg border cursor-grab active:cursor-grabbing transition-all group flex-wrap sm:flex-nowrap gap-y-2
                    ${draggingIndex === index ? 'opacity-50 bg-blue-50 border-blue-300 scale-95' : ''}
                    ${section.isEnabled ? 'bg-white border-gray-200 shadow-sm' : 'bg-gray-50 border-gray-200 opacity-70'}
                `}
                >
                <div className="text-gray-400 mr-3 shrink-0">
                    <GripVertical className="w-5 h-5" />
                </div>
                
                <div className="flex-1 flex items-center gap-3 min-w-0 mr-2">
                    <span className="font-medium text-gray-800 truncate" title={section.name}>
                        {section.name}
                    </span>
                    {section.isEnabled && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider shrink-0 ${isSidebar ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                            {isSidebar ? 'Sidebar' : 'Main'}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-1 shrink-0 ml-auto sm:ml-0">
                    <button 
                        onClick={(e) => handleTogglePosition(e, section.id)}
                        className={`p-1.5 rounded transition-colors ${isSidebar ? 'text-purple-600 hover:bg-purple-50' : 'text-blue-600 hover:bg-blue-50'}`}
                        title={isSidebar ? "Move to Main Column" : "Move to Sidebar"}
                    >
                        {isSidebar ? <PanelLeft className="w-4 h-4" /> : <Columns className="w-4 h-4" />}
                    </button>

                    <div className="w-px h-4 bg-gray-200 mx-1"></div>

                    <button 
                    onClick={(e) => handleToggleVisibility(e, section.id)}
                    className={`p-1.5 rounded transition-colors ${section.isEnabled ? 'text-gray-600 hover:bg-gray-100' : 'text-gray-400 hover:bg-gray-100'}`}
                    title={section.isEnabled ? "Hide section" : "Show section"}
                    >
                    {section.isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>

                    {section.type === 'custom' && (
                        <button
                            onClick={(e) => handleRemove(e, section.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded ml-1 transition-colors"
                            title="Delete section"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
                </div>
             );
          })}
        </div>

        <div className="flex flex-col gap-3">
          <Button 
              onClick={onOpenAddModal} 
              className="w-full h-12 text-base shadow-sm"
              icon={<Plus className="w-5 h-5" />}
          >
              Add Standard Section
          </Button>

          {onSmartFill && (
             <button 
                onClick={onSmartFill}
                className="w-full h-12 rounded-lg flex items-center justify-center gap-2 font-medium transition-all bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-[1.01]"
             >
                <Sparkles className="w-5 h-5" />
                Fill Empty Space (AI)
             </button>
          )}
        </div>

      </div>
    </div>
  );
};