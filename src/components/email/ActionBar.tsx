import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Send, Download, Eye, Copy, RotateCcw } from "lucide-react";
import { useState } from "react";
import { sendEmail } from "@/pages/api/send-email";
import { testSupabaseConnection } from "@/utils/supabase-test";

interface ActionBarProps {
  processedHtml: string;
  onReset: () => void;
}

export default function ActionBar({ processedHtml, onReset }: ActionBarProps) {
  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState("Test Email Template");
  const [isSending, setIsSending] = useState(false);

  const sendTestEmail = async () => {
    if (!emailTo) {
      toast.error("Please enter an email address");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTo)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSending(true);
    try {
      await sendEmail(emailTo, emailSubject, processedHtml);
      toast.success("Test email sent successfully!");
      setEmailTo("");
    } catch (error) {
      console.error('Email sending failed:', error);
      const errorMessage = error instanceof Error ? error.message : "Failed to send email";
      
      // Provide more specific error messages
      if (errorMessage.includes('Supabase configuration missing')) {
        toast.error("Supabase configuration missing. Please check your environment variables.");
      } else if (errorMessage.includes('Failed to fetch')) {
        toast.error("Network error. Please check your internet connection and try again.");
      } else if (errorMessage.includes('SendGrid not configured')) {
        toast.error("SendGrid not configured. Please check your SendGrid API settings.");
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setIsSending(false);
    }
  };

  const testConnection = async () => {
  toast.info("Testing Supabase connection...");
  try {
    const result = await testSupabaseConnection();
    if (result) {
      toast.success("Supabase connection is working!");
    } else {
      toast.error("Supabase connection failed. Check console for details.");
    }
  } catch (error) {
    toast.error("Connection test failed");
  }
};

  const downloadHtml = () => {
    const blob = new Blob([processedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email-template.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Template downloaded");
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(processedHtml);
    toast.success("HTML copied to clipboard");
  };

  return (
    <Card className="p-4 bg-gradient-card border-border/60 shadow-soft">
      <div className="flex items-center gap-3 flex-wrap">
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary text-primary-foreground gap-2">
              <Send className="h-4 w-4" />
              Send Test Email
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Send Test Email</DialogTitle>
              <DialogDescription>
                Send a test email to preview how your template looks in real email clients.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="test@example.com"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Email subject"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={sendTestEmail} 
                disabled={isSending}
                className="bg-gradient-primary text-primary-foreground"
              >
                {isSending ? "Sending..." : "Send Email"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button variant="outline" onClick={downloadHtml} className="gap-2">
          <Download className="h-4 w-4" />
          Download HTML
        </Button>

        <Button variant="outline" onClick={copyHtml} className="gap-2">
          <Copy className="h-4 w-4" />
          Copy HTML
        </Button>

        <Button variant="outline" onClick={testConnection} className="gap-2">
          <Eye className="h-4 w-4" />
          Test Connection
        </Button>

        <Button variant="outline" onClick={onReset} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Reset Template
        </Button>
      </div>
    </Card>
  );
}
