import { renderHook, act } from '@testing-library/react'
import useTimeoutFn from '../useTimeoutFn'

describe('useTimeoutFn', () => {
    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.useRealTimers()
    })

    it('runs callback after ms and updates isReady', () => {
        const fn = jest.fn()
        const { result } = renderHook(() => useTimeoutFn(fn, 250))

        expect(result.current[0]()).toBe(false)

        act(() => {
            jest.advanceTimersByTime(249)
        })
        expect(fn).not.toHaveBeenCalled()
        expect(result.current[0]()).toBe(false)

        act(() => {
            jest.advanceTimersByTime(1)
        })
        expect(fn).toHaveBeenCalledTimes(1)
        expect(result.current[0]()).toBe(true)
    })

    it('cancels pending timeout with clear() and restarts with set()', () => {
        const fn = jest.fn()
        const { result } = renderHook(() => useTimeoutFn(fn, 200))

        act(() => {
            jest.advanceTimersByTime(100)
            result.current[1]() // clear
        })
        expect(result.current[0]()).toBeNull()

        act(() => {
            jest.advanceTimersByTime(200)
        })
        expect(fn).not.toHaveBeenCalled()

        act(() => {
            result.current[2]() // set
        })
        expect(result.current[0]()).toBe(false)

        act(() => {
            jest.advanceTimersByTime(200)
        })
        expect(fn).toHaveBeenCalledTimes(1)
        expect(result.current[0]()).toBe(true)
    })

    it('does not reset the active timer when re-rendered with a new callback', () => {
        const fn1 = jest.fn()
        const fn2 = jest.fn()
        const { rerender } = renderHook(({ cb }) => useTimeoutFn(cb, 200), {
            initialProps: { cb: fn1 },
        })

        act(() => {
            jest.advanceTimersByTime(150)
        })

        rerender({ cb: fn2 })

        act(() => {
            jest.advanceTimersByTime(50)
        })
        expect(fn1).not.toHaveBeenCalled()
        expect(fn2).toHaveBeenCalledTimes(1)
    })
})
