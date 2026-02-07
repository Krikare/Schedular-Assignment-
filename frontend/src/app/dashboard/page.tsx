'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Header } from '@/components/Header';
import { TabNavigation } from '@/components/TabNavigation';
import { ScheduledEmails } from '@/components/ScheduledEmails';
import { SentEmails } from '@/components/SentEmails';
import { ComposeEmailModal } from '@/components/ComposeEmailModal';
import { Button } from '@/components/ui/Button';
import { Plus } from 'lucide-react';

type TabType = 'scheduled' | 'sent';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('scheduled');
  const [showComposeModal, setShowComposeModal] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your email campaigns</p>
          </div>
          <Button
            onClick={() => setShowComposeModal(true)}
            className="flex items-center gap-2"
          >
            <Plus size={20} />
            Compose New Email
          </Button>
        </div>

        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="mt-8">
          {activeTab === 'scheduled' ? (
            <ScheduledEmails />
          ) : (
            <SentEmails />
          )}
        </div>
      </main>

      <ComposeEmailModal
        isOpen={showComposeModal}
        onClose={() => setShowComposeModal(false)}
      />
    </div>
  );
}