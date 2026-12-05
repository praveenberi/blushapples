import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../lib/site';

/** The supplied artwork, in the order the character performs it while crossing the home page. */
export const POSES = ['brush', 'compact', 'palette', 'chair', 'tiara', 'joy', 'lipstick', 'bag'] as const;
type Pose = (typeof POSES)[number];
const src = (p: Pose) => `/mascot/${p}.webp`;

// Once the visitor scrolls to a section, the character acts it out. The hero is left out on purpose:
// there it goes through every action as it walks across.
const BY_SECTION: Record<string, Pose> = {
  featured_gallery: 'palette', services: 'bag', before_after: 'tiara', story: 'chair', testimonials: 'joy', promotions: 'lipstick',
  instagram: 'compact', contact: 'brush', image_text: 'chair', text: 'chair', list: 'tiara',
};

// Other pages show the action that suits their content.
const BY_PAGE: Record<string, Pose> = { portfolio: 'palette', services: 'bag', about: 'chair', promotions: 'lipstick', contact: 'compact', review: 'joy', feedback: 'joy', policy: 'brush' };

const CROSSING_SECONDS = 32;

/**
 * Walks along the bottom of the screen from left to right. On the home page it keeps walking; at the top
 * it goes through all its actions on the way across. Elsewhere it moves as the visitor scrolls.
 * Whenever a section is in view, its action matches that section.
 * Decorative only: it never blocks clicks, is hidden from screen readers, from visitors who prefer
 * reduced motion, and on the booking form.
 */
export function Mascot() {
  const { site } = useSite();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const home = pathname === '/';
  const [step, setStep] = useState(0);
  const [section, setSection] = useState<Pose | null>(null);
  const [width, setWidth] = useState(() => window.innerWidth);
  const x = useMotionValue(0);
  const walked = useRef(0); // 0..1 of the current crossing
  const { scrollY } = useScroll();
  const size = width < 640 ? 84 : 128;
  const hidden = reduced || !!site?.settings.brand?.hideMascot || pathname.startsWith('/book');

  useEffect(() => {
    const resize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  // fetch every pose up front so changing action never flashes
  useEffect(() => { if (!hidden) POSES.forEach((p) => { new Image().src = src(p); }); }, [hidden]);
  useEffect(() => { walked.current = 0; setStep(0); }, [pathname]);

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

  useAnimationFrame((_, delta) => {
    if (hidden) return;
    if (home) {
      // capped so returning to a background tab does not make it jump
      walked.current = (walked.current + Math.min(delta, 100) / (CROSSING_SECONDS * 1000)) % 1;
      // walks fully off the right edge, then comes back in from the left
      x.set(-size + walked.current * (width + size));
      // one action per eighth of the screen
      const onScreen = Math.min(1, Math.max(0, (x.get() + size / 2) / width));
      const next = Math.min(POSES.length - 1, Math.floor(onScreen * POSES.length));
      if (next !== step) setStep(next);
    } else {
      const t = (scrollY.get() / (window.innerHeight * 1.5)) % 2;
      const target = 12 + (t <= 1 ? t : 2 - t) * Math.max(0, width - size - 110);
      x.set(x.get() + (target - x.get()) * Math.min(1, delta / 120));
    }
  });

  if (hidden) return null;
  const pose: Pose = section || (home ? POSES[step] : BY_PAGE[pathname.split('/')[1]] || 'brush');
  return (
    <motion.div aria-hidden data-testid="mascot" data-pose={pose} style={{ x, width: size, height: size }} className="pointer-events-none fixed bottom-[4.25rem] left-0 z-30 lg:bottom-2">
      <motion.div className="relative h-full w-full" animate={{ y: [0, -7, 0], rotate: [-3, 3, -3] }} transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '50% 100%' }}>
        <AnimatePresence initial={false}>
          <motion.img key={pose} src={src(pose)} alt="" draggable={false} className="absolute inset-0 h-full w-full drop-shadow-md"
            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.15, opacity: 0 }} transition={{ duration: 0.35 }} />
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
