import type { RefObject } from 'react'

export function useMenuPosition(
    triggerRef: RefObject<HTMLElement | null>,
    placement: 'top' | 'bottom' | 'left' | 'right' = 'bottom',
    offset = 4
) {
    return () => {
        const rect = triggerRef.current?.getBoundingClientRect()
        if (!rect) return {}

        switch (placement) {
            case 'top':
                return {
                    bottom: window.innerHeight - rect.top + offset,
                    left: rect.left,
                }
            case 'bottom':
                return {
                    top: rect.bottom + offset,
                    left: rect.left,
                }
            case 'left':
                return {
                    top: rect.top,
                    right: window.innerWidth - rect.left + offset,
                }
            case 'right':
                return {
                    top: rect.top,
                    left: rect.right + offset,
                }
        }
    }
}

export default useMenuPosition
