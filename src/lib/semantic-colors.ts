/**
 * Semantic Color System
 * 
 * This file defines a consistent semantic color system for status indicators
 * across the entire application including toasts, badges, cards, and icons.
 */

export type StatusType = 'success' | 'error' | 'warning' | 'info' | 'default';

export interface SemanticColorConfig {
  bg: string;
  border: string;
  text: string;
  icon: string;
  hover?: string;
  focus?: string;
}

/**
 * Semantic color configurations for different status types
 * These colors are designed to be professional, accessible, and consistent
 */
export const semanticColors: Record<StatusType, SemanticColorConfig> = {
  success: {
    bg: 'bg-success/10',
    border: 'border-success/30',
    text: 'text-success',
    icon: 'text-success',
    hover: 'hover:bg-success/20',
    focus: 'focus:ring-success/20',
  },
  error: {
    bg: 'bg-destructive/10',
    border: 'border-destructive/30',
    text: 'text-destructive',
    icon: 'text-destructive',
    hover: 'hover:bg-destructive/20',
    focus: 'focus:ring-destructive/20',
  },
  warning: {
    bg: 'bg-warning/10',
    border: 'border-warning/30',
    text: 'text-warning-foreground',
    icon: 'text-warning',
    hover: 'hover:bg-warning/20',
    focus: 'focus:ring-warning/20',
  },
  info: {
    bg: 'bg-info/10',
    border: 'border-info/30',
    text: 'text-info-foreground',
    icon: 'text-info',
    hover: 'hover:bg-info/20',
    focus: 'focus:ring-info/20',
  },
  default: {
    bg: 'bg-muted/50',
    border: 'border-border',
    text: 'text-foreground',
    icon: 'text-muted-foreground',
    hover: 'hover:bg-muted',
    focus: 'focus:ring-ring',
  },
};

/**
 * Status-specific icon mappings
 */
export const statusIcons = {
  success: ['CheckCircle', 'Check', 'CircleCheck'],
  error: ['XCircle', 'X', 'AlertCircle', 'AlertTriangle'],
  warning: ['AlertTriangle', 'AlertCircle', 'TriangleAlert'],
  info: ['Info', 'CircleHelp', 'HelpCircle'],
  default: ['Circle', 'MoreHorizontal'],
} as const;

/**
 * Get semantic color configuration for a status type
 */
export function getSemanticColors(status: StatusType): SemanticColorConfig {
  return semanticColors[status] || semanticColors.default;
}

/**
 * Get CSS classes for semantic styling
 */
export function getSemanticClasses(status: StatusType, options?: {
  includeHover?: boolean;
  includeFocus?: boolean;
  includeBg?: boolean;
  includeBorder?: boolean;
  includeText?: boolean;
  includeIcon?: boolean;
}): string {
  const colors = getSemanticColors(status);
  const {
    includeHover = true,
    includeFocus = false,
    includeBg = true,
    includeBorder = true,
    includeText = true,
    includeIcon = false,
  } = options || {};

  const classes = [];
  
  if (includeBg) classes.push(colors.bg);
  if (includeBorder) classes.push(colors.border);
  if (includeText) classes.push(colors.text);
  if (includeIcon) classes.push(colors.icon);
  if (includeHover && colors.hover) classes.push(colors.hover);
  if (includeFocus && colors.focus) classes.push(colors.focus);

  return classes.join(' ');
}

/**
 * Status type mapping for common application states
 */
export const statusMappings = {
  // Email/Campaign statuses
  sent: 'success' as StatusType,
  delivered: 'success' as StatusType,
  failed: 'error' as StatusType,
  pending: 'warning' as StatusType,
  sending: 'info' as StatusType,
  draft: 'default' as StatusType,
  scheduled: 'info' as StatusType,
  
  // Lead/Deal statuses
  new: 'info' as StatusType,
  contacted: 'warning' as StatusType,
  qualified: 'success' as StatusType,
  converted: 'success' as StatusType,
  lost: 'error' as StatusType,
  negotiation: 'warning' as StatusType,
  won: 'success' as StatusType,
  
  // Project/Task statuses
  planning: 'info' as StatusType,
  in_progress: 'warning' as StatusType,
  completed: 'success' as StatusType,
  cancelled: 'error' as StatusType,
  on_hold: 'warning' as StatusType,
  
  // System statuses
  active: 'success' as StatusType,
  inactive: 'default' as StatusType,
  archived: 'default' as StatusType,
  deleted: 'error' as StatusType,
  syncing: 'info' as StatusType,
  error: 'error' as StatusType,
} as const;

/**
 * Get semantic status type from application status
 */
export function getSemanticStatus(appStatus: string): StatusType {
  return statusMappings[appStatus as keyof typeof statusMappings] || 'default';
}

/**
 * Toast-specific semantic classes
 */
export function getToastClasses(status: StatusType): string {
  const colors = getSemanticColors(status);
  
  return [
    'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all',
    'data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none',
    'data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out',
    'data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full',
    'data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full',
    colors.bg,
    colors.border,
    colors.text,
    colors.hover,
  ].filter(Boolean).join(' ');
}

/**
 * Badge-specific semantic classes
 */
export function getBadgeClasses(status: StatusType): string {
  const colors = getSemanticColors(status);
  
  return [
    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
    'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
    colors.bg,
    colors.border,
    colors.text,
    colors.hover,
  ].filter(Boolean).join(' ');
}

/**
 * Card-specific semantic classes for status indicators
 */
export function getStatusCardClasses(status: StatusType): string {
  const colors = getSemanticColors(status);
  
  return [
    'rounded-lg border p-4 transition-colors',
    colors.bg,
    colors.border,
    colors.hover,
  ].filter(Boolean).join(' ');
}

/**
 * Icon-specific semantic classes
 */
export function getStatusIconClasses(status: StatusType): string {
  const colors = getSemanticColors(status);
  
  return [
    colors.icon,
    'transition-colors',
  ].join(' ');
}
