import { usePrefersReducedMotion } from '../hooks'

const VIDEO_SRC = `${import.meta.env.BASE_URL}media/hero-loop.mp4`

/**
 * Hero の最背面レイヤー。ループ動画の上にグラデーションの
 * オーバーレイを重ね、3Dシーンと見出しの可読性を両立させる。
 * prefers-reduced-motion の場合は動画を出さず、グラデーションにフォールバックする。
 */
export default function HeroVideo({ light = false }: { light?: boolean }) {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <div className="hero-video-wrap" aria-hidden="true">
      {!reduceMotion && (
        <video
          className="hero-video"
          src={VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload={light ? 'metadata' : 'auto'}
        />
      )}
      <div className="hero-video-overlay" />
    </div>
  )
}
