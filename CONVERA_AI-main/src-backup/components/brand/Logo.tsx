import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  withText?: boolean;
  className?: string;
  /** When set, the logo is a link to this route. */
  to?: string;
}

const LOGO_SRC = '/logo-mark.png';

// circuit nodes on the mark, as % of its width/height
const NODES = [
  { x: 15.6, y: 27.3, d: '0s' },
  { x: 3.9, y: 44.1, d: '0.5s' },
  { x: 13.5, y: 70.7, d: '1s' },
  { x: 48, y: 24.2, d: '1.5s' },
  { x: 48, y: 74.2, d: '1.9s' },
];

const sizes = {
  sm: { mark: 28, text: 'text-base' },
  md: { mark: 36, text: 'text-lg' },
  lg: { mark: 48, text: 'text-2xl' },
  xl: { mark: 72, text: 'text-3xl' },
};

export function Logo({ size = 'md', withText = true, className, to }: LogoProps) {
  const s = sizes[size];
  const body = (
    <div className={cn('flex items-center gap-2.5', className)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="logo-mark-wrap relative shrink-0"
        style={{ height: s.mark }}
      >
        <img
          src={LOGO_SRC}
          alt={withText ? '' : 'CONVERA AI'}
          className="logo-mark block h-full w-auto"
          draggable={false}
        />
        <div className="logo-fx">
        {/* signal travelling through the circuit, clipped to the logo shape */}
        <span
          aria-hidden
          className="logo-sweep"
          style={{ WebkitMaskImage: `url(${LOGO_SRC})`, maskImage: `url(${LOGO_SRC})` }}
        />
        {/* nodes pinging as if connecting */}
        {NODES.map((n, i) => (
          <span
            key={i}
            aria-hidden
            className="logo-node"
            style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: n.d }}
          />
        ))}
        </div>
      </motion.div>
      {withText && (
        <div className="leading-none">
          <span className={cn('font-display font-bold tracking-tight text-base-content', s.text)}>
            CONVERA
          </span>
          <span className={cn('ml-1 font-display font-medium text-primary', s.text)}>AI</span>
        </div>
      )}
    </div>
  );
  return to ? (
    <Link to={to} aria-label="CONVERA AI home" className="inline-flex">
      {body}
    </Link>
  ) : (
    body
  );
}
