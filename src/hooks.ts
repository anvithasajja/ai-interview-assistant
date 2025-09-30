import { useEffect, useState } from 'react'
import dayjs from 'dayjs'

export function useTick(active: boolean, fps=2) {
  const [, setTick] = useState(0)
  useEffect(()=>{
    if (!active) return
    const id = setInterval(()=> setTick(t => t+1), 1000/fps)
    return ()=> clearInterval(id)
  }, [active, fps])
}

export function secondsLeft(startMs: number, allocSec: number) {
  const used = (dayjs().valueOf() - startMs)/1000
  return Math.max(0, Math.ceil(allocSec - used))
}
