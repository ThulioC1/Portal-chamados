
'use server';

import { Resend } from 'resend';
import type { CreateEmailResponse } from 'resend/build/src/emails/interfaces';

const fromEmail = process.env.NEXT_PUBLIC_FROM_EMAIL || 'onboarding@resend.dev';

// This warning is fine at module level for developer guidance
if (!process.env.RESEND_API_KEY) {
  console.warn(
    "RESEND_API_KEY is not set. Email sending will be simulated in the console. " +
    "Please set RESEND_API_KEY in your .env.local file for actual email delivery."
  );
}
if (fromEmail === 'onboarding@resend.dev' && !process.env.NEXT_PUBLIC_FROM_EMAIL) {
    console.warn(
        "NEXT_PUBLIC_FROM_EMAIL is not set and is defaulting to 'onboarding@resend.dev'. " +
        "For best results and deliverability, please set NEXT_PUBLIC_FROM_EMAIL to your verified sender email in .env.local."
    );
}

interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
}

export async function sendEmailAction({ to, subject, html }: SendEmailParams): Promise<{ success: boolean; message: string; data?: CreateEmailResponse['data'], error?: any }> {
  const resendApiKeyFromEnv = process.env.RESEND_API_KEY; // Fetch the API key inside the action

  if (!resendApiKeyFromEnv) {
    console.log(`--- SIMULATED EMAIL (Resend API Key Missing) ---`);
    console.log(`To: ${Array.isArray(to) ? to.join(', ') : to}`);
    console.log(`From: ${fromEmail}`);
    console.log(`Subject: ${subject}`);
    console.log(`HTML Body:\n${html.substring(0, 500)}${html.length > 500 ? '...' : ''}`);
    console.log(`---------------------------------------------`);
    return { success: true, message: 'Resend API key not configured. Email simulated in console.' };
  }

  // API key IS present, proceed with actual sending
  try {
    const resendClient = new Resend(resendApiKeyFromEnv); // Instantiate Resend here, only if key is present
    const { data, error } = await resendClient.emails.send({
      from: fromEmail,
      to: to,
      subject: subject,
      html: html,
    });

    if (error) {
      console.error('Error sending email via Resend:', error);
      return { success: false, message: 'Failed to send email via Resend.', error };
    }
    console.log('Email sent successfully via Resend:', data);
    return { success: true, message: 'Email sent successfully via Resend.', data };
  } catch (e) {
    console.error('Exception sending email via Resend:', e);
    return { success: false, message: 'An exception occurred while sending email via Resend.', error: e };
  }
}
