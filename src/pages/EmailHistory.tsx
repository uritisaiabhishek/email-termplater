import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { History, Search, RefreshCw, Mail, CheckCircle2, XCircle, FlaskConical, Eye } from "lucide-react";
import { getEmailLogs, type EmailLog } from "@/lib/email-logs";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { getStatusIconClasses } from "@/lib/semantic-colors";

type StatusFilter = "all" | "sent" | "failed" | "demo";

export default function EmailHistory() {
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<EmailLog | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setLogs(await getEmailLogs(500));
    } catch (err) {
      toast.error("Failed to load email history", {
        description: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (status !== "all" && l.status !== status) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          l.recipient_email.toLowerCase().includes(q) ||
          (l.recipient_name?.toLowerCase().includes(q) ?? false) ||
          l.subject.toLowerCase().includes(q) ||
          (l.template_name?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [logs, status, search]);

  const stats = useMemo(() => ({
    total: logs.length,
    sent: logs.filter((l) => l.status === "sent").length,
    failed: logs.filter((l) => l.status === "failed").length,
    demo: logs.filter((l) => l.status === "demo").length,
  }), [logs]);

  const statusBadge = (s: EmailLog["status"]) => {
    if (s === "sent") return <Badge variant="success" className="gap-1"><CheckCircle2 className={cn("h-3 w-3", getStatusIconClasses('success'))} />Sent</Badge>;
    if (s === "failed") return <Badge variant="error" className="gap-1"><XCircle className={cn("h-3 w-3", getStatusIconClasses('error'))} />Failed</Badge>;
    return <Badge variant="outline" className="gap-1"><FlaskConical className="h-3 w-3" />Demo</Badge>;
  };

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center text-primary-foreground">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Email History</h2>
            <p className="text-sm text-muted-foreground mt-1">Every email sent from Marketing is recorded here.</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total", value: stats.total, icon: Mail },
          { label: "Sent", value: stats.sent, icon: CheckCircle2 },
          { label: "Failed", value: stats.failed, icon: XCircle },
          { label: "Demo", value: stats.demo, icon: FlaskConical },
        ].map((s) => (
          <Card key={s.label} className="p-4 bg-gradient-card border-border/60 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-semibold mt-1">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card className="p-4 bg-gradient-card border-border/60 shadow-soft space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search recipient, subject, template..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Tabs value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="sent">Sent</TabsTrigger>
              <TabsTrigger value="failed">Failed</TabsTrigger>
              <TabsTrigger value="demo">Demo</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="rounded-md border border-border/60 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Template</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[80px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">Loading...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">No emails found.</TableCell></TableRow>
              ) : (
                filtered.map((l) => (
                  <TableRow key={l.id} className="cursor-pointer hover:bg-accent/40" onClick={() => setSelected(l)}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(l.sent_at), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">{l.recipient_name || l.recipient_email}</div>
                      {l.recipient_name && <div className="text-xs text-muted-foreground">{l.recipient_email}</div>}
                    </TableCell>
                    <TableCell className="max-w-[280px] truncate text-sm">{l.subject}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{l.template_name || "—"}</TableCell>
                    <TableCell>{statusBadge(l.status)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setSelected(l); }}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Email Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><div className="text-xs text-muted-foreground">Status</div><div className="mt-1">{statusBadge(selected.status)}</div></div>
                <div><div className="text-xs text-muted-foreground">Sent at</div><div>{new Date(selected.sent_at).toLocaleString()}</div></div>
                <div><div className="text-xs text-muted-foreground">Recipient</div><div>{selected.recipient_name || "—"}</div><div className="text-xs text-muted-foreground">{selected.recipient_email}</div></div>
                <div><div className="text-xs text-muted-foreground">Template</div><div>{selected.template_name || "—"}</div></div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Subject</div>
                <div className="font-medium">{selected.subject}</div>
              </div>
              {selected.body && (
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Body</div>
                  <div className="rounded-md border border-border/60 bg-muted/30 p-3 max-h-72 overflow-y-auto whitespace-pre-wrap text-xs">{selected.body}</div>
                </div>
              )}
              {selected.error && (
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Error</div>
                  <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">{selected.error}</div>
                </div>
              )}
              {selected.message_id && (
                <div className="text-xs text-muted-foreground">Message ID: <code>{selected.message_id}</code></div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
