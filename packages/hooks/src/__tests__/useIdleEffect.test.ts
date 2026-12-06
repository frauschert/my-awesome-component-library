import { renderHook, act } from '@testing-library/react'
import useIdleEffect from '../useIdleEffect'

describe('useIdleEffect', () => {
    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.useRealTimers()
    })

    it('invokes callback ms after pointermove activity', () => {
        const callback = jest.fn()
        renderHook(() => useIdleEffect(callback, 500))

        act(() => {
            window.dispatchEvent(new Event('pointermove'))
            jest.advanceTimersByTime(499)
        })
        expect(callback).not.toHaveBeenCalled()

        act(() => {
            jest.advanceTimersByTime(1)
        })
        expect(callback).toHaveBeenCalledTimes(1)
    })

    it('resets timer on window pointermove and keypress events', () => {
        const callback = jest.fn()
        renderHook(() => useIdleEffect(callback, 500))

        act(() => {
            jest.advanceTimersByTime(300)
            window.dispatchEvent(new Event('pointermove'))
        })

        act(() => {
            jest.advanceTimersByTime(300)
        })
        expect(callback).not.toHaveBeenCalled()

        act(() => {
            window.dispatchEvent(new KeyboardEvent('keypress', { key: 'a' }))
            jest.advanceTimersByTime(300)
        })
        expect(callback).not.toHaveBeenCalled()

        act(() => {
            jest.advanceTimersByTime(200)
        })
        expect(callback).toHaveBeenCalledTimes(1)
    })
})
