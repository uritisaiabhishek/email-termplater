// API endpoint for sending emails
// Uses the Supabase Edge Function for SendGrid integration
import { supabase } from '@/lib/supabase';

export async function sendEmail(to: string, subject: string, html: string) {
  try {
    console.log('=== Email Sending Debug ===');
    console.log('Sending email to:', to);

    const { data, error } = await supabase.functions.invoke('send-email', {
      body: { to, subject, html },
    });

    if (error) {
      console.error('Edge function error:', error);
      throw new Error(error.message || 'Failed to send email');
    }

    console.log('Email sent successfully:', data);
    return data;
  } catch (error) {
    console.error('Email sending error:', error);

    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Network error: Failed to connect to email service. Please check your internet connection.');
    }

    throw error;
  }
}
