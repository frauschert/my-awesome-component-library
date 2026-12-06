import React, { useState, useRef } from 'react'
import { classNames } from '../../utility/classnames'
import { KanbanColumnView } from './KanbanColumnView'
import type {
    KanbanCard,
    KanbanColumn,
    KanbanDragState,
    KanbanProps,
} from './types'
import './kanban.scss'

export type { KanbanCard, KanbanColumn, KanbanProps }

export const Kanban: React.FC<KanbanProps> = ({
    columns,
    onCardMove,
    onCardClick,
    onColumnToggle,
    renderCard,
    renderColumnHeader,
    enableDragDrop = true,
    showCardCount = true,
    columnMinWidth = 280,
    className,
    style,
}) => {
    const [draggedCard, setDraggedCard] = useState<KanbanDragState | null>(null)
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null)
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
    const dragImageRef = useRef<HTMLDivElement>(null)

    const handleDragStart = (
        e: React.DragEvent,
        card: KanbanCard,
        columnId: string,
        cardIndex: number
    ) => {
        if (!enableDragDrop) return

        setDraggedCard({ cardId: card.id, columnId, cardIndex })

        if (dragImageRef.current) {
            e.dataTransfer.setDragImage(dragImageRef.current, 0, 0)
        }

        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/html', card.id)
    }

    const handleDragEnd = () => {
        setDraggedCard(null)
        setDragOverColumn(null)
        setDragOverIndex(null)
    }

    const handleDragOver = (
        e: React.DragEvent,
        columnId: string,
        index?: number
    ) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'

        setDragOverColumn(columnId)
        if (index !== undefined) {
            setDragOverIndex(index)
        }
    }

    const handleDrop = (
        e: React.DragEvent,
        toColumnId: string,
        dropIndex: number
    ) => {
        e.preventDefault()

        if (!draggedCard) return

        const {
            cardId,
            columnId: fromColumnId,
            cardIndex: fromIndex,
        } = draggedCard

        if (fromColumnId === toColumnId && fromIndex === dropIndex) {
            handleDragEnd()
            return
        }

        let newIndex = dropIndex
        if (fromColumnId === toColumnId && fromIndex < dropIndex) {
            newIndex = dropIndex - 1
        }

        onCardMove?.(cardId, fromColumnId, toColumnId, newIndex)
        handleDragEnd()
    }

    const handleColumnDragOver = (e: React.DragEvent, columnId: string) => {
        e.preventDefault()
        setDragOverColumn(columnId)

        const column = columns.find((col) => col.id === columnId)
        if (column) {
            setDragOverIndex(column.cards.length)
        }
    }

    const handleColumnDrop = (e: React.DragEvent, columnId: string) => {
        e.preventDefault()

        if (!draggedCard) return

        const column = columns.find((col) => col.id === columnId)
        if (!column) return

        handleDrop(e, columnId, column.cards.length)
    }

    return (
        <div className={classNames('kanban', className)} style={style}>
            <div className="kanban__board">
                {columns.map((column) => (
                    <KanbanColumnView
                        key={column.id}
                        column={column}
                        columnMinWidth={columnMinWidth}
                        showCardCount={showCardCount}
                        enableDragDrop={enableDragDrop}
                        draggedCard={draggedCard}
                        dragOverColumn={dragOverColumn}
                        dragOverIndex={dragOverIndex}
                        renderCard={renderCard}
                        renderColumnHeader={renderColumnHeader}
                        onColumnToggle={onColumnToggle}
                        onColumnDragOver={handleColumnDragOver}
                        onColumnDrop={handleColumnDrop}
                        onCardDragStart={handleDragStart}
                        onCardDragEnd={handleDragEnd}
                        onCardDragOver={handleDragOver}
                        onCardDrop={handleDrop}
                        onCardClick={onCardClick}
                    />
                ))}
            </div>

            <div
                ref={dragImageRef}
                className="kanban__drag-image"
                style={{ position: 'absolute', top: -1000, left: -1000 }}
            />
        </div>
    )
}

export default Kanban
