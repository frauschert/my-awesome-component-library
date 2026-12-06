import type React from 'react'
import { renderHook, act } from '@testing-library/react'
import useFileUpload from '../useFileUpload'

function createDragEvent(fileCount: number): React.DragEvent<HTMLDivElement> {
    const files = Array.from({ length: fileCount }, (_, idx) => {
        return new File(['content'], `file-${idx}.txt`, { type: 'text/plain' })
    })
    const fileList = {
        ...files,
        length: files.length,
        item: (i: number) => files[i] ?? null,
    } as unknown as FileList

    return {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
        dataTransfer: {
            items: Array.from({ length: fileCount }),
            files: fileList,
        },
    } as unknown as React.DragEvent<HTMLDivElement>
}

describe('useFileUpload', () => {
    it('starts with dragging false and files null', () => {
        const { result } = renderHook(() => useFileUpload())
        expect(result.current.dragging).toBe(false)
        expect(result.current.files).toBeNull()
    })

    it('handles nested dragenter and dragleave events properly', () => {
        const { result } = renderHook(() => useFileUpload())

        act(() => {
            result.current.onDragEnter(createDragEvent(1))
        })
        expect(result.current.dragging).toBe(true)

        // Nested child enter then child leave should keep dragging true
        act(() => {
            result.current.onDragEnter(createDragEvent(1))
        })
        act(() => {
            result.current.onDragLeave(createDragEvent(1))
        })
        expect(result.current.dragging).toBe(true)

        // Outermost leave resets dragging to false
        act(() => {
            result.current.onDragLeave(createDragEvent(1))
        })
        expect(result.current.dragging).toBe(false)
    })

    it('sets files and clears dragging on drop', () => {
        const { result } = renderHook(() => useFileUpload())

        act(() => {
            result.current.onDragEnter(createDragEvent(2))
        })
        expect(result.current.dragging).toBe(true)

        const dropEvent = createDragEvent(2)
        act(() => {
            result.current.onDrop(dropEvent)
        })

        expect(result.current.dragging).toBe(false)
        expect(result.current.files?.length).toBe(2)
    })

    it('updates files on input change and clicks input on select', () => {
        const { result } = renderHook(() => useFileUpload())

        const input = document.createElement('input')
        const clickSpy = jest.spyOn(input, 'click').mockImplementation(() => {})
        result.current.fileUploaderInputRef.current = input

        act(() => {
            result.current.onSelectFileClick()
        })
        expect(clickSpy).toHaveBeenCalledTimes(1)

        const file = new File(['hello'], 'doc.txt', { type: 'text/plain' })
        const fileList = {
            0: file,
            length: 1,
            item: () => file,
        } as unknown as FileList

        act(() => {
            result.current.onFileChanged({
                target: { files: fileList },
            } as React.ChangeEvent<HTMLInputElement>)
        })

        expect(result.current.files).toBe(fileList)
    })
})
