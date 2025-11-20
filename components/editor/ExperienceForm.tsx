import React from 'react';
import { Experience } from '../../types';
import { Input } from '../ui/Input';
import { TextArea } from '../ui/TextArea';
import { Button } from '../ui/Button';
import { Trash2, Plus, GripVertical, Link as LinkIcon } from 'lucide-react';

interface ExperienceFormProps {
  experiences: Experience[];
  onChange: (newExperiences: Experience[]) => void;
}

export const ExperienceForm: React.FC<ExperienceFormProps> = ({ experiences, onChange }) => {
  
  const handleUpdate = (id: string, field: keyof Experience, value: string | boolean) => {
    const updated = experiences.map(exp => 
      exp.id === id ? { ...exp, [field]: value } : exp
    );
    onChange(updated);
  };

  const handleAdd = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      url: ''
    };
    onChange([newExp, ...experiences]);
  };

  const handleRemove = (id: string) => {
    onChange(experiences.filter(exp => exp.id !== id));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Work Experience</h3>
        <Button size="sm" onClick={handleAdd} icon={<Plus className="w-4 h-4" />}>
          Add Position
        </Button>
      </div>

      {experiences.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400">
          No experience listed yet. Add your first role!
        </div>
      )}

      {experiences.map((exp) => (
        <div key={exp.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm group transition-all hover:border-blue-300 dark:hover:border-blue-700">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center">
              <div className="cursor-grab mr-2 text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400">
                 <GripVertical className="w-4 h-4" />
              </div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100">{exp.title || 'New Position'}</h4>
            </div>
            <button 
              onClick={() => handleRemove(exp.id)}
              className="text-gray-400 hover:text-red-500 transition-colors"
              title="Remove position"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <Input
              label="Job Title"
              value={exp.title}
              onChange={(e) => handleUpdate(exp.id, 'title', e.target.value)}
              placeholder="e.g. Product Manager"
            />
            <Input
              label="Company"
              value={exp.company}
              onChange={(e) => handleUpdate(exp.id, 'company', e.target.value)}
              placeholder="e.g. Google"
            />
          </div>

          <div className="mb-4">
             <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <LinkIcon className="w-4 h-4" />
                </span>
                <input
                    type="url"
                    className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
                    placeholder="Company Website or Project Link (Optional)"
                    value={exp.url || ''}
                    onChange={(e) => handleUpdate(exp.id, 'url', e.target.value)}
                />
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <Input
              label="Start Date"
              type="month"
              value={exp.startDate}
              onChange={(e) => handleUpdate(exp.id, 'startDate', e.target.value)}
            />
            <div className="flex flex-col">
              <Input
                label="End Date"
                type="month"
                value={exp.endDate}
                onChange={(e) => handleUpdate(exp.id, 'endDate', e.target.value)}
                disabled={exp.current}
              />
              <div className="mt-2 flex items-center">
                <input
                  type="checkbox"
                  id={`current-${exp.id}`}
                  checked={exp.current}
                  onChange={(e) => handleUpdate(exp.id, 'current', e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                />
                <label htmlFor={`current-${exp.id}`} className="text-sm text-gray-600 dark:text-gray-400">I currently work here</label>
              </div>
            </div>
          </div>

          <TextArea
            label="Description"
            value={exp.description}
            onChange={(e) => handleUpdate(exp.id, 'description', e.target.value)}
            onEnhance={(newVal) => handleUpdate(exp.id, 'description', newVal)}
            context={`Job Description for ${exp.title} at ${exp.company}`}
            placeholder="Describe your key responsibilities and achievements..."
            className="min-h-[100px]"
          />
        </div>
      ))}
    </div>
  );
};