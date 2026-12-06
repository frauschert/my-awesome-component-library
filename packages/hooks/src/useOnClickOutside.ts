import { RefObject, useEffect } from 'react'
import { useLatestRef } from './useLatestRef'

function useOnClickOutside(
    refs: RefObject<HTMLElement | null>[] | RefObject<HTMLElement | null>,
    handler: (event: MouseEvent | TouchEvent) => void
) {
    const handlerRef = useLatestRef(handler)

    useEffect(() => {
        if (!refs) return

        const listener = (event: MouseEvent | TouchEvent) => {
            const refsArray = Array.isArray(refs) ? refs : [refs]
            const target = event.target as Node

            // Do nothing if any ref contains the target
            if (refsArray.some((ref) => ref.current?.contains(target))) {
                return
            }

            handlerRef.current(event)
        }

        document.addEventListener('mousedown', listener)
        document.addEventListener('touchstart', listener)

        return () => {
            document.removeEventListener('mousedown', listener)
            document.removeEventListener('touchstart', listener)
        }
    }, [refs, handlerRef])
}

export default useOnClickOutside
export { useMenuPosition } from './useMenuPosition'
