import { renderHook, act } from '@testing-library/react'
import useClickOutside from '../useClickOutside'

describe('useClickOutside', () => {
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

    it('calls callback on pointerdown outside ref element', () => {
        const callback = jest.fn()
        const ref = { current: container }

        renderHook(() => useClickOutside(ref, callback))

        act(() => {
            outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        })

        expect(callback).toHaveBeenCalledTimes(1)
    })

    it('does not call callback on pointerdown inside ref element', () => {
        const callback = jest.fn()
        const ref = { current: container }

        renderHook(() => useClickOutside(ref, callback))

        act(() => {
            inside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        })

        expect(callback).not.toHaveBeenCalled()
    })

    it('handles null ref gracefully without calling callback', () => {
        const callback = jest.fn()
        const ref = { current: null as HTMLDivElement | null }

        renderHook(() => useClickOutside(ref, callback))

        act(() => {
            outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        })

        expect(callback).not.toHaveBeenCalled()
    })
})
