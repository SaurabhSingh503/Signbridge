import { useCallback, useEffect, useRef, useState } from 'react'

export type CameraStatus = 'idle' | 'requesting' | 'live' | 'error'

export type CameraError = {
  kind: string
  title: string
  message: string
  steps: string[]
}

export type CameraDevice = { id: string; label: string }

const ERRORS = {
  denied: {
    kind: 'denied',
    title: 'Camera access is blocked',
    message: 'The browser was told not to let SignBridge use the camera.',
    steps: [
      'Click the camera or lock icon at the left of the address bar and set Camera to Allow.',
      'On Windows, also check Settings > Privacy & security > Camera, and make sure camera access for desktop apps is on.',
      'Press Try again. If nothing changes, reload the page.',
    ],
  },
  noDevice: {
    kind: 'no-device',
    title: 'No camera found',
    message: 'This device did not report a camera we can use.',
    steps: [
      'Check that a camera is connected and not switched off (some laptops have a privacy shutter or key).',
      'If your laptop has no camera, plug in a USB webcam.',
      'Press Try again, or use the demo instead.',
    ],
  },
  busy: {
    kind: 'busy',
    title: 'The camera is busy',
    message: 'Another app or browser tab is probably using it.',
    steps: [
      'Close apps that use the camera, such as Zoom, Teams, Meet or the Camera app.',
      'Close other browser tabs that are using the camera.',
      'Press Try again.',
    ],
  },
  insecure: {
    kind: 'insecure',
    title: 'This page is not secure',
    message: 'Browsers only allow camera access on HTTPS pages or on localhost.',
    steps: [
      'On this computer, open the app at http://localhost:5173.',
      'On a phone, use an HTTPS link (a deployed site or a secure tunnel). A plain http:// address on your Wi-Fi will not work.',
    ],
  },
  unsupported: {
    kind: 'unsupported',
    title: 'Camera not supported here',
    message: 'This browser does not offer camera access to web pages.',
    steps: ['Use a recent version of Chrome, Edge, Safari or Firefox.'],
  },
  disconnected: {
    kind: 'disconnected',
    title: 'The camera stopped',
    message: 'The camera was unplugged, turned off or taken by another app.',
    steps: ['Check the cable or the camera switch.', 'Press Try again.'],
  },
  unknown: {
    kind: 'unknown',
    title: 'Something went wrong',
    message: 'The camera could not be started.',
    steps: ['Reload the page and try again.', 'If it keeps happening, try another browser.'],
  },
} satisfies Record<string, CameraError>

function describe(err: unknown): CameraError {
  const name = err instanceof Error ? err.name : ''
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
    case 'PermissionDeniedError':
      return ERRORS.denied
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return ERRORS.noDevice
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return ERRORS.busy
    case 'TypeError':
      return ERRORS.unsupported
    default:
      return ERRORS.unknown
  }
}

function constraints(deviceId?: string): MediaStreamConstraints {
  return {
    audio: false, // SignBridge never asks for the microphone here
    video: {
      ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' }),
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 30 },
    },
  }
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const requestId = useRef(0)

  const [status, setStatus] = useState<CameraStatus>('idle')
  const [error, setError] = useState<CameraError | null>(null)
  const [devices, setDevices] = useState<CameraDevice[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [permission, setPermission] = useState<PermissionState | 'unknown'>('unknown')

  const stopStream = useCallback(() => {
    const stream = streamRef.current
    if (stream) {
      stream.getTracks().forEach((t) => {
        t.onended = null
        t.stop()
      })
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
  }, [])

  const refreshDevices = useCallback(async () => {
    try {
      const all = await navigator.mediaDevices.enumerateDevices()
      setDevices(
        all
          .filter((d) => d.kind === 'videoinput')
          .map((d, i) => ({ id: d.deviceId, label: d.label || `Camera ${i + 1}` })),
      )
    } catch {
      /* device list is optional */
    }
  }, [])

  const start = useCallback(
    async (deviceId?: string) => {
      if (!window.isSecureContext) {
        setError(ERRORS.insecure)
        setStatus('error')
        return
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(ERRORS.unsupported)
        setStatus('error')
        return
      }

      const id = ++requestId.current
      stopStream()
      setError(null)
      setStatus('requesting')

      try {
        let stream: MediaStream
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints(deviceId))
        } catch (e) {
          // Requested resolution or device not available: retry with defaults
          if (e instanceof Error && e.name === 'OverconstrainedError') {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
          } else {
            throw e
          }
        }

        // The page was left, or a newer request started, while the prompt was open
        if (id !== requestId.current) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }

        streamRef.current = stream
        const track = stream.getVideoTracks()[0]
        track.onended = () => {
          stopStream()
          setError(ERRORS.disconnected)
          setStatus('error')
        }

        const video = videoRef.current
        if (video) {
          video.srcObject = stream
          await video.play().catch(() => {})
        }

        setActiveId(track.getSettings().deviceId ?? null)
        setStatus('live')
        void refreshDevices() // labels are only available after permission
      } catch (e) {
        if (id !== requestId.current) return
        setError(describe(e))
        setStatus('error')
      }
    },
    [refreshDevices, stopStream],
  )

  const stop = useCallback(() => {
    requestId.current++
    stopStream()
    setError(null)
    setStatus('idle')
  }, [stopStream])

  // Always release the camera when the page is left
  useEffect(() => {
    return () => {
      requestId.current++
      stopStream()
    }
  }, [stopStream])

  // Keep the device list fresh when cameras are plugged in or removed
  useEffect(() => {
    const md = navigator.mediaDevices
    if (!md?.addEventListener) return
    const onChange = () => void refreshDevices()
    md.addEventListener('devicechange', onChange)
    return () => md.removeEventListener('devicechange', onChange)
  }, [refreshDevices])

  // Know early if the site is already blocked (not supported in every browser)
  useEffect(() => {
    let perm: PermissionStatus | undefined
    navigator.permissions
      ?.query({ name: 'camera' as PermissionName })
      .then((p) => {
        perm = p
        setPermission(p.state)
        p.onchange = () => setPermission(p.state)
      })
      .catch(() => {})
    return () => {
      if (perm) perm.onchange = null
    }
  }, [])

  return { videoRef, status, error, devices, activeId, permission, start, stop }
}