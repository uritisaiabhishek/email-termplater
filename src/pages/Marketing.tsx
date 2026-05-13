import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Mail, MessageSquare, Sparkles, Send, Loader2, CheckCircle, AlertCircle, X, Plus } from "lucide-react";
import { getStatusIconClasses } from "@/lib/semantic-colors";
import { toast } from "sonner";
import { twilioEmailService, showEmailResult, showBulkEmailResults, type EmailData } from "@/lib/twilio-email";
import { cn } from "@/lib/utils";
import { getEmailTemplates, initializePredefinedTemplates, type EmailTemplate } from "@/lib/email-templates";
import { createEmailLog } from "@/lib/email-logs";
import { useEffect } from "react";

const messageTemplates = {
  welcome: { name: "Welcome", emailSubject: "Welcome {{name}}!", emailBody: "Hi {{name}}", whatsappBody: "Hi {{name}}" },
  followup: { name: "Follow-up", emailSubject: "Following up", emailBody: "Hi {{name}}", whatsappBody: "Hi {{name}}" },
  promotion: { name: "Promotion", emailSubject: "Special Offer", emailBody: "Hi {{name}}", whatsappBody: "Hi {{name}}" },
  newsletter: { name: "Newsletter", emailSubject: "Newsletter", emailBody: "Hi {{name}}", whatsappBody: "Hi {{name}}" },
  event: { name: "Event", emailSubject: "Event Invitation", emailBody: "Hi {{name}}", whatsappBody: "Hi {{name}}" }
};

type CustomRecipient = { name: string; email: string };

export default function Marketing() {
  const [selectedMessageType, setSelectedMessageType] = useState("welcome");
  const [subject, setSubject] = useState(messageTemplates.welcome.emailSubject);
  const [body, setBody] = useState(messageTemplates.welcome.emailBody);
  const [waBody, setWaBody] = useState(messageTemplates.welcome.whatsappBody);
  const [isSending, setIsSending] = useState(false);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [templateMode, setTemplateMode] = useState<'predefined' | 'database'>('predefined');
  const [customRecipients, setCustomRecipients] = useState<CustomRecipient[]>([]);
  const [draftName, setDraftName] = useState("");
  const [draftEmail, setDraftEmail] = useState("");

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        await initializePredefinedTemplates();
        const templates = await getEmailTemplates();
        setEmailTemplates(templates);
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    };
    loadTemplates();
  }, []);

  const preview = (template: string, recipient?: CustomRecipient) => {
    const defaultRecipient = recipient || customRecipients[0];
    const nameToUse = defaultRecipient?.name || "there";
    const companyToUse = defaultRecipient?.email?.split('@')[1] || "your company";
    return template
      .replace(/\{\{name\}\}/g, nameToUse)
      .replace(/\{\{company\}\}/g, companyToUse)
      .replace(/\{\{month\}\}/g, new Date().toLocaleString('default', { month: 'long' }))
      .replace(/\{\{year\}\}/g, new Date().getFullYear().toString());
  };

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = emailTemplates.find(t => t.id === templateId);
    if (template) {
      setSubject(template.subject);
      setBody(template.html_content);
    }
  };

  const handleMessageTypeChange = (type: string) => {
    setSelectedMessageType(type);
    if (templateMode === 'predefined') {
      const template = messageTemplates[type as keyof typeof messageTemplates];
      setSubject(template.emailSubject);
      setBody(template.emailBody);
      setWaBody(template.whatsappBody);
    }
  };

  const handleAddRecipient = () => {
    const name = draftName.trim();
    const email = draftEmail.trim();
    if (!name || !email) {
      toast.error("Please enter both name and email");
      return;
    }
    if (!twilioEmailService.isValidEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (customRecipients.some((r) => r.email.toLowerCase() === email.toLowerCase())) {
      toast.error("This email is already added");
      return;
    }
    setCustomRecipients((prev) => [...prev, { name, email }]);
    setDraftName("");
    setDraftEmail("");
  };

  const handleRemoveRecipient = (email: string) => {
    setCustomRecipients((prev) => prev.filter((r) => r.email !== email));
  };

  const handleSendEmail = async () => {
    if (customRecipients.length === 0) {
      toast.error("Please add at least one recipient");
      return;
    }
    setIsSending(true);
    try {
      const emailsToSend = customRecipients.map((r) => ({
        to: r.email,
        name: r.name,
        subject: preview(subject, r),
        body: preview(body, r),
      }));
      const results = await twilioEmailService.sendBulkEmails(emailsToSend);
      showBulkEmailResults(results);
    } catch (error) {
      toast.error('Failed to send emails');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1200px]">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center text-primary-foreground">
          <Megaphone className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Marketing</h2>
          <p className="text-sm text-muted-foreground mt-1">Bulk email campaigns with template variables.</p>
        </div>
      </div>

      <Card className="p-5 bg-gradient-card border-border/60 shadow-soft">
        <h3 className="text-sm font-semibold mb-4">Email Template</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Template Source</Label>
            <Select value={templateMode} onValueChange={(value: 'predefined' | 'database') => setTemplateMode(value)}>
              <SelectTrigger><SelectValue placeholder="Choose template source" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="predefined">Predefined Templates</SelectItem>
                <SelectItem value="database">Database Templates</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            {templateMode === 'predefined' ? (
              <>
                <Label>Message Type</Label>
                <Select value={selectedMessageType} onValueChange={handleMessageTypeChange}>
                  <SelectTrigger><SelectValue placeholder="Choose message type" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(messageTemplates).map(([key, template]) => (
                      <SelectItem key={key} value={key}>{template.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </>
            ) : (
              <>
                <Label>Database Template</Label>
                <Select value={selectedTemplate} onValueChange={handleTemplateChange}>
                  <SelectTrigger><SelectValue placeholder="Choose template" /></SelectTrigger>
                  <SelectContent>
                    {emailTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-5 bg-gradient-card border-border/60 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Recipients</h3>
          <Badge variant="outline">{customRecipients.length} added</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Name</Label>
            <Input placeholder="Jane Doe" value={draftName} onChange={(e) => setDraftName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Email</Label>
            <Input type="email" placeholder="jane@example.com" value={draftEmail} onChange={(e) => setDraftEmail(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button type="button" onClick={handleAddRecipient} className="w-full md:w-auto">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </div>
        {customRecipients.length === 0 ? (
          <div className="rounded-md border border-dashed border-border/60 p-6 text-center text-xs text-muted-foreground">
            No recipients yet. Add one above to get started.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {customRecipients.map((r) => (
              <div key={r.email} className="group flex items-center gap-2 pl-3 pr-1 py-1 rounded-full border border-border/60 bg-background/60">
                <div className="flex flex-col leading-tight">
                  <span className="text-xs font-medium">{r.name}</span>
                  <span className="text-[10px] text-muted-foreground">{r.email}</span>
                </div>
                <button type="button" onClick={() => handleRemoveRecipient(r.email)} className="h-6 w-6 inline-flex items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 bg-gradient-card border-border/60 shadow-soft space-y-3">
          <h3 className="text-sm font-semibold">Compose Email</h3>
          <div className="grid gap-2">
            <Label>Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Body</Label>
            <Textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <Button onClick={handleSendEmail} className="w-full bg-gradient-primary text-primary-foreground" disabled={isSending}>
            {isSending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Sending...</> : <><Send className="h-4 w-4 mr-2" /> Send Email</>}
          </Button>
        </Card>
        <Card className="p-5 bg-gradient-card border-border/60 shadow-soft">
          <h3 className="text-sm font-semibold mb-3">Preview</h3>
          <div className="rounded-md border border-border/60 p-4 bg-card space-y-2">
            <p className="text-xs text-muted-foreground">To: {customRecipients[0]?.email ?? "recipient@example.com"}</p>
            <p className="text-sm font-semibold">{preview(subject)}</p>
            <p className="text-sm whitespace-pre-wrap text-muted-foreground">{preview(body)}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
