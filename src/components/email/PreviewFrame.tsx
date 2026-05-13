import { Card } from "@/components/ui/card";
import { Eye } from "lucide-react";

interface PreviewFrameProps {
  html: string;
}

export default function PreviewFrame({ html }: PreviewFrameProps) {
  return (
    <Card className="h-full p-0 border-0 bg-white">
      <div className="h-full bg-gray-50 p-4">
        <iframe
          srcDoc={html}
          className="w-full h-full border-0 bg-white"
          title="Email Preview"
          sandbox="allow-same-origin allow-scripts"
          style={{ 
            width: '100%', 
            height: '100%',
            display: 'block'
          }}
        />
      </div>
    </Card>
  );
}
