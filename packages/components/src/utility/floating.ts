export type FloatingPlacement =
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end'
    | 'right'
    | 'right-start'
    | 'right-end'

export interface FloatingPosition {
    top: number
    left: number
}

/**
 * Calculates viewport-clamped document coordinates for a floating element
 * anchored to a trigger element.
 */
export function calculateFloatingPosition(
    triggerEl: HTMLElement,
    floatingEl: HTMLElement,
    placement: FloatingPlacement,
    offset: number,
    viewportPadding = 8,
    strategy: 'absolute' | 'fixed' = 'absolute'
): FloatingPosition {
    const triggerRect = triggerEl.getBoundingClientRect()
    const floatingRect = floatingEl.getBoundingClientRect()
    const scrollX = strategy === 'fixed' ? 0 : window.scrollX
    const scrollY = strategy === 'fixed' ? 0 : window.scrollY

    let top = 0
    let left = 0

    switch (placement) {
        case 'top':
            top = triggerRect.top + scrollY - floatingRect.height - offset
            left =
                triggerRect.left +
                scrollX +
                triggerRect.width / 2 -
                floatingRect.width / 2
            break
        case 'top-start':
            top = triggerRect.top + scrollY - floatingRect.height - offset
            left = triggerRect.left + scrollX
            break
        case 'top-end':
            top = triggerRect.top + scrollY - floatingRect.height - offset
            left = triggerRect.right + scrollX - floatingRect.width
            break
        case 'bottom':
            top = triggerRect.bottom + scrollY + offset
            left =
                triggerRect.left +
                scrollX +
                triggerRect.width / 2 -
                floatingRect.width / 2
            break
        case 'bottom-start':
            top = triggerRect.bottom + scrollY + offset
            left = triggerRect.left + scrollX
            break
        case 'bottom-end':
            top = triggerRect.bottom + scrollY + offset
            left = triggerRect.right + scrollX - floatingRect.width
            break
        case 'left':
            top =
                triggerRect.top +
                scrollY +
                triggerRect.height / 2 -
                floatingRect.height / 2
            left = triggerRect.left + scrollX - floatingRect.width - offset
            break
        case 'left-start':
            top = triggerRect.top + scrollY
            left = triggerRect.left + scrollX - floatingRect.width - offset
            break
        case 'left-end':
            top = triggerRect.bottom + scrollY - floatingRect.height
            left = triggerRect.left + scrollX - floatingRect.width - offset
            break
        case 'right':
            top =
                triggerRect.top +
                scrollY +
                triggerRect.height / 2 -
                floatingRect.height / 2
            left = triggerRect.right + scrollX + offset
            break
        case 'right-start':
            top = triggerRect.top + scrollY
            left = triggerRect.right + scrollX + offset
            break
        case 'right-end':
            top = triggerRect.bottom + scrollY - floatingRect.height
            left = triggerRect.right + scrollX + offset
            break
    }

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    if (
        left + floatingRect.width >
        viewportWidth + scrollX - viewportPadding
    ) {
        left = viewportWidth + scrollX - floatingRect.width - viewportPadding
    }
    if (left < scrollX + viewportPadding) {
        left = scrollX + viewportPadding
    }
    if (
        top + floatingRect.height >
        viewportHeight + scrollY - viewportPadding
    ) {
        top = viewportHeight + scrollY - floatingRect.height - viewportPadding
    }
    if (top < scrollY + viewportPadding) {
        top = scrollY + viewportPadding
    }

    return { top, left }
}
