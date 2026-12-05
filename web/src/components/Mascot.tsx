import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../lib/site';

/** The supplied artwork, in the order the character performs it, one per appearance. */
export const POSES = ['brush', 'compact', 'palette', 'chair', 'tiara', 'joy', 'lipstick', 'bag'] as const;
type Pose = (typeof POSES)[number];
const src = (p: Pose) => `/mascot/${p}.webp`;

// Once the visitor scrolls to a section, the character acts it out. The hero is left out on purpose:
// there it shows a different action at each appearance.
const BY_SECTION: Record<string, Pose> = {
  featured_gallery: 'palette', services: 'bag', before_after: 'tiara', story: 'chair', testimonials: 'joy', promotions: 'lipstick',
  instagram: 'compact', contact: 'brush', image_text: 'chair', text: 'chair', list: 'tiara',
};

// Other pages show the action that suits their content.
const BY_PAGE: Record<string, Pose> = { portfolio: 'palette', services: 'bag', about: 'chair', promotions: 'lipstick', contact: 'compact', review: 'joy', feedback: 'joy', policy: 'brush' };

const SHOWN_MS = 2600, HIDDEN_MS = 600;

/**
 * Appears along the bottom of the screen, disappears, then appears again a little further right,
 * starting over from the left. At the top of a page each appearance may bring a new action; whenever a
 * section is in view, the action matches that section.
 * Decorative only: it never blocks clicks, is hidden from screen readers, from visitors who prefer
 * reduced motion, and on the booking form.
 */
export function Mascot() {
  const { site } = useSite();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const home = pathname === '/';
  const [turn, setTurn] = useState(0); // counts appearances
  const [shown, setShown] = useState(true);
  const [section, setSection] = useState<Pose | null>(null);
  const [width, setWidth] = useState(() => window.innerWidth);
  const size = width < 640 ? 84 : 128;
  const hidden = reduced || !!site?.settings.brand?.hideMascot || pathname.startsWith('/book');

  useEffect(() => {
    const resize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  // fetch every pose up front so changing action never flashes
  useEffect(() => { if (!hidden) POSES.forEach((p) => { new Image().src = src(p); }); }, [hidden]);
  useEffect(() => { setTurn(0); setShown(true); }, [pathname]);
  useEffect(() => {
    if (hidden) return;
    const t = setTimeout(() => { if (!shown) setTurn((n) => n + 1); setShown(!shown); }, shown ? SHOWN_MS : HIDDEN_MS);
    return () => clearTimeout(t);
  }, [shown, hidden]);

  // which section is under a line a little below the middle of the screen
  useEffect(() => {
    const look = () => {
      const line = window.innerHeight * 0.6;
      const here = Array.from(document.querySelectorAll<HTMLElement>('[data-mascot]')).find((el) => { const r = el.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
      setSection((here && BY_SECTION[here.dataset.mascot!]) || null);
    };
    look();
    const late = setTimeout(look, 700); // content that arrives after the page opens
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => { clearTimeout(late); window.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, [pathname, site]);

  if (hidden) return null;
  const pose: Pose = section || (home ? POSES[turn % POSES.length] : BY_PAGE[pathname.split('/')[1]] || 'brush');
  // evenly spaced spots from left to right; the right-hand corner is left free for the WhatsApp button
  const spots = width < 640 ? 3 : 6;
  const spot = turn % spots;
  const left = 12 + (spot * Math.max(0, width - size - 110)) / (spots - 1);
  return (
    <div aria-hidden className="pointer-events-none fixed bottom-[4.25rem] left-0 z-30 lg:bottom-2">
      <AnimatePresence>
        {shown && (
          <motion.div key={turn} data-testid="mascot" data-pose={pose} data-spot={spot} className="absolute bottom-0" style={{ left, width: size, height: size, transformOrigin: '50% 100%' }}
            initial={{ opacity: 0, scale: 0.3, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.3, y: 20, transition: { duration: 0.3 } }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
            <motion.img src={src(pose)} alt="" draggable={false} className="h-full w-full drop-shadow-md" style={{ transformOrigin: '50% 100%' }}
              animate={{ y: [0, -7, 0], rotate: [-3, 3, -3] }} transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
