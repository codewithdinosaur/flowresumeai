import React from 'react';
import { Education } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Trash2, Plus, Link as LinkIcon } from 'lucide-react';

interface EducationFormProps {
  education: Education[];
  onChange: (newEducation: Education[]) => void;
}

export const EducationForm: React.FC<EducationFormProps> = ({ education, onChange }) => {
  
  const handleUpdate = (id: string, field: keyof Education, value: string) => {
    const updated = education.map(edu => 
      edu.id === id ? { ...edu, [field]: value } : edu
    );
    onChange(updated);
  };

  const handleAdd = () => {
    const newEdu: Education = {
      id: Date.now().toString(),
      school: '',
      degree: '',
      startDate: '',
      endDate: '',
      description: '',
      url: ''
    };
    onChange([newEdu, ...education]);
  };

  const handleRemove = (id: string) => {
    onChange(education.filter(edu => edu.id !== id));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Education</h3>
        <Button size="sm" onClick={handleAdd} icon={<Plus className="w-4 h-4" />}>
          Add School
        </Button>
      </div>

      {education.map((edu) => (
        <div key={edu.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm relative">
          <button 
            onClick={() => handleRemove(edu.id)}
            className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-1 gap-4 mb-4">
            <Input
              label="School / University"
              value={edu.school}
              onChange={(e) => handleUpdate(edu.id, 'school', e.target.value)}
            />
            <Input
              label="Degree / Major"
              value={edu.degree}
              onChange={(e) => handleUpdate(edu.id, 'degree', e.target.value)}
            />
             <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <LinkIcon className="w-4 h-4" />
                </span>
                <input
                    type="url"
                    className="flex h-10 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
                    placeholder="Website Link (Optional)"
                    value={edu.url || ''}
                    onChange={(e) => handleUpdate(edu.id, 'url', e.target.value)}
                />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="month"
              value={edu.startDate}
              onChange={(e) => handleUpdate(edu.id, 'startDate', e.target.value)}
            />
            <Input
              label="End Date"
              type="month"
              value={edu.endDate}
              onChange={(e) => handleUpdate(edu.id, 'endDate', e.target.value)}
            />
          </div>
        </div>
      ))}
    </div>
  );
};