import React, { useState, useRef, useCallback } from 'react'
import { useDragContext } from './DragContext'
import './DragDrop.scss'

export { DragDropProvider } from './DragContext'
export type { DragDropProviderProps } from './DragContext'
export { SortableList } from './SortableList'
export type { SortableItem, SortableListProps } from './SortableList'
export { DragHandle } from './DragHandle'
export type { DragHandleProps } from './DragHandle'

// Draggable Component
export type DraggableProps<T = unknown> = {
    children: React.ReactNode
    data: T
    index?: number
    disabled?: boolean
    handle?: boolean
    className?: string
    onDragStart?: (data: T, index?: number) => void
    onDragEnd?: (data: T, index?: number) => void
}

export const Draggable = <T = unknown,>({
    children,
    data,
    index,
    disabled = false,
    handle = false,
    className = '',
    onDragStart,
    onDragEnd,
}: DraggableProps<T>) => {
    const context = useDragContext<T>()
    const [isDragging, setIsDragging] = useState(false)
    const dragRef = useRef<HTMLDivElement>(null)

    const handleDragStart = useCallback(
        (e: React.DragEvent) => {
            if (disabled) return

            setIsDragging(true)
            context.setDraggedItem(data)
            context.setDraggedIndex(index ?? null)

            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', JSON.stringify(data))
            }

            onDragStart?.(data, index)
        },
        [data, index, disabled, context, onDragStart]
    )

    const handleDragEnd = useCallback(
        (_e: React.DragEvent) => {
            setIsDragging(false)
            onDragEnd?.(data, index)
        },
        [data, index, onDragEnd]
    )

    const draggableClasses = [
        'draggable',
        className,
        isDragging && 'draggable--dragging',
        disabled && 'draggable--disabled',
        handle && 'draggable--handle',
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div
            ref={dragRef}
            className={draggableClasses}
            draggable={!disabled && !handle}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            {children}
        </div>
    )
}

// Drop Zone Component
export type DropZoneProps<T = unknown> = {
    children: React.ReactNode
    onDrop: (data: T, index?: number) => void
    accept?: string[]
    id?: string
    className?: string
    disabled?: boolean
    showDropIndicator?: boolean
    style?: React.CSSProperties
}

export const DropZone = <T = unknown,>({
    children,
    onDrop,
    accept,
    id,
    className = '',
    disabled = false,
    showDropIndicator = true,
    style,
}: DropZoneProps<T>) => {
    const context = useDragContext<T>()
    const [isOver, setIsOver] = useState(false)
    const [canDrop, setCanDrop] = useState(true)

    const handleDragOver = useCallback(
        (e: React.DragEvent) => {
            if (disabled) return
            e.preventDefault()
            e.stopPropagation()
            if (e.dataTransfer) {
                e.dataTransfer.dropEffect = 'move'
            }
        },
        [disabled]
    )

    const handleDragEnter = useCallback(
        (e: React.DragEvent) => {
            if (disabled) return
            e.preventDefault()
            e.stopPropagation()
            setIsOver(true)

            if (accept && context.draggedItem) {
                const item = context.draggedItem as Record<string, unknown>
                const itemType = item.type as string
                setCanDrop(accept.includes(itemType))
            }
        },
        [disabled, accept, context.draggedItem]
    )

    const handleDragLeave = useCallback(
        (e: React.DragEvent) => {
            if (disabled) return
            e.preventDefault()
            e.stopPropagation()
            setIsOver(false)
        },
        [disabled]
    )

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            if (disabled || !canDrop) return
            e.preventDefault()
            e.stopPropagation()
            setIsOver(false)

            let data = context.draggedItem
            if (data == null) {
                const raw = e.dataTransfer?.getData('text/plain')
                if (!raw) return
                try {
                    data = JSON.parse(raw) as T
                } catch {
                    return
                }
            }

            onDrop(data, context.draggedIndex ?? undefined)
        },
        [disabled, canDrop, context.draggedItem, context.draggedIndex, onDrop]
    )

    const dropZoneClasses = [
        'drop-zone',
        className,
        isOver && 'drop-zone--over',
        isOver && !canDrop && 'drop-zone--reject',
        disabled && 'drop-zone--disabled',
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div
            className={dropZoneClasses}
            style={style}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            data-dropzone-id={id}
        >
            {children}
            {showDropIndicator && isOver && canDrop && (
                <div className="drop-zone__indicator">Drop here</div>
            )}
        </div>
    )
}
