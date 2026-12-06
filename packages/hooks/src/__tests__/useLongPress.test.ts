import { renderHook, act } from '@testing-library/react'
import useLongPress, { useLongPressHandlers } from '../useLongPress'

function createPointerEvent(
    type: string,
    pointerType: string = 'mouse'
): PointerEvent {
    const event = new Event(type, { bubbles: true }) as PointerEvent
    Object.defineProperty(event, 'pointerType', { value: pointerType })
    return event
}

describe('useLongPress', () => {
    let element: HTMLDivElement

    beforeEach(() => {
        jest.useFakeTimers()
        element = document.createElement('div')
        document.body.appendChild(element)
    })

    afterEach(() => {
        element.remove()
        jest.useRealTimers()
    })

    it('fires callback after delay when ref element is held', () => {
        const callback = jest.fn()
        const ref = { current: element }

        renderHook(() => useLongPress(ref, callback, 300))

        act(() => {
            element.dispatchEvent(createPointerEvent('pointerdown'))
            jest.advanceTimersByTime(299)
        })
        expect(callback).not.toHaveBeenCalled()

        act(() => {
            jest.advanceTimersByTime(1)
        })
        expect(callback).toHaveBeenCalledTimes(1)
    })

    it('cancels callback on pointerup or pointerleave before delay', () => {
        const callback = jest.fn()
        const ref = { current: element }

        renderHook(() => useLongPress(ref, callback, 300))

        act(() => {
            element.dispatchEvent(createPointerEvent('pointerdown'))
            jest.advanceTimersByTime(150)
            element.dispatchEvent(createPointerEvent('pointerup'))
            jest.advanceTimersByTime(300)
        })
        expect(callback).not.toHaveBeenCalled()

        act(() => {
            element.dispatchEvent(createPointerEvent('pointerdown'))
            jest.advanceTimersByTime(150)
            element.dispatchEvent(createPointerEvent('pointerleave'))
            jest.advanceTimersByTime(300)
        })
        expect(callback).not.toHaveBeenCalled()
    })

    it('respects pointer type filter and clears timer on unmount', () => {
        const callback = jest.fn()
        const ref = { current: element }

        const { unmount } = renderHook(() =>
            useLongPress(ref, callback, 300, 'mouse')
        )

        act(() => {
            element.dispatchEvent(createPointerEvent('pointerdown', 'touch'))
            jest.advanceTimersByTime(350)
        })
        expect(callback).not.toHaveBeenCalled()

        act(() => {
            element.dispatchEvent(createPointerEvent('pointerdown', 'mouse'))
            jest.advanceTimersByTime(100)
        })
        unmount()

        act(() => {
            jest.advanceTimersByTime(300)
        })
        expect(callback).not.toHaveBeenCalled()
    })

    it('supports useLongPressHandlers', () => {
        const callback = jest.fn()
        const { result } = renderHook(() =>
            useLongPressHandlers(callback, 200, 'mouse')
        )

        act(() => {
            result.current.onPointerDown(
                createPointerEvent('pointerdown', 'mouse')
            )
            jest.advanceTimersByTime(200)
        })
        expect(callback).toHaveBeenCalledTimes(1)

        act(() => {
            result.current.onPointerDown(
                createPointerEvent('pointerdown', 'mouse')
            )
            jest.advanceTimersByTime(100)
            result.current.onPointerUp()
            jest.advanceTimersByTime(200)
        })
        expect(callback).toHaveBeenCalledTimes(1)
    })
})
