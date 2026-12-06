import { renderHook, act, waitFor } from '@testing-library/react'
import { useFetch } from '../useFetch'

describe('useFetch', () => {
    const originalFetch = global.fetch

    beforeEach(() => {
        global.fetch = jest.fn()
    })

    afterEach(() => {
        global.fetch = originalFetch
        jest.restoreAllMocks()
    })

    it('resolves JSON payload when response.ok is true', async () => {
        const payload = { id: 1, name: 'Test' }
        ;(global.fetch as jest.Mock).mockResolvedValue({
            ok: true,
            json: jest.fn().mockResolvedValue(payload),
        })

        const { result } = renderHook(() =>
            useFetch<{ id: number; name: string }>('https://example.com/data')
        )

        await waitFor(() => {
            expect(result.current.isSuccess).toBe(true)
        })

        expect(result.current.data).toEqual(payload)
        expect(result.current.error).toBeUndefined()
        expect(result.current.isError).toBe(false)
    })

    it('captures error when response.ok is false', async () => {
        ;(global.fetch as jest.Mock).mockResolvedValue({
            ok: false,
            status: 404,
            statusText: 'Not Found',
        })

        const { result } = renderHook(() =>
            useFetch('https://example.com/missing')
        )

        await waitFor(() => {
            expect(result.current.isError).toBe(true)
        })

        expect(result.current.isSuccess).toBe(false)
        expect(result.current.error).toBeInstanceOf(Error)
        expect(result.current.error?.message).toContain('404 - Not Found')
    })

    it('aborts previous signal on reload and cancel', async () => {
        const signals: AbortSignal[] = []
        ;(global.fetch as jest.Mock).mockImplementation(
            (_url: string, init?: RequestInit) => {
                if (init?.signal) {
                    signals.push(init.signal)
                }
                return Promise.resolve({
                    ok: true,
                    json: jest.fn().mockResolvedValue({ ok: true }),
                })
            }
        )

        const { result } = renderHook(() => useFetch('https://example.com/api'))

        await waitFor(() => {
            expect(signals.length).toBeGreaterThanOrEqual(1)
        })

        const firstSignal = signals[0]
        expect(firstSignal.aborted).toBe(false)

        await act(async () => {
            await result.current.reload()
        })

        expect(firstSignal.aborted).toBe(true)
        expect(signals.length).toBeGreaterThanOrEqual(2)

        const secondSignal = signals[signals.length - 1]
        act(() => {
            result.current.cancel()
        })
        expect(secondSignal.aborted).toBe(true)
    })

    it('aborts active request on unmount', async () => {
        let capturedSignal: AbortSignal | undefined
        ;(global.fetch as jest.Mock).mockImplementation(
            (_url: string, init?: RequestInit) => {
                capturedSignal = init?.signal
                return Promise.resolve({
                    ok: true,
                    json: jest.fn().mockResolvedValue({}),
                })
            }
        )

        const { unmount } = renderHook(() =>
            useFetch('https://example.com/unmount')
        )

        await waitFor(() => {
            expect(capturedSignal).toBeDefined()
        })

        unmount()
        expect(capturedSignal?.aborted).toBe(true)
    })
})
