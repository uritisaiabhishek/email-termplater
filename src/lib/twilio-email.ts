// Email service — routes all sends through the shared `send-email` Supabase
// Edge Function (the same path used by the Email Templates page). This keeps a
// single Twilio/SendGrid configuration on the server side.
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

export interface EmailData {
  to: string;
  subject: string;
  body: string;
  from?: string;
  replyTo?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/** Wrap plain text as minimal HTML; pass through if it already looks like HTML. */
function toHtml(body: string): string {
  if (/<[a-z][\s\S]*>/i.test(body)) return body;
  const escaped = body
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<div style="white-space: pre-wrap; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.5;">${escaped}</div>`;
}

class TwilioEmailService {
  private fromEmail: string;

  constructor() {
    this.fromEmail = import.meta.env.VITE_SENDGRID_FROM_EMAIL || 'noreply@rawebtech.com';
  }

  /**
   * Send a single email via the shared `send-email` Edge Function.
   */
  async sendEmail(data: EmailData): Promise<EmailResult> {
    try {
      const { data: resp, error } = await supabase.functions.invoke('send-email', {
        body: {
          to: data.to,
          subject: data.subject,
          html: toHtml(data.body),
          from: data.from,
          replyTo: data.replyTo,
        },
      });

      if (error) {
        return {
          success: false,
          error: error.message || 'Failed to send email',
        };
      }

      return {
        success: true,
        messageId: (resp && (resp.messageId || resp.message_id)) || `msg_${Date.now()}`,
      };
    } catch (error) {
      console.error('Email sending error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  /**
   * Send bulk emails to multiple recipients
   */
  async sendBulkEmails(emails: EmailData[]): Promise<EmailResult[]> {
    const results: EmailResult[] = [];
    
    // Send emails in batches to avoid rate limits
    const batchSize = 10;
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      const batchResults = await Promise.allSettled(
        batch.map(email => this.sendEmail(email))
      );
      
      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            success: false,
            error: result.reason?.message || 'Batch sending failed',
          });
        }
      });
      
      // Small delay between batches to respect rate limits
      if (i + batchSize < emails.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return results;
  }

  /**
   * Validate email address format
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  }

  /**
   * Service runs through the Edge Function, so it is always considered configured
   * from the client's perspective. Server-side env vars determine actual delivery.
   */
  isConfigured(): boolean {
    return true;
  }

  /**
   * Get configuration status
   */
  getConfigStatus(): {
    configured: boolean;
    fromEmail: string;
    message: string;
  } {
    return {
      configured: true,
      fromEmail: this.fromEmail,
      message: 'Email service is ready (routed via send-email Edge Function).',
    };
  }
}

// Export singleton instance
export const twilioEmailService = new TwilioEmailService();

// Helper function for toast notifications
export function showEmailResult(result: EmailResult, recipientCount: number = 1) {
  if (result.success) {
    if (result.error?.includes('Demo mode')) {
      toast.success(`${recipientCount} email${recipientCount > 1 ? 's' : ''} queued successfully!`, {
        description: 'Running in demo mode - no actual emails sent',
      });
    } else {
      toast.success(`${recipientCount} email${recipientCount > 1 ? 's' : ''} sent successfully!`, {
        description: `Message ID: ${result.messageId}`,
      });
    }
  } else {
    toast.error('Email sending failed', {
      description: result.error || 'Unknown error occurred',
    });
  }
}

export function showBulkEmailResults(results: EmailResult[]) {
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  if (failed === 0) {
    toast.success(`All ${successful} emails sent successfully!`);
  } else if (successful === 0) {
    toast.error(`All ${failed} emails failed to send`);
  } else {
    toast.warning(`${successful} emails sent, ${failed} failed`, {
      description: 'Check console for detailed error information',
    });
  }
}
