export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface Email {
  id: string;
  recipientEmail: string;
  subject: string;
  body: string;
  scheduledAt: string;
  sentAt?: string;
  status: 'scheduled' | 'sent' | 'failed' | 'rate_limited';
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleEmailRequest {
  subject: string;
  body: string;
  recipients: string[];
  startTime: string;
  delayBetweenEmails: number;
  hourlyLimit: number;
}

export interface ScheduleEmailResponse {
  message: string;
  batchId: string;
  totalEmails: number;
  scheduledEmails: Array<{
    id: string;
    recipientEmail: string;
    scheduledAt: string;
    jobId: string;
  }>;
}

export interface CsvParseResult {
  emails: string[];
  totalRows: number;
  validEmails: number;
  invalidEmails: number;
}