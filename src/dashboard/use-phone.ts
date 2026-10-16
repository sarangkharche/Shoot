import { useEffect, useState } from 'react'

const query = '(max-width: 760px)'

/** True on a phone. The desktop dashboard stays in place above this width. */
export function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const change = () => setPhone(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  return phone
}
