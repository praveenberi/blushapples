import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../lib/site';

type Scene = 'hello' | 'camera' | 'brush' | 'artist' | 'mirror' | 'love' | 'gift' | 'chat';

// Which costume goes with which content: page sections are marked data-mascot, other pages use their address.
const BY_SECTION: Record<string, Scene> = {
  hero: 'hello', featured_gallery: 'camera', services: 'brush', before_after: 'mirror', story: 'artist', image_text: 'artist', list: 'artist', text: 'artist',
  testimonials: 'love', promotions: 'gift', instagram: 'camera', contact: 'chat',
};
const BY_PAGE: Record<string, Scene> = { portfolio: 'camera', services: 'brush', about: 'artist', promotions: 'gift', contact: 'chat', review: 'love', feedback: 'love' };

const rose = 'rgb(var(--c-rose))', gold = 'rgb(var(--c-gold))', dark = 'rgb(var(--c-charcoal))', blush = 'rgb(var(--c-blush))';

/** Everything that changes between costumes. Drawn in the same 120x120 space as the body. */
const PROPS: Record<Scene, ReactNode> = {
  hello: (
    <motion.g animate={{ rotate: [0, 22, -6, 22, 0] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1 }} style={{ transformOrigin: '90px 72px' }}>
      <path d="M88 74 Q104 66 104 50" stroke={rose} strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="104" cy="47" r="7" fill={blush} stroke={rose} strokeWidth="2" />
    </motion.g>
  ),
  camera: (
    <g><rect x="70" y="72" width="40" height="28" rx="5" fill={dark} /><rect x="78" y="66" width="14" height="8" rx="2" fill={dark} /><circle cx="90" cy="86" r="10" fill="#fff" /><circle cx="90" cy="86" r="6" fill={gold} />
      <motion.circle cx="104" cy="77" r="2.5" fill="#fff" animate={{ opacity: [0, 0, 1, 0], scale: [1, 1, 3, 1] }} transition={{ duration: 2.4, repeat: Infinity }} /></g>
  ),
  brush: (
    <motion.g animate={{ rotate: [-8, 10, -8] }} transition={{ duration: 1.1, repeat: Infinity }} style={{ transformOrigin: '92px 90px' }}>
      <rect x="89" y="58" width="6" height="40" rx="3" fill={dark} /><rect x="87" y="52" width="10" height="9" rx="2" fill={gold} /><path d="M86 53 Q84 32 92 30 Q100 32 98 53 Z" fill={rose} />
    </motion.g>
  ),
  artist: (
    <g><path d="M34 34 Q56 8 86 30 Q64 24 34 34 Z" fill={dark} /><circle cx="60" cy="17" r="3.5" fill={dark} />
      <rect x="92" y="66" width="12" height="30" rx="2" fill={gold} /><path d="M94 66 V54 L102 60 V66 Z" fill={rose} /></g>
  ),
  mirror: (
    <g><circle cx="94" cy="68" r="17" fill="#fff" stroke={gold} strokeWidth="5" /><rect x="91" y="85" width="6" height="18" rx="3" fill={gold} />
      <motion.path d="M86 62 L96 56" stroke={gold} strokeWidth="3" strokeLinecap="round" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.6, repeat: Infinity }} /></g>
  ),
  love: (
    <g>{[[96, 40, 1, 0], [18, 48, 0.7, 0.6], [104, 74, 0.6, 1.1]].map(([x, y, s, delay]) => (
      <motion.g key={x} animate={{ y: [6, -10], opacity: [0, 1, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay }}>
        <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 6 C-12 -2 -7 -12 0 -5 C7 -12 12 -2 0 6 Z" fill={rose} />
      </motion.g>))}</g>
  ),
  gift: (
    <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 0.9, repeat: Infinity }}>
      <rect x="74" y="74" width="34" height="28" rx="3" fill={gold} /><rect x="71" y="70" width="40" height="9" rx="2" fill={gold} /><rect x="88" y="70" width="6" height="32" fill="#fff" />
      <path d="M91 70 C78 56 76 70 91 70 C106 70 104 56 91 70" fill="none" stroke={rose} strokeWidth="4" />
    </motion.g>
  ),
  chat: (
    <g><path d="M70 14 h40 a8 8 0 0 1 8 8 v18 a8 8 0 0 1 -8 8 h-24 l-10 9 v-9 h-6 a8 8 0 0 1 -8 -8 v-18 a8 8 0 0 1 8 -8 Z" fill="#fff" stroke={gold} strokeWidth="2.5" />
      {[80, 92, 104].map((x, i) => <motion.circle key={x} cx={x} cy="31" r="3.5" fill={rose} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />)}</g>
  ),
};

function Character({ scene }: { scene: Scene }) {
  const happy = scene === 'love' || scene === 'gift';
  return (
    <svg viewBox="0 0 124 124" className="h-full w-full overflow-visible drop-shadow-lg">
      <ellipse cx="60" cy="114" rx="28" ry="4" fill={dark} opacity="0.12" />
      <path d="M48 104 v8 M72 104 v8" stroke={dark} strokeWidth="5" strokeLinecap="round" />
      <path d="M60 36 C80 22 100 40 94 70 C89 96 74 112 60 104 C46 112 31 96 26 70 C20 40 40 22 60 36 Z" fill={rose} />
      <path d="M36 52 C34 60 35 68 38 74" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.5" />
      <path d="M60 36 Q58 24 64 18" stroke={dark} strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M64 24 Q76 12 86 20 Q76 32 64 24 Z" fill={gold} />
      {happy
        ? <path d="M43 64 q5 -7 10 0 M67 64 q5 -7 10 0" stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" />
        : <motion.g animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 3.5, times: [0, 0.92, 0.96, 1], repeat: Infinity }} style={{ transformOrigin: '60px 63px' }}><circle cx="48" cy="63" r="4" fill={dark} /><circle cx="72" cy="63" r="4" fill={dark} /></motion.g>}
      <ellipse cx="40" cy="74" rx="6" ry="4" fill={blush} /><ellipse cx="80" cy="74" rx="6" ry="4" fill={blush} />
      <path d="M52 76 q8 9 16 0" stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" />
      {PROPS[scene]}
    </svg>
  );
}

/**
 * A small character that travels across the bottom of the screen as the visitor scrolls, and changes
 * costume to match the content in view. Decorative only: it never blocks clicks and is hidden from
 * screen readers, from visitors who prefer reduced motion, and on the booking form.
 */
export function Mascot() {
  const { site } = useSite();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const [scene, setScene] = useState<Scene>('hello');
  const [left, setLeft] = useState(false);
  const [width, setWidth] = useState(() => window.innerWidth);

  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const tilt = useSpring(useTransform(velocity, [-2000, 0, 2000], [-14, 0, 14], { clamp: true }), { stiffness: 200, damping: 20 });
  // One crossing of the screen for every screen-and-a-half of scrolling, back and forth.
  const travel = useTransform(scrollY, (y) => {
    const t = (y / (window.innerHeight * 1.5)) % 2;
    return t <= 1 ? t : 2 - t;
  });
  const size = width < 640 ? 68 : 104;
  const room = Math.max(0, width - size - 110); // leaves the WhatsApp button's corner free
  const x = useSpring(useTransform(travel, (t) => 12 + t * room), { stiffness: 90, damping: 18 });

  useMotionValueEvent(travel, 'change', (t) => {
    const before = travel.getPrevious() ?? t;
    if (t !== before) setLeft(t < before);
  });

  useEffect(() => {
    const page = BY_PAGE[pathname.split('/')[1]];
    const look = () => {
      setWidth(window.innerWidth);
      const middle = window.innerHeight * 0.55;
      const here = Array.from(document.querySelectorAll<HTMLElement>('[data-mascot]')).find((el) => { const r = el.getBoundingClientRect(); return r.top <= middle && r.bottom > middle; });
      setScene((here && BY_SECTION[here.dataset.mascot!]) || page || 'hello');
    };
    look();
    const late = setTimeout(look, 600); // content that arrives after the page opens
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => { clearTimeout(late); window.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, [pathname, site]);

  if (reduced || site?.settings.brand?.hideMascot || pathname.startsWith('/book')) return null;
  return (
    <motion.div aria-hidden data-testid="mascot" data-scene={scene} style={{ x, width: size, height: size }} className="pointer-events-none fixed bottom-[4.5rem] left-0 z-30 lg:bottom-3">
      <motion.div style={{ rotate: tilt }} className="h-full w-full">
        <motion.div animate={{ scaleX: left ? -1 : 1, y: [0, -6, 0] }} transition={{ scaleX: { duration: 0.25 }, y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } }} className="relative h-full w-full">
          <AnimatePresence initial={false}>
            <motion.div key={scene} className="absolute inset-0" initial={{ scale: 0.2, rotate: -180, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.2, rotate: 180, opacity: 0 }} transition={{ duration: 0.45 }}>
              <Character scene={scene} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
