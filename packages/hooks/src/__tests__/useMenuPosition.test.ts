import { renderHook } from '@testing-library/react'
import { useMenuPosition } from '../useMenuPosition'

describe('useMenuPosition', () => {
    const originalInnerWidth = window.innerWidth
    const originalInnerHeight = window.innerHeight

    beforeEach(() => {
        Object.defineProperty(window, 'innerWidth', {
            configurable: true,
            value: 1024,
        })
        Object.defineProperty(window, 'innerHeight', {
            configurable: true,
            value: 768,
        })
    })

    afterEach(() => {
        Object.defineProperty(window, 'innerWidth', {
            configurable: true,
            value: originalInnerWidth,
        })
        Object.defineProperty(window, 'innerHeight', {
            configurable: true,
            value: originalInnerHeight,
        })
    })

    it('returns empty object when triggerRef.current is null', () => {
        const ref = { current: null as HTMLButtonElement | null }
        const { result } = renderHook(() => useMenuPosition(ref))

        expect(result.current()).toEqual({})
    })

    it('computes coordinates for bottom, top, left, and right placements', () => {
        const button = document.createElement('button')
        button.getBoundingClientRect = jest.fn(
            () =>
                ({
                    top: 100,
                    right: 220,
                    bottom: 140,
                    left: 120,
                    width: 100,
                    height: 40,
                    x: 120,
                    y: 100,
                    toJSON: () => ({}),
                } as DOMRect)
        )
        const ref = { current: button }

        const { result: bottomHook } = renderHook(() =>
            useMenuPosition(ref, 'bottom', 8)
        )
        expect(bottomHook.current()).toEqual({ top: 148, left: 120 })

        const { result: topHook } = renderHook(() =>
            useMenuPosition(ref, 'top', 8)
        )
        expect(topHook.current()).toEqual({ bottom: 676, left: 120 })

        const { result: leftHook } = renderHook(() =>
            useMenuPosition(ref, 'left', 8)
        )
        expect(leftHook.current()).toEqual({ top: 100, right: 912 })

        const { result: rightHook } = renderHook(() =>
            useMenuPosition(ref, 'right', 8)
        )
        expect(rightHook.current()).toEqual({ top: 100, left: 228 })
    })
})
