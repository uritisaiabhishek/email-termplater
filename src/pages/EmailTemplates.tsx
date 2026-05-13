import { Card } from "@/components/ui/card";
import { Mail, Clock, Sparkles, FileText, Plus, Edit, Trash2, Copy, Send, TestTube, Save, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { processHtmlWithJuice } from "@/utils/processHtmlWithJuice";
import ActionBar from "@/components/email/ActionBar";
import EditorPanel from "@/components/email/EditorPanel";
import PreviewFrame from "@/components/email/PreviewFrame";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  getEmailTemplates, 
  createEmailTemplate, 
  updateEmailTemplate, 
  deleteEmailTemplate, 
  testEmailTemplate,
  initializePredefinedTemplates,
  type EmailTemplate 
} from "@/lib/email-templates";
import { createEmailLog } from "@/lib/email-logs";

// Unified template interface for both database and local templates
interface UnifiedTemplate {
  id: string;
  name: string;
  subject?: string;
  html_content?: string;
  css_content?: string;
  html?: string;
  css?: string;
  is_predefined?: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export default function EmailTemplates() {
  const DEFAULT_HTML = `<div class="container">
    <h1>Welcome to our newsletter!</h1>
    <p>Hi there, thanks for subscribing. Here's what's new this week.</p>
    <a class="btn" href="https://example.com">Read more</a>
  </div>`;

  const DEFAULT_CSS = `.container {
    font-family: -apple-system, sans-serif;
    max-width: 560px;
    margin: 0 auto;
    padding: 32px;
    background: #ffffff;
  }
  h1 { color: #111827; font-size: 24px; margin: 0 0 16px; }
  p { color: #4b5563; line-height: 1.6; }
  .btn {
    display: inline-block;
    margin-top: 16px;
    padding: 12px 24px;
    background: #6366f1;
    color: #ffffff;
    text-decoration: none;
    border-radius: 8px;
    font-weight: 600;
  }`;

  const [html, setHtml] = useState(DEFAULT_HTML);
  const [css, setCss] = useState(DEFAULT_CSS);
  const [debounced, setDebounced] = useState({ html, css });
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [templates, setTemplates] = useState<UnifiedTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateSubject, setNewTemplateSubject] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false);

  // Load templates from database
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        // Initialize predefined templates first
        await initializePredefinedTemplates();
        
        // Then load all templates
        const allTemplates = await getEmailTemplates();
        setTemplates(allTemplates);
      } catch (error) {
        console.error('Error loading templates:', error);
        toast.error('Failed to load templates');
      } finally {
        setIsLoading(false);
      }
    };

    loadTemplates();
  }, []);

  // Local templates for backward compatibility
  const localTemplates: UnifiedTemplate[] = [
    {
      id: 'scratch',
      name: 'Start from scratch',
      html: DEFAULT_HTML,
      css: DEFAULT_CSS,
      subject: 'Default Template',
      is_predefined: true
    },
    {
      id: 'welcome',
      name: 'Welcome Email',
      html: `<div class="container">
    <div class="header">
        <div class="logo">Your Brand</div>
    </div>
    
    <h1>Welcome to our community! 🎉</h1>
    
    <p>Thank you for joining us! We're excited to have you on board and can't wait to help you achieve your goals.</p>
    
    <p>Here's what you can expect from us:</p>
    <ul>
        <li>Regular updates and insights</li>
        <li>Exclusive content and resources</li>
        <li>A supportive community</li>
    </ul>
    
    <p>To get started, simply click the button below and explore all the features we've prepared for you.</p>
    
    <div style="text-align: center;">
        <a href="https://example.com/get-started" class="btn">Get Started</a>
    </div>
    
    <div class="footer">
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Best regards,<br>The Team</p>
    </div>
</div>`,
      css: `.container {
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
      subject: 'Welcome to our community!',
      is_predefined: true
    },
    {
      id: 'template1',
      name: 'Template 1',
      html: `<div class="container">
    <p>Hi [Client Name],</p>
    
    <p>Imagine this…</p>
    
    <p>A customer searches for a service you offer.<br>
Your competitor appears first. You don't.</p>
    
    <p>That's not because your service is better —<br>
it's because their online presence is stronger.</p>
    
    <p>At <strong>[Your Business Name]</strong>, we help businesses change that story.</p>
    
    <p>From building stunning websites to running result-driven ads,<br>
we turn your digital presence into your biggest asset.</p>
    
    <p><strong>What we can do for you:</strong></p>
    <ul>
        <li>A website that converts visitors into customers</li>
        <li>SEO that brings you to the top of search results</li>
        <li>Social media that builds trust and engagement</li>
    </ul>
    
    <p>Let's rewrite your growth story — together.</p>
    
    <p>Would you like a quick free audit from <strong>[Your Business Name]</strong>?</p>
    
    <p>Warm regards,<br>
[Your Name]<br>
<strong>[Your Business Name]</strong><br>
[Phone Number]</p>
</div>`,
      css: `.container {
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
}
ul {
    margin: 20px 0;
    padding-left: 20px;
}
li {
    margin-bottom: 10px;
}
strong {
    color: #3498db;
}`,
      subject: 'Professional Introduction from [Your Business Name]',
      is_predefined: true
    },
    {
      id: 'template2',
      name: 'Template 2',
      html: `<div class="container">
    <p>Hi [Client Name],</p>
    
    <p>Let's be direct.</p>
    
    <p>If your business is not optimized online,<br>
you're missing customers every single day.</p>
    
    <p>At <strong>[Your Business Name]</strong>, we help fix that.</p>
    
    <p>We don't just create websites —<br>
we build platforms that sell.<br>
We don't just run ads —<br>
we bring real leads.</p>
    
    <p><strong>Our expertise at [Your Business Name]:</strong></p>
    <ul>
        <li>High-converting website design</li>
        <li>ROI-focused digital marketing</li>
        <li>Smart branding strategies</li>
    </ul>
    
    <p>If growth is your goal, we should talk.</p>
    
    <p>Reply with "Interested" — and <strong>[Your Business Name]</strong> will take it from there.</p>
    
    <p>Best,<br>
[Your Name]<br>
<strong>[Your Business Name]</strong></p>
</div>`,
      css: `.container {
    font-family: 'Inter', sans-serif;
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 30px;
    background: #ffffff;
    color: #1f2937;
    line-height: 1.5;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}
p {
    margin-bottom: 16px;
    font-weight: 400;
}
ul {
    margin: 20px 0;
    padding-left: 20px;
}
li {
    margin-bottom: 8px;
}
strong {
    color: #667eea;
    font-weight: 600;
}`,
      subject: 'Modern Approach to Digital Growth',
      is_predefined: true
    },
    {
      id: 'template3',
      name: 'Template 3',
      html: `<div class="container">
    <p>Hi [Client Name],</p>
    
    <p>Quick question…</p>
    
    <p>Are you happy with how many customers you get online right now?</p>
    
    <p>If the answer is "not really" — you're not alone.</p>
    
    <p>At <strong>[Your Business Name]</strong>, we help businesses grow online in a simple, stress-free way.</p>
    
    <p>Many businesses struggle because:</p>
    <ul>
        <li>Their website doesn't attract</li>
        <li>Social media isn't consistent</li>
        <li>Ads don't convert</li>
    </ul>
    
    <p>That's exactly where <strong>[Your Business Name]</strong> comes in.</p>
    
    <p>Would you like me to review your current setup and share suggestions?</p>
    
    <p>No pressure at all 😊</p>
    
    <p>Thanks,<br>
[Your Name]<br>
<strong>[Your Business Name]</strong></p>
</div>`,
      css: `.container {
    font-family: 'Helvetica Neue', Arial, sans-serif;
    max-width: 500px;
    margin: 0 auto;
    padding: 40px 30px;
    background: #ffffff;
    color: #333333;
    line-height: 1.6;
}
p {
    margin-bottom: 16px;
    font-weight: 300;
}
ul {
    margin: 20px 0;
    padding-left: 20px;
}
li {
    margin-bottom: 8px;
}
strong {
    font-weight: 600;
    color: #000000;
}`,
      subject: 'Quick question about your online presence',
      is_predefined: true
    },
    {
      id: 'template4',
      name: 'Template 4',
      html: `<div class="container">
    <p>Hi [Client Name],</p>
    
    <p>I'll keep this short.</p>
    
    <p>At <strong>[Your Business Name]</strong>, we help businesses:</p>
    <ul>
        <li>✔️ Get more leads</li>
        <li>✔️ Improve their website</li>
        <li>✔️ Grow on social media</li>
    </ul>
    
    <p>If you're open to exploring how <strong>[Your Business Name]</strong> can help,<br>
just reply "Yes" — I'll share details.</p>
    
    <p>– [Your Name]<br>
<strong>[Your Business Name]</strong></p>
</div>`,
      css: `.container {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    max-width: 550px;
    margin: 0 auto;
    padding: 40px 30px;
    background: #ffffff;
    color: #374151;
    line-height: 1.5;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
}
p {
    margin-bottom: 16px;
    font-weight: 400;
}
ul {
    margin: 20px 0;
    padding-left: 0;
    list-style: none;
}
li {
    margin-bottom: 12px;
    font-weight: 500;
}
strong {
    color: #059669;
    font-weight: 600;
}`,
      subject: 'Quick question about growing your business',
      is_predefined: true
    }
  ];

  const allTemplates = [...templates, ...localTemplates];

  useEffect(() => {
    const t = setTimeout(() => setDebounced({ html, css }), 250);
    return () => clearTimeout(t);
  }, [html, css]);

  const processed = useMemo(
    () => processHtmlWithJuice(debounced.html, debounced.css),
    [debounced]
  );

  const loadTemplate = (templateId: string) => {
    const template = allTemplates.find(t => t.id === templateId);
    if (template) {
      setHtml(template.html_content || template.html || DEFAULT_HTML);
      setCss(template.css_content || template.css || DEFAULT_CSS);
      setSelectedTemplate(templateId);
      toast.success(`Loaded template: ${template.name}`);
    }
  };

  const handleCreateTemplate = async () => {
    if (!newTemplateName.trim()) {
      toast.error('Please enter a template name');
      return;
    }

    try {
      const newTemplate = await createEmailTemplate({
        name: newTemplateName,
        subject: newTemplateSubject,
        html_content: html,
        css_content: css,
        created_by: 'current-user', // This should come from auth context
        is_predefined: false
      });

      setTemplates(prev => [newTemplate as UnifiedTemplate, ...prev]);
      setNewTemplateName('');
      setNewTemplateSubject('');
      setIsCreateDialogOpen(false);
      toast.success('Template created successfully!');
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Failed to create template');
    }
  };

  const handleUpdateTemplate = async () => {
    if (!editingTemplate || !newTemplateName.trim()) {
      toast.error('Please enter a template name');
      return;
    }

    try {
      const updatedTemplate = await updateEmailTemplate(editingTemplate.id, {
        name: newTemplateName,
        subject: newTemplateSubject,
        html_content: html,
        css_content: css
      });

      setTemplates(prev => prev.map(t => t.id === updatedTemplate.id ? updatedTemplate as UnifiedTemplate : t));
      setEditingTemplate(null);
      setNewTemplateName('');
      setNewTemplateSubject('');
      setIsEditDialogOpen(false);
      toast.success('Template updated successfully!');
    } catch (error) {
      console.error('Error updating template:', error);
      toast.error('Failed to update template');
    }
  };

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      await deleteEmailTemplate(templateId);
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      if (selectedTemplate === templateId) {
        setSelectedTemplate('');
        reset();
      }
      toast.success('Template deleted successfully!');
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template');
    }
  };

  const handleTestTemplate = async () => {
    if (!testEmail.trim() || !selectedTemplate) {
      toast.error('Please select a template and enter test email');
      return;
    }

    const template = allTemplates.find(t => t.id === selectedTemplate);
    try {
      await testEmailTemplate(selectedTemplate, testEmail);
      await createEmailLog({
        recipient_email: testEmail,
        subject: `[TEST] ${template?.subject ?? template?.name ?? 'Template test'}`,
        body: template?.html_content ?? template?.html ?? null,
        template_id: template && !template.is_predefined ? template.id : null,
        template_name: template?.name ?? null,
        status: 'sent',
      });
      setIsTestDialogOpen(false);
      setTestEmail('');
      toast.success('Test email sent successfully!');
    } catch (error) {
      console.error('Error sending test email:', error);
      await createEmailLog({
        recipient_email: testEmail,
        subject: `[TEST] ${template?.subject ?? template?.name ?? 'Template test'}`,
        body: template?.html_content ?? template?.html ?? null,
        template_id: template && !template.is_predefined ? template.id : null,
        template_name: template?.name ?? null,
        status: 'failed',
        error: error instanceof Error ? error.message : String(error),
      });
      toast.error('Failed to send test email');
    }
  };

  const handleCopyTemplate = () => {
    const template = allTemplates.find(t => t.id === selectedTemplate);
    if (template) {
      setNewTemplateName(`${template.name} (Copy)`);
      setNewTemplateSubject(template.subject);
      setIsCreateDialogOpen(true);
    }
  };

  const openEditDialog = () => {
    const template = templates.find(t => t.id === selectedTemplate && !t.is_predefined);
    if (template) {
      setEditingTemplate(template as EmailTemplate);
      setNewTemplateName(template.name);
      setNewTemplateSubject(template.subject ?? '');
      setIsEditDialogOpen(true);
    } else {
      toast.error('You can only edit your own templates');
    }
  };

  const reset = () => {
    setHtml(DEFAULT_HTML);
    setCss(DEFAULT_CSS);
    setSelectedTemplate('');
  };

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center text-primary-foreground">
          <Mail className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Email Templates</h2>
          <p className="text-sm text-muted-foreground mt-1">Create, customize, and manage your email templates for marketing campaigns.</p>
        </div>
      </div>

      {/* Template Selector */}
      <Card className="p-4 bg-gradient-card border-border/60 shadow-soft">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Template:</span>
          </div>
          <Select value={selectedTemplate} onValueChange={loadTemplate}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Choose a template or start from scratch" />
            </SelectTrigger>
            <SelectContent>
              {allTemplates.map((template) => (
                <SelectItem key={template.id} value={template.id}>
                  <div className="flex items-center gap-2">
                    {template.name}
                    {template.is_predefined && (
                      <Badge variant="secondary" className="text-xs">Predefined</Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedTemplate && (
            <div className="text-sm text-muted-foreground">
              Current: <span className="font-medium">{allTemplates.find(t => t.id === selectedTemplate)?.name}</span>
            </div>
          )}
        </div>
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Save as Template
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Template</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="template-name">Template Name</Label>
                  <Input
                    id="template-name"
                    value={newTemplateName}
                    onChange={(e) => setNewTemplateName(e.target.value)}
                    placeholder="Enter template name"
                  />
                </div>
                <div>
                  <Label htmlFor="template-subject">Subject</Label>
                  <Input
                    id="template-subject"
                    value={newTemplateSubject}
                    onChange={(e) => setNewTemplateSubject(e.target.value)}
                    placeholder="Enter email subject"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreateTemplate}>
                    <Save className="h-4 w-4 mr-2" />
                    Create Template
                  </Button>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {selectedTemplate && (
            <>
              <Button size="sm" variant="outline" onClick={handleCopyTemplate}>
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
              
              {templates.find(t => t.id === selectedTemplate && !t.is_predefined) && (
                <>
                  <Button size="sm" variant="outline" onClick={openEditDialog}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => handleDeleteTemplate(selectedTemplate)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </>
              )}
              
              <Dialog open={isTestDialogOpen} onOpenChange={setIsTestDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <TestTube className="h-4 w-4 mr-2" />
                    Test
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Test Email Template</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="test-email">Test Email Address</Label>
                      <Input
                        id="test-email"
                        type="email"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="Enter your email address"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleTestTemplate}>
                        <Send className="h-4 w-4 mr-2" />
                        Send Test Email
                      </Button>
                      <Button variant="outline" onClick={() => setIsTestDialogOpen(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}
        </div>
        <div className="mt-3 text-xs text-muted-foreground">
          Available templates: {allTemplates.map(t => t.name).join(', ')}
        </div>
      </Card>

      <main className="container py-6 space-y-4">
        <ActionBar processedHtml={processed} onReset={reset} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:h-[calc(100vh-220px)]">
          <div className="bg-muted/30 rounded-xl p-4 border border-border lg:overflow-hidden">
            <EditorPanel html={html} css={css} onHtmlChange={setHtml} onCssChange={setCss} />
          </div>
          <div className="bg-muted/30 rounded-xl p-4 border border-border flex flex-col h-full">
            <h2 className="text-sm font-semibold mb-2">Preview</h2>
            <div className="flex-1 min-h-0 relative">
              <PreviewFrame html={processed} />
            </div>
          </div>
        </div>
      </main>

      {/* Edit Template Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-template-name">Template Name</Label>
              <Input
                id="edit-template-name"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="Enter template name"
              />
            </div>
            <div>
              <Label htmlFor="edit-template-subject">Subject</Label>
              <Input
                id="edit-template-subject"
                value={newTemplateSubject}
                onChange={(e) => setNewTemplateSubject(e.target.value)}
                placeholder="Enter email subject"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleUpdateTemplate}>
                <Save className="h-4 w-4 mr-2" />
                Update Template
              </Button>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
