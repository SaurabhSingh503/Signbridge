import type { ReactNode, RefObject } from 'react'
import type { CameraStatus } from './useCamera'

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>
  canvasRef: RefObject<HTMLCanvasElement | null>
  status: CameraStatus
  mirrored: boolean
  pill: ReactNode
  errorTitle?: string
}

function Guide({ dim }: { dim: boolean }) {
  return (
    <svg
      className={`cam__guide ${dim ? 'cam__guide--dim' : ''}`}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <ellipse className="guide__shape" cx="200" cy="92" rx="42" ry="52" />
      <path className="guide__shape" d="M70 300 C78 205 140 168 200 168 C260 168 322 205 330 300" />
      <rect className="guide__shape" x="26" y="150" width="96" height="118" rx="22" />
      <rect className="guide__shape" x="278" y="150" width="96" height="118" rx="22" />
      <text className="guide__label" x="74" y="144" textAnchor="middle">Hand</text>
      <text className="guide__label" x="326" y="144" textAnchor="middle">Hand</text>
      <text className="guide__label" x="200" y="34" textAnchor="middle">Face</text>
    </svg>
  )
}

export function CameraStage({ videoRef, canvasRef, status, mirrored, pill, errorTitle }: Props) {
  const live = status === 'live'
  const flip = mirrored ? 'cam__video--mirror' : ''

  return (
    <div className="stage-frame stage-frame--still">
      <div className={`cam ${live ? 'cam--live' : ''}`}>
        <video
          ref={videoRef}
          className={`cam__video ${flip}`}
          autoPlay
          playsInline
          muted
          aria-label="Live camera preview"
        />
        {/* Skeleton overlay: flipped together with the video */}
        <canvas ref={canvasRef} className={`cam__overlay ${flip}`} aria-hidden="true" />

        <Guide dim={!live} />

        <span className="corner corner--tl" />
        <span className="corner corner--tr" />
        <span className="corner corner--bl" />
        <span className="corner corner--br" />

        <div className="cam__status">{pill}</div>

        {status === 'idle' && (
          <div className="cam__msg">
            <p className="cam__msg-title">Camera is off</p>
            <p>Nothing is being recorded.</p>
          </div>
        )}
        {status === 'requesting' && (
          <div className="cam__msg">
            <span className="spinner" aria-hidden="true" />
            <p className="cam__msg-title">Waiting for your permission…</p>
            <p>Choose “Allow” in the browser prompt.</p>
          </div>
        )}
        {status === 'error' && (
          <div className="cam__msg">
            <p className="cam__msg-title">{errorTitle ?? 'Camera unavailable'}</p>
            <p>See how to fix this on the right.</p>
          </div>
        )}
        {live && <p className="cam__hint">Keep your face and both hands inside the guide</p>}
      </div>
    </div>
  )
}