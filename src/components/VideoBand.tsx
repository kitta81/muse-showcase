import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useIsMobile, usePrefersReducedMotion } from '../hooks'

const VIDEO_SRC = `${import.meta.env.BASE_URL}media/hero-loop.mp4`

/**
 * セクション間の動画バンド。スクロールに連動して背景動画が
 * パララックスにずれ、奥行きを出す。
 * モバイルと prefers-reduced-motion では動画を出さずグラデーションにする。
 */
export default function VideoBand() {
  const ref = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()
  const reduceMotion = usePrefersReducedMotion()
  const showVideo = !isMobile && !reduceMotion

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-14%', '14%'])
  const textY = useTransform(scrollYProgress, [0, 1], [26, -26])

  return (
    <div className="video-band" ref={ref}>
      {showVideo && (
        <motion.div className="video-band-media" style={{ y }} aria-hidden="true">
          <video src={VIDEO_SRC} autoPlay muted loop playsInline preload="metadata" />
        </motion.div>
      )}
      <div className="video-band-overlay" aria-hidden="true" />
      <motion.div className="video-band-text" style={{ y: textY }}>
        <motion.p
          className="video-band-main"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
        >
          任せれば、あとは自律的に進めます。
        </motion.p>
        <motion.p
          className="video-band-sub"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, delay: 0.25 }}
        >
          決めた範囲とタイミングで、静かに回し続けるエージェント
        </motion.p>
      </motion.div>
    </div>
  )
}
