import { Check } from 'lucide-react'
import { pairingNames, useTheme } from './theme'
import styles from './font-pairing.module.css'

export function FontPairing({ onChange }: { onChange?: () => void }) {
  const { pairing, setPairing } = useTheme()
  return (
    <div role="radiogroup" aria-label="Typeface" className={styles.choices}>
      {(['geist', 'plex'] as const).map(value => (
        <label key={value} title={pairingNames[value] + ' Sans and ' + pairingNames[value] + ' Mono'}>
          <input type="radio" name="pairing" value={value} checked={value === pairing}
            onChange={() => { setPairing(value); onChange?.() }} />
          <span><Check size={14} strokeWidth={2} aria-hidden="true" />{pairingNames[value]}</span>
        </label>
      ))}
    </div>
  )
}
