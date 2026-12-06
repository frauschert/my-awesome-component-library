import React, { useCallback, useEffect, useState } from 'react'
import { GripIcon } from './DragHandle'

export type SortableItem = {
    id: string | number
    [key: string]: unknown
}

export type SortableListProps<T extends SortableItem> = {
    items: T[]
    onReorder: (items: T[]) => void
    renderItem: (item: T, index: number) => React.ReactNode
    className?: string
    disabled?: boolean
    showHandle?: boolean
}

export const SortableList = <T extends SortableItem>({
    items,
    onReorder,
    renderItem,
    className = '',
    disabled = false,
    showHandle = false,
}: SortableListProps<T>) => {
    const [localItems, setLocalItems] = useState(items)
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

    useEffect(() => {
        setLocalItems(items)
    }, [items])

    const handleDragStart = useCallback((index: number) => {
        setDraggedIndex(index)
    }, [])

    const handleDragEnd = useCallback(() => {
        setDraggedIndex(null)
        setDragOverIndex(null)
    }, [])

    const handleDragOver = useCallback(
        (e: React.DragEvent, index: number) => {
            if (disabled) return
            e.preventDefault()
            setDragOverIndex(index)
        },
        [disabled]
    )

    const handleDrop = useCallback(
        (e: React.DragEvent, dropIndex: number) => {
            if (disabled || draggedIndex === null) return
            e.preventDefault()

            const newItems = [...localItems]
            const [draggedItem] = newItems.splice(draggedIndex, 1)
            newItems.splice(dropIndex, 0, draggedItem)

            setLocalItems(newItems)
            onReorder(newItems)
            setDraggedIndex(null)
            setDragOverIndex(null)
        },
        [disabled, draggedIndex, localItems, onReorder]
    )

    const sortableClasses = [
        'sortable-list',
        className,
        disabled && 'sortable-list--disabled',
    ]
        .filter(Boolean)
        .join(' ')

    return (
        <div className={sortableClasses}>
            {localItems.map((item, index) => {
                const isDragging = draggedIndex === index
                const isOver = dragOverIndex === index

                const itemClasses = [
                    'sortable-list__item',
                    isDragging && 'sortable-list__item--dragging',
                    isOver && 'sortable-list__item--over',
                ]
                    .filter(Boolean)
                    .join(' ')

                return (
                    <div
                        key={item.id}
                        className={itemClasses}
                        draggable={!disabled}
                        onDragStart={() => handleDragStart(index)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={(e) => handleDrop(e, index)}
                    >
                        {showHandle && (
                            <div
                                className="sortable-list__handle"
                                aria-hidden="true"
                            >
                                <GripIcon />
                            </div>
                        )}
                        <div className="sortable-list__content">
                            {renderItem(item, index)}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}
