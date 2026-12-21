import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { useTheme, type VisualStyle } from './theme'
import styles from './style-switch.module.css'

const options = [{ value: 'shoot', label: 'V1' }, { value: 'reference', label: 'V2' }]

const versions = [...options, { value: 'studio', label: 'V3' }]

export function StyleSwitch({ includeStudio = false }: { includeStudio?: boolean }) {
  const { style, setStyle } = useTheme()
  return <SegmentedControl className={styles.control} label="Visual style" value={style} onValueChange={(value) => setStyle(value as VisualStyle)} options={includeStudio ? versions : options} />
}
