import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code } from "lucide-react";
import { useState } from "react";

interface EditorPanelProps {
  html: string;
  css: string;
  onHtmlChange: (value: string) => void;
  onCssChange: (value: string) => void;
}

export default function EditorPanel({ html, css, onHtmlChange, onCssChange }: EditorPanelProps) {
  const [activeTab, setActiveTab] = useState("html");

  return (
    <div className="h-full flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="html" className="flex items-center gap-2">
            <Code className="h-4 w-4" />
            HTML
          </TabsTrigger>
          <TabsTrigger value="css" className="flex items-center gap-2">
            <Code className="h-4 w-4" />
            CSS
          </TabsTrigger>
        </TabsList>

        <TabsContent value="html" className="flex-1 mt-0">
          <Card className="h-full p-0 border-0">
            <textarea
              value={html}
              onChange={(e) => onHtmlChange(e.target.value)}
              className="w-full h-full p-4 font-mono text-sm bg-muted/50 border-0 resize-none focus:outline-none focus:ring-0 rounded-lg"
              placeholder="Enter your HTML here..."
              spellCheck={false}
            />
          </Card>
        </TabsContent>

        <TabsContent value="css" className="flex-1 mt-0">
          <Card className="h-full p-0 border-0">
            <textarea
              value={css}
              onChange={(e) => onCssChange(e.target.value)}
              className="w-full h-full p-4 font-mono text-sm bg-muted/50 border-0 resize-none focus:outline-none focus:ring-0 rounded-lg"
              placeholder="Enter your CSS here..."
              spellCheck={false}
            />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
