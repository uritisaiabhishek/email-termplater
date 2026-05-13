import { Card } from "@/components/ui/card";
import { FileText, Mail, CheckCircle2, TrendingUp, Sparkles } from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { getEmailLogs } from "@/lib/email-logs";
import { getEmailTemplates } from "@/lib/email-templates";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalTemplates: 0,
    totalEmails: 0,
    sentEmails: 0,
    successRate: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [logs, templates] = await Promise.all([
          getEmailLogs(1000),
          getEmailTemplates(),
        ]);
        const sent = logs.filter((l) => l.status === "sent").length;
        const successRate = logs.length > 0 ? Math.round((sent / logs.length) * 100) : 0;
        setStats({
          totalTemplates: templates.length,
          totalEmails: logs.length,
          sentEmails: sent,
          successRate,
        });
      } catch (error) {
        console.error("Failed to load stats:", error);
      }
    };
    loadStats();
  }, []);

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Welcome back 👋</h2>
        <p className="text-sm text-muted-foreground mt-1">Create and manage your email templates and campaigns.</p>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Templates" value={String(stats.totalTemplates)} icon={FileText} accent="primary" hint="available templates" />
        <KpiCard label="Emails Sent" value={String(stats.sentEmails)} icon={Mail} accent="success" hint="successfully delivered" />
        <KpiCard label="Success Rate" value={`${stats.successRate}%`} icon={CheckCircle2} accent="accent" hint="delivery rate" />
        <KpiCard label="Total Emails" value={String(stats.totalEmails)} icon={TrendingUp} accent="warning" hint="all-time" />
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        <Card className="p-8 bg-gradient-card border-border/60 shadow-soft">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-lg bg-gradient-primary flex items-center justify-center text-primary-foreground shrink-0">
              <FileText className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-1">Create Email Template</h3>
              <p className="text-sm text-muted-foreground mb-4">Design beautiful email templates with our visual editor.</p>
              <Button onClick={() => navigate("/marketing/email-templates")} className="w-full sm:w-auto">
                <Sparkles className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-8 bg-gradient-card border-border/60 shadow-soft">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-lg bg-gradient-success flex items-center justify-center text-success-foreground shrink-0">
              <Mail className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-1">Send Campaign</h3>
              <p className="text-sm text-muted-foreground mb-4">Launch email campaigns to your recipients with personalized templates.</p>
              <Button onClick={() => navigate("/marketing")} className="w-full sm:w-auto" variant="outline">
                <Mail className="h-4 w-4 mr-2" />
                Start Campaign
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-8 bg-gradient-card border-border/60 shadow-soft">
        <div className="text-center">
          <Sparkles className="h-8 w-8 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Quick Stats</h3>
          <div className="flex justify-center gap-8 mt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{stats.totalTemplates}</div>
              <div className="text-sm text-muted-foreground mt-1">Templates</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-success">{stats.sentEmails}</div>
              <div className="text-sm text-muted-foreground mt-1">Emails Sent</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-accent">{stats.successRate}%</div>
              <div className="text-sm text-muted-foreground mt-1">Success Rate</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
