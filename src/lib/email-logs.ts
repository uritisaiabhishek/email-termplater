import { supabase } from './supabase';

export interface EmailLog {
  id: string;
  recipient_email: string;
  recipient_name: string | null;
  subject: string;
  body: string | null;
  template_id: string | null;
  template_name: string | null;
  status: 'sent' | 'failed' | 'demo';
  error: string | null;
  message_id: string | null;
  sent_by: string | null;
  sent_at: string;
}

export interface CreateEmailLogInput {
  recipient_email: string;
  recipient_name?: string | null;
  subject: string;
  body?: string | null;
  template_id?: string | null;
  template_name?: string | null;
  status: 'sent' | 'failed' | 'demo';
  error?: string | null;
  message_id?: string | null;
}

export async function createEmailLog(input: CreateEmailLogInput): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from('email_logs').insert({
      ...input,
      sent_by: user?.id ?? null,
    });
    if (error) console.error('Failed to log email:', error);
  } catch (err) {
    console.error('createEmailLog error:', err);
  }
}

export async function getEmailLogs(limit = 200): Promise<EmailLog[]> {
  const { data, error } = await supabase
    .from('email_logs')
    .select('*')
    .order('sent_at', { ascending: false })
    .limit(limit);
  if (error) {
    console.error('getEmailLogs error:', error);
    throw error;
  }
  return (data || []) as EmailLog[];
}
