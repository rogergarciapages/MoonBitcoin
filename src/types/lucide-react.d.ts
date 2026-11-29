declare module 'lucide-react' {
  import * as React from 'react';
  export interface LucideProps extends React.SVGProps<SVGSVGElement> {
    size?: string | number;
    color?: string;
    strokeWidth?: string | number;
    className?: string;
  }
  export type LucideIcon = React.ForwardRefExoticComponent<
    LucideProps & React.RefAttributes<SVGSVGElement>
  >;

  export const Moon: LucideIcon;
  export const TrendingUp: LucideIcon;
  export const Activity: LucideIcon;
  export const BarChart3: LucideIcon;
  export const Zap: LucideIcon;
  export const Shield: LucideIcon;
  export const Info: LucideIcon;
  export const Download: LucideIcon;
  export const FileCode: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const AlertTriangle: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const ArrowLeft: LucideIcon;
  export const Scale: LucideIcon;
  export const Layers: LucideIcon;
  export const FileSpreadsheet: LucideIcon;
  export const Calendar: LucideIcon;
  export const Clock: LucideIcon;
  export const BookOpen: LucideIcon;
  export const Share2: LucideIcon;
  export const Bookmark: LucideIcon;
  export const AlertCircle: LucideIcon;
  export const Target: LucideIcon;
  export const ShieldCheck: LucideIcon;
}
