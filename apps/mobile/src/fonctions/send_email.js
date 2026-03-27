import { supabase } from '../supabase';

/**
 * Send an email using Supabase Edge Function or direct API call.
 * This replaces the previous Next.js API route that was incompatible with React Native.
 *
 * For production, set up a Supabase Edge Function or use your web backend
 * endpoint to handle email sending via SendGrid.
 */
export const sendEmail = async ({ to, subject, text, attachment, filename }) => {
  try {
    // Option 1: Call a Supabase Edge Function for email sending
    const { data, error } = await supabase.functions.invoke('send-email', {
      body: {
        to,
        subject,
        text,
        attachment,
        filename,
      },
    });

    if (error) {
      console.error('Email sending error:', error);
      throw error;
    }

    return { success: true, data };
  } catch (error) {
    console.error('Failed to send email:', error);

    // Option 2: Fallback - call the web backend API directly
    try {
      const webBackendUrl = process.env.EXPO_PUBLIC_API_URL || 'https://your-webapp-url.com';
      const response = await fetch(`${webBackendUrl}/api/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, subject, text, attachment, filename }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return { success: true };
    } catch (fallbackError) {
      console.error('Fallback email sending also failed:', fallbackError);
      return { success: false, error: fallbackError.message };
    }
  }
};

export default sendEmail;
