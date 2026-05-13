import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getSemanticStatus, getStatusCardClasses, getStatusIconClasses, type StatusType } from "@/lib/semantic-colors";
import { CheckCircle, XCircle, AlertTriangle, Info, Circle } from "lucide-react";

interface StatusCardProps extends React.HTMLAttributes<HTMLDivElement> {
  status: string | StatusType;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
  children?: React.ReactNode;
  showIcon?: boolean;
}

const StatusCard = React.forwardRef<HTMLDivElement, StatusCardProps>(
  ({ className, status, title, description, icon, badge, children, showIcon = true, ...props }, ref) => {
    const semanticStatus = typeof status === 'string' ? getSemanticStatus(status) : status;
    const cardClasses = getStatusCardClasses(semanticStatus);
    const iconClasses = getStatusIconClasses(semanticStatus);

    const defaultIcons = {
      success: <CheckCircle className={cn("h-5 w-5", iconClasses)} />,
      error: <XCircle className={cn("h-5 w-5", iconClasses)} />,
      warning: <AlertTriangle className={cn("h-5 w-5", iconClasses)} />,
      info: <Info className={cn("h-5 w-5", iconClasses)} />,
      default: <Circle className={cn("h-5 w-5", iconClasses)} />,
    };

    return (
      <Card
        ref={ref}
        className={cn(cardClasses, className)}
        {...props}
      >
        <div className="flex items-start gap-3">
          {showIcon && (
            <div className="flex-shrink-0 mt-0.5">
              {icon || defaultIcons[semanticStatus]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-sm font-medium leading-tight">{title}</h3>
              {badge && (
                <Badge variant={semanticStatus === 'default' ? 'outline' : semanticStatus} className="text-xs">
                  {badge}
                </Badge>
              )}
            </div>
            {description && (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            )}
            {children}
          </div>
        </div>
      </Card>
    );
  }
);

StatusCard.displayName = "StatusCard";

export { StatusCard };
