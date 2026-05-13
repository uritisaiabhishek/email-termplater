import { supabase } from './supabase';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  html_content: string;
  css_content: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  is_predefined: boolean;
}

export interface EmailTemplateWithStats extends EmailTemplate {
  usage_count?: number;
}

// Get all email templates for the current user
export async function getEmailTemplates(): Promise<EmailTemplate[]> {
  const { data, error } = await supabase
    .from('email_templates')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching email templates:', error);
    throw error;
  }

  return data || [];
}

// Get predefined templates
export async function getPredefinedTemplates(): Promise<EmailTemplate[]> {
  const { data, error } = await supabase
    .from('email_templates')
    .select('*')
    .eq('is_predefined', true)
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching predefined templates:', error);
    throw error;
  }

  return data || [];
}

// Get user-created templates
export async function getUserTemplates(): Promise<EmailTemplate[]> {
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('User not authenticated');
  }

  const { data, error } = await supabase
    .from('email_templates')
    .select('*')
    .eq('created_by', user.id)
    .eq('is_predefined', false)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching user templates:', error);
    throw error;
  }

  return data || [];
}

// Create a new email template
export async function createEmailTemplate(template: Omit<EmailTemplate, 'id' | 'created_at' | 'updated_at'>): Promise<EmailTemplate> {
  const { data, error } = await supabase
    .from('email_templates')
    .insert([template])
    .select()
    .single();

  if (error) {
    console.error('Error creating email template:', error);
    throw error;
  }

  return data;
}

// Update an existing email template
export async function updateEmailTemplate(id: string, updates: Partial<EmailTemplate>): Promise<EmailTemplate> {
  const { data, error } = await supabase
    .from('email_templates')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating email template:', error);
    throw error;
  }

  return data;
}

// Delete an email template
export async function deleteEmailTemplate(id: string): Promise<void> {
  const { error } = await supabase
    .from('email_templates')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting email template:', error);
    throw error;
  }
}

// Test email template by sending a test email
export async function testEmailTemplate(templateId: string, testEmail: string): Promise<void> {
  const { data: template } = await supabase
    .from('email_templates')
    .select('*')
    .eq('id', templateId)
    .single();

  if (!template) {
    throw new Error('Template not found');
  }

  // Call the send-email function with test data
  const { error } = await supabase.functions.invoke('send-email', {
    body: {
      to: testEmail,
      subject: `[TEST] ${template.subject}`,
      html: template.html_content,
      css: template.css_content,
      isTest: true
    }
  });

  if (error) {
    console.error('Error sending test email:', error);
    throw error;
  }
}

// Get template by ID
export async function getEmailTemplate(id: string): Promise<EmailTemplate | null> {
  const { data, error } = await supabase
    .from('email_templates')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
    console.error('Error fetching email template:', error);
    throw error;
  }

  return data || null;
}

// Initialize predefined templates if they don't exist
export async function initializePredefinedTemplates(): Promise<void> {
  const predefinedTemplates = [
    {
      name: 'Welcome Email',
      subject: 'Welcome to {{company}}!',
      html_content: `<div class="container">
    <div class="header">
        <div class="logo">{{company}}</div>
    </div>
    
    <h1>Welcome to our community! 🎉</h1>
    
    <p>Hi {{name}}, thank you for joining us! We're excited to have you on board.</p>
    
    <p>Here's what you can expect from us:</p>
    <ul>
        <li>Regular updates and insights</li>
        <li>Exclusive content and resources</li>
        <li>A supportive community</li>
    </ul>
    
    <div style="text-align: center;">
        <a href="#" class="btn">Get Started</a>
    </div>
    
    <div class="footer">
        <p>Best regards,<br>The Team</p>
    </div>
</div>`,
      css_content: `.container {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 20px;
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}
.header {
    text-align: center;
    margin-bottom: 30px;
}
.logo {
    font-size: 28px;
    font-weight: bold;
    color: #2563eb;
    margin-bottom: 10px;
}
h1 {
    color: #1f2937;
    font-size: 32px;
    margin: 0 0 20px;
    text-align: center;
}
p {
    color: #6b7280;
    line-height: 1.6;
    margin-bottom: 20px;
}
.btn {
    display: inline-block;
    background: #2563eb;
    color: #ffffff;
    padding: 12px 30px;
    text-decoration: none;
    border-radius: 6px;
    font-weight: 600;
    text-align: center;
    margin: 20px 0;
}
.footer {
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #e5e7eb;
    text-align: center;
    color: #9ca3af;
    font-size: 14px;
}`,
      created_by: 'system',
      is_predefined: true
    },
    {
      name: 'Follow-up Email',
      subject: 'Following up - {{company}}',
      html_content: `<div class="container">
    <p>Hi {{name}},</p>
    
    <p>Hope you're doing well! Just wanted to follow up on our previous conversation.</p>
    
    <p>I'd love to discuss how we can help with your digital marketing needs. Are you available for a quick call this week?</p>
    
    <p>Looking forward to hearing from you!</p>
    
    <p>Best regards,<br>The Team</p>
</div>`,
      css_content: `.container {
    font-family: 'Georgia', serif;
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 30px;
    background: #ffffff;
    color: #2c3e50;
    line-height: 1.6;
}
p {
    margin-bottom: 20px;
}`,
      created_by: 'system',
      is_predefined: true
    },
    {
      name: 'Promotional Email',
      subject: '🎉 Special Offer from {{company}}',
      html_content: `<div class="container">
    <h1>Special Promotion! 🎉</h1>
    
    <p>Hi {{name}},</p>
    
    <p>Great news! We have a special promotion exclusively for you.</p>
    
    <div class="offer">
        <h3>What's included:</h3>
        <ul>
            <li>📈 Get 20% off on our Digital Marketing Package</li>
            <li>🎯 Free SEO audit with any campaign</li>
            <li>🚀 Priority support for the first 3 months</li>
        </ul>
    </div>
    
    <p>This offer is valid until the end of the month. Let me know if you'd like to learn more!</p>
    
    <div style="text-align: center;">
        <a href="#" class="btn">Claim Offer</a>
    </div>
    
    <p>Best regards,<br>The Team</p>
</div>`,
      css_content: `.container {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 20px;
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}
h1 {
    color: #1f2937;
    font-size: 32px;
    margin: 0 0 20px;
    text-align: center;
}
.offer {
    background: #f8fafc;
    padding: 20px;
    border-radius: 8px;
    margin: 20px 0;
}
.btn {
    display: inline-block;
    background: #dc2626;
    color: #ffffff;
    padding: 12px 30px;
    text-decoration: none;
    border-radius: 6px;
    font-weight: 600;
    text-align: center;
    margin: 20px 0;
}`,
      created_by: 'system',
      is_predefined: true
    },
    {
      name: 'Newsletter Email',
      subject: '{{company}} Newsletter - {{month}} {{year}}',
      html_content: `<div class="container">
    <div class="header">
        <h1>{{company}} Newsletter</h1>
        <p class="date">{{month}} {{year}}</p>
    </div>
    
    <p>Hi {{name}},</p>
    
    <p>Here's what's new this month:</p>
    
    <div class="content">
        <h3>📊 Industry Insights</h3>
        <p>Latest trends and updates in digital marketing that you should know about.</p>
        
        <h3>🚀 New Services</h3>
        <p>We've launched exciting new services to help grow your business.</p>
        
        <h3>💡 Marketing Tips</h3>
        <p>Quick tips to improve your online presence and reach more customers.</p>
        
        <h3>🎯 Success Stories</h3>
        <p>See how our clients are achieving amazing results with our help.</p>
    </div>
    
    <div style="text-align: center;">
        <a href="#" class="btn">Read More</a>
    </div>
    
    <div class="footer">
        <p>Stay tuned for more updates!</p>
        <p>Best regards,<br>The Team</p>
    </div>
</div>`,
      css_content: `.container {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 20px;
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}
.header {
    text-align: center;
    margin-bottom: 30px;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 20px;
}
.header h1 {
    color: #1f2937;
    font-size: 28px;
    margin: 0 0 10px;
}
.date {
    color: #6b7280;
    font-size: 14px;
    margin: 0;
}
.content {
    margin: 30px 0;
}
.content h3 {
    color: #2563eb;
    font-size: 18px;
    margin: 20px 0 10px;
}
.btn {
    display: inline-block;
    background: #2563eb;
    color: #ffffff;
    padding: 12px 30px;
    text-decoration: none;
    border-radius: 6px;
    font-weight: 600;
    text-align: center;
    margin: 20px 0;
}
.footer {
    margin-top: 40px;
    padding-top: 20px;
    border-top: 1px solid #e5e7eb;
    text-align: center;
    color: #9ca3af;
    font-size: 14px;
}`,
      created_by: 'system',
      is_predefined: true
    }
  ];

  for (const template of predefinedTemplates) {
    // Check if template already exists
    const { data: existing } = await supabase
      .from('email_templates')
      .select('id')
      .eq('name', template.name)
      .eq('is_predefined', true)
      .single();

    if (!existing) {
      await createEmailTemplate(template);
    }
  }
}
