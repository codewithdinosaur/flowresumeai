import React, { useRef } from 'react';
import { PersonalInfo, SocialLink } from '../../types';
import { Input } from '../ui/Input';
import { TextArea } from '../ui/TextArea';
import { Camera, X, Upload, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface PersonalFormProps {
  data: PersonalInfo;
  onChange: (field: keyof PersonalInfo, value: any) => void;
}

export const PersonalForm: React.FC<PersonalFormProps> = ({ data, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange('photo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    onChange('photo', '');
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleAddLink = () => {
    const newLink: SocialLink = {
        id: Date.now().toString(),
        platform: '',
        url: ''
    };
    onChange('socialLinks', [...data.socialLinks, newLink]);
  };

  const handleUpdateLink = (id: string, field: keyof SocialLink, value: string) => {
      const updated = data.socialLinks.map(link => 
          link.id === id ? { ...link, [field]: value } : link
      );
      onChange('socialLinks', updated);
  };

  const handleRemoveLink = (id: string) => {
      const updated = data.socialLinks.filter(link => link.id !== id);
      onChange('socialLinks', updated);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Personal Details</h3>
      
      <div className="flex items-center gap-6 bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="relative group">
            <div className={`w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200 dark:border-gray-600 flex items-center justify-center bg-gray-50 dark:bg-gray-700 ${!data.photo ? 'text-gray-400 dark:text-gray-500' : ''}`}>
                {data.photo ? (
                    <img src={data.photo} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                    <Camera className="w-8 h-8" />
                )}
            </div>
            {data.photo && (
                 <button 
                    onClick={handleRemovePhoto}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                    title="Remove photo"
                 >
                    <X className="w-3 h-3" />
                 </button>
            )}
        </div>
        <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Profile Photo</label>
            <div className="flex gap-3">
                <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => fileInputRef.current?.click()}
                    icon={<Upload className="w-4 h-4" />}
                >
                    Upload Photo
                </Button>
                <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*" 
                    onChange={handlePhotoUpload} 
                    className="hidden"
                />
                <div className="text-xs text-gray-500 dark:text-gray-400 self-center">
                    Optional. JPG or PNG recommended.
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          value={data.fullName}
          onChange={(e) => onChange('fullName', e.target.value)}
          placeholder="John Doe"
        />
        <Input
          label="Job Title"
          value={data.jobTitle}
          onChange={(e) => onChange('jobTitle', e.target.value)}
          placeholder="Software Engineer"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Email"
          type="email"
          value={data.email}
          onChange={(e) => onChange('email', e.target.value)}
          placeholder="john@example.com"
        />
        <Input
          label="Phone"
          value={data.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          placeholder="+1 (555) 000-0000"
        />
      </div>

      <div className="w-full">
        <Input
          label="Location"
          value={data.location}
          onChange={(e) => onChange('location', e.target.value)}
          placeholder="City, Country"
        />
      </div>
      
      {/* Social Links Section */}
      <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Website & Social Links</label>
            <Button size="sm" variant="secondary" onClick={handleAddLink} icon={<Plus className="w-3 h-3" />}>
                Add Link
            </Button>
        </div>
        
        <div className="space-y-3">
            {data.socialLinks.map(link => (
                <div key={link.id} className="flex gap-3 items-start">
                     <div className="w-1/3">
                        <Input 
                            placeholder="Platform (e.g. LinkedIn)"
                            value={link.platform}
                            onChange={(e) => handleUpdateLink(link.id, 'platform', e.target.value)}
                            className="h-9 text-sm"
                        />
                     </div>
                     <div className="flex-1">
                        <Input 
                            placeholder="URL (e.g. linkedin.com/in/user)"
                            value={link.url}
                            onChange={(e) => handleUpdateLink(link.id, 'url', e.target.value)}
                            className="h-9 text-sm"
                        />
                     </div>
                     <button 
                        onClick={() => handleRemoveLink(link.id)}
                        className="mt-2 text-gray-400 hover:text-red-500 transition-colors"
                     >
                        <Trash2 className="w-4 h-4" />
                     </button>
                </div>
            ))}
            {data.socialLinks.length === 0 && (
                <p className="text-sm text-gray-400 italic">No links added.</p>
            )}
        </div>
      </div>

      <div className="pt-2">
        <TextArea
          label="Professional Summary"
          value={data.summary}
          onChange={(e) => onChange('summary', e.target.value)}
          onEnhance={(newVal) => onChange('summary', newVal)}
          context={`Professional Summary for a ${data.jobTitle}`}
          placeholder="Briefly describe your professional background and key achievements..."
        />
      </div>
    </div>
  );
};