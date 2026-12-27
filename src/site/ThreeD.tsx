import { useRef, type CSSProperties, type ReactNode } from 'react'
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  animate,
} from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { img } from './shared'

// Each section swings up out of the page as it scrolls into view
export function Depth({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 50%'] })
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22 })
  const rotateX = useTransform(p, [0, 1], [22, 0])
  const scale = useTransform(p, [0, 1], [0.88, 1])
  const opacity = useTransform(p, [0, 0.6], [0.2, 1])
  return (
    <div ref={ref}>
      <motion.div
        style={
          reduced
            ? undefined
            : { rotateX, scale, opacity, transformPerspective: 1200, transformOrigin: 'top center' }
        }
      >
        {children}
      </motion.div>
    </div>
  )
}

// Rotating 3D photo ring: drag, use the arrows, or tap a photo to enlarge it
export function Ring({
  ids,
  captions,
  onPick,
}: {
  ids: string[]
  captions: string[]
  onPick: (id: string) => void
}) {
  const angle = useMotionValue(0)
  const hover = useRef(false)
  const dragged = useRef(false)
  const reduced = useReducedMotion()
  const step = 360 / ids.length
  useAnimationFrame((_, delta) => {
    if (!hover.current && !reduced) angle.set(angle.get() - delta * 0.008)
  })
  const turn = (dir: number) =>
    animate(angle, Math.round(angle.get() / step) * step + dir * step, {
      duration: 0.8,
      ease: 'easeInOut',
    })
  return (
    <div
      className="[--r:12rem] md:[--r:19rem]"
      onPointerEnter={() => {
        hover.current = true
      }}
      onPointerLeave={() => {
        hover.current = false
      }}
      onFocus={() => {
        hover.current = true
      }}
      onBlur={() => {
        hover.current = false
      }}
    >
      <motion.div
        className="relative flex h-80 cursor-grab touch-pan-y items-center justify-center active:cursor-grabbing md:h-96"
        style={{ perspective: 1100 }}
        onPointerDown={() => {
          dragged.current = false
        }}
        onPanStart={() => {
          dragged.current = true
          hover.current = true
        }}
        onPan={(_, i) => angle.set(angle.get() + i.delta.x * 0.35)}
        onPanEnd={(_, i) => {
          if (Math.abs(i.offset.x) > 0) hover.current = false
        }}
      >
        <div
          className="h-64 w-44 md:h-80 md:w-72"
          style={{ transformStyle: 'preserve-3d', transform: 'translateZ(calc(var(--r) * -1))' }}
        >
          <motion.div
            className="relative h-full w-full"
            style={{ rotateY: angle, transformStyle: 'preserve-3d' }}
          >
            {ids.map((id, i) => (
              <button
                key={id}
                onClick={() => !dragged.current && onPick(id)}
                className="absolute inset-0 overflow-hidden rounded-3xl border border-gold/50 bg-slate-300 shadow-2xl"
                style={
                  {
                    transform: `rotateY(${i * step}deg) translateZ(var(--r))`,
                    backfaceVisibility: 'hidden',
                  } as CSSProperties
                }
              >
                <img
                  src={img(id, 700)}
                  alt={captions[i]}
                  draggable={false}
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-midnight/90 p-4 text-left font-display text-white">
                  {captions[i]}
                </span>
              </button>
            ))}
          </motion.div>
        </div>
      </motion.div>
      <div className="mt-6 flex justify-center gap-4">
        <button
          aria-label="Previous photo"
          className="rounded-full bg-midnight p-3 text-gold"
          onClick={() => turn(1)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Next photo"
          className="rounded-full bg-midnight p-3 text-gold"
          onClick={() => turn(-1)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  )
}
