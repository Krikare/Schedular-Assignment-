'use client';

import { useEffect, useState } from 'react';
import { getScheduledEmails } from '@/lib/api';
import { Email } from '@/types';
import { Table, TableRow, TableCell } from '@/components/ui/Table';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export const ScheduledEmails = () => {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScheduledEmails();
  }, []);

  const fetchScheduledEmails = async () => {
    try {
      setLoading(true);
      const response = await getScheduledEmails();
      setEmails(response.emails);
    } catch (error) {
      console.error('Failed to fetch scheduled emails:', error);
      toast.error('Failed to load scheduled emails');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      scheduled: 'bg-blue-100 text-blue-800',
      sent: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      rate_limited: 'bg-yellow-100 text-yellow-800',
    };

    return (
      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusStyles[status as keyof typeof statusStyles] || 'bg-gray-100 text-gray-800'}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Scheduled Emails</h3>
        <p className="text-sm text-gray-600">Emails that are scheduled to be sent</p>
      </div>

      <div className="p-6">
        <Table
          headers={['Recipient', 'Subject', 'Scheduled Time', 'Status']}
          loading={loading}
          emptyMessage="No scheduled emails found"
        >
          {emails.map((email) => (
            <TableRow key={email.id}>
              <TableCell>{email.recipientEmail}</TableCell>
              <TableCell className="max-w-xs truncate">{email.subject}</TableCell>
              <TableCell>
                {format(new Date(email.scheduledAt), 'MMM dd, yyyy HH:mm')}
              </TableCell>
              <TableCell>{getStatusBadge(email.status)}</TableCell>
            </TableRow>
          ))}
        </Table>
      </div>
    </div>
  );
};