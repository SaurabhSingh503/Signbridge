import { Button } from '../../components/Button'
import type { Speech } from './useSpeak'

export function SpeechSettings({ speech }: { speech: Speech }) {
  if (!speech.supported) {
    return (
      <p className="note note--warn" role="note">
        This browser cannot read text aloud. Messages are still shown as text.
      </p>
    )
  }

  const hasOnline = speech.options.some((v) => !v.localService)

  return (
    <details className="card vset">
      <summary>Voice settings</summary>

      <div className="vset__body">
        <label className="field field--col">
          <span className="field__label">Voice</span>
          <select
            className="select select--wide"
            value={speech.voice?.voiceURI ?? ''}
            onChange={(e) => speech.setVoiceURI(e.target.value)}
          >
            {!speech.voice && <option value="">Browser default</option>}
            {speech.options.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang}){v.localService ? '' : ' · online'}
              </option>
            ))}
          </select>
        </label>

        <label className="field field--col">
          <span className="field__label">Speed: {speech.rate.toFixed(1)}×</span>
          <input
            className="range"
            type="range"
            min={0.6}
            max={1.4}
            step={0.1}
            value={speech.rate}
            onChange={(e) => speech.setRate(Number(e.target.value))}
          />
        </label>

        <div>
          <Button
            variant="secondary"
            onClick={() => speech.speak('test', 'This is how your messages will sound.')}
          >
            Test voice
          </Button>
        </div>

        {hasOnline && (
          <p className="note">
            Voices marked “online” may send the text to the voice provider so it can be spoken.
            Voices without the label run on this device.
          </p>
        )}
      </div>
    </details>
  )
}