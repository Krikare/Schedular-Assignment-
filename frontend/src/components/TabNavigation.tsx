import { cn } from '@/lib/utils';

interface TabNavigationProps {
  activeTab: 'scheduled' | 'sent';
  onTabChange: (tab: 'scheduled' | 'sent') => void;
}

export const TabNavigation = ({ activeTab, onTabChange }: TabNavigationProps) => {
  return (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex space-x-8">
        <button
          onClick={() => onTabChange('scheduled')}
          className={cn(
            'py-2 px-1 border-b-2 font-medium text-sm',
            activeTab === 'scheduled'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          )}
        >
          Scheduled Emails
        </button>
        <button
          onClick={() => onTabChange('sent')}
          className={cn(
            'py-2 px-1 border-b-2 font-medium text-sm',
            activeTab === 'sent'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          )}
        >
          Sent Emails
        </button>
      </nav>
    </div>
  );
};