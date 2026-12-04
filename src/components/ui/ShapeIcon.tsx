import type { ShapeKind } from '../../types';
import { cn } from '../../utils';

interface ShapeIconProps {
  kind: ShapeKind;
  /** A Tailwind text-color class, e.g. "text-sky-400" — also used as the shape's fill via currentColor. */
  colorClass: string;
  size?: number;
  className?: string;
}

export function ShapeIcon({ kind, colorClass, size = 64, className }: ShapeIconProps) {
  const base = cn(colorClass, className);

  switch (kind) {
    case 'circle':
      return <div className={cn(base, 'rounded-full bg-current')} style={{ width: size, height: size }} />;
    case 'square':
      return <div className={cn(base, 'rounded-lg bg-current')} style={{ width: size, height: size }} />;
    case 'rectangle':
      return <div className={cn(base, 'rounded-lg bg-current')} style={{ width: size * 1.5, height: size * 0.65 }} />;
    case 'triangle':
      return (
        <div
          className={base}
          aria-hidden="true"
          style={{
            width: 0,
            height: 0,
            borderLeft: `${size / 2}px solid transparent`,
            borderRight: `${size / 2}px solid transparent`,
            borderBottom: `${size}px solid currentColor`,
          }}
        />
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} className={base} fill="currentColor" aria-hidden="true">
          <path d="M12 2l2.9 6.9 7.1.6-5.4 4.6 1.7 7-6.3-4-6.3 4 1.7-7L2 9.5l7.1-.6z" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" width={size} height={size} className={base} fill="currentColor" aria-hidden="true">
          <path d="M12 21s-6.7-4.3-9.3-8.2C.8 9.8 1.6 6 4.9 4.8c2-.8 4 .1 5.1 1.9 1.1-1.8 3.1-2.7 5.1-1.9 3.3 1.2 4.1 5 2.2 8-2.6 3.9-9.3 8.2-9.3 8.2z" />
        </svg>
      );
    default:
      return null;
  }
}
