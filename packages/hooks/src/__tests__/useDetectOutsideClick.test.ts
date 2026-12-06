import { renderHook, act } from '@testing-library/react'
import useDetectOutsideClick from '../useDetectOutsideClick'

describe('useDetectOutsideClick', () => {
    let container: HTMLDivElement
    let inside: HTMLButtonElement
    let outside: HTMLButtonElement

    beforeEach(() => {
        container = document.createElement('div')
        inside = document.createElement('button')
        outside = document.createElement('button')
        container.appendChild(inside)
        document.body.appendChild(container)
        document.body.appendChild(outside)
    })

    afterEach(() => {
        container.remove()
        outside.remove()
    })

    it('respects initialState and supports manual toggling', () => {
        const ref = { current: container }
        const { result } = renderHook(() => useDetectOutsideClick(ref, true))

        expect(result.current[0]).toBe(true)

        act(() => {
            result.current[1](false)
        })
        expect(result.current[0]).toBe(false)

        act(() => {
            result.current[1](true)
        })
        expect(result.current[0]).toBe(true)
    })

    it('sets state to false on pointerdown outside when active', () => {
        const ref = { current: container }
        const { result } = renderHook(() => useDetectOutsideClick(ref, true))

        act(() => {
            outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        })

        expect(result.current[0]).toBe(false)
    })

    it('keeps state true on pointerdown inside', () => {
        const ref = { current: container }
        const { result } = renderHook(() => useDetectOutsideClick(ref, true))

        act(() => {
            inside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        })

        expect(result.current[0]).toBe(true)
    })
})
