'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { scheduleEmails } from '@/lib/api';
import { parseCSV } from '@/lib/csvParser';
import { CsvParseResult } from '@/types';
import { Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ComposeEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ComposeEmailModal = ({ isOpen, onClose }: ComposeEmailModalProps) => {
  const [formData, setFormData] = useState({
    subject: '',
    body: '',
    startTime: '',
    delayBetweenEmails: 2000,
    hourlyLimit: 200,
  });
  const [recipients, setRecipients] = useState<string[]>([]);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvResult, setCsvResult] = useState<CsvParseResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv') && !file.name.endsWith('.txt')) {
      toast.error('Please upload a CSV or TXT file');
      return;
    }

    setCsvFile(file);
    
    try {
      const result = await parseCSV(file);
      setCsvResult(result);
      setRecipients(result.emails);
      toast.success(`Found ${result.validEmails} valid email addresses`);
    } catch (error) {
      toast.error('Failed to parse file');
    }
  };

  const removeFile = () => {
    setCsvFile(null);
    setCsvResult(null);
    setRecipients([]);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.body.trim()) {
      newErrors.body = 'Email body is required';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    } else {
      const startTime = new Date(formData.startTime);
      if (startTime <= new Date()) {
        newErrors.startTime = 'Start time must be in the future';
      }
    }

    if (recipients.length === 0) {
      newErrors.recipients = 'At least one recipient is required';
    }

    if (formData.delayBetweenEmails < 1000) {
      newErrors.delayBetweenEmails = 'Delay must be at least 1000ms';
    }

    if (formData.hourlyLimit <= 0 || formData.hourlyLimit > 500) {
      newErrors.hourlyLimit = 'Hourly limit must be between 1 and 500';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const scheduleData = {
        subject: formData.subject,
        body: formData.body,
        recipients,
        startTime: formData.startTime,
        delayBetweenEmails: formData.delayBetweenEmails,
        hourlyLimit: formData.hourlyLimit,
      };

      await scheduleEmails(scheduleData);
      
      toast.success('Emails scheduled successfully!');
      onClose();
      
      // Reset form
      setFormData({
        subject: '',
        body: '',
        startTime: '',
        delayBetweenEmails: 2000,
        hourlyLimit: 200,
      });
      setRecipients([]);
      setCsvFile(null);
      setCsvResult(null);
      setErrors({});
      
    } catch (error) {
      console.error('Failed to schedule emails:', error);
      toast.error('Failed to schedule emails. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Compose New Email" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Subject"
          value={formData.subject}
          onChange={(e) => handleInputChange('subject', e.target.value)}
          placeholder="Enter email subject"
          error={errors.subject}
          required
        />

        <Textarea
          label="Email Body"
          value={formData.body}
          onChange={(e) => handleInputChange('body', e.target.value)}
          placeholder="Enter your email content here..."
          rows={6}
          error={errors.body}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recipients
          </label>
          
          {!csvFile ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-primary-600 hover:text-primary-500">
                      Upload CSV or TXT file
                    </span>
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  CSV or TXT files with email addresses
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Upload className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{csvFile.name}</p>
                  {csvResult && (
                    <p className="text-xs text-gray-500">
                      {csvResult.validEmails} valid emails, {csvResult.invalidEmails} invalid
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
          )}
          
          {errors.recipients && (
            <p className="mt-1 text-sm text-red-600">{errors.recipients}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label="Start Time"
            type="datetime-local"
            value={formData.startTime}
            onChange={(e) => handleInputChange('startTime', e.target.value)}
            error={errors.startTime}
            required
          />

          <Input
            label="Delay Between Emails (ms)"
            type="number"
            value={formData.delayBetweenEmails}
            onChange={(e) => handleInputChange('delayBetweenEmails', parseInt(e.target.value))}
            min="1000"
            error={errors.delayBetweenEmails}
          />

          <Input
            label="Hourly Limit"
            type="number"
            value={formData.hourlyLimit}
            onChange={(e) => handleInputChange('hourlyLimit', parseInt(e.target.value))}
            min="1"
            max="500"
            error={errors.hourlyLimit}
          />
        </div>

        <div className="flex justify-end space-x-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Schedule Emails
          </Button>
        </div>
      </form>
    </Modal>
  );
};