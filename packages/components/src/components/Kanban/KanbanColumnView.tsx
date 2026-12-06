import React from 'react'
import { classNames } from '../../utility/classnames'
import type { KanbanCard, KanbanColumn, KanbanDragState } from './types'

const PRIORITY_COLORS: Record<NonNullable<KanbanCard['priority']>, string> = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981',
}

const DefaultKanbanCard: React.FC<{ card: KanbanCard }> = ({ card }) => (
    <div className="kanban__card-content">
        <div className="kanban__card-header">
            <h4 className="kanban__card-title">{card.title}</h4>
            {card.priority && (
                <span
                    className={classNames(
                        'kanban__card-priority',
                        `kanban__card-priority--${card.priority}`
                    )}
                    style={{
                        backgroundColor: PRIORITY_COLORS[card.priority],
                    }}
                />
            )}
        </div>
        {card.description && (
            <p className="kanban__card-description">{card.description}</p>
        )}
        {card.tags && card.tags.length > 0 && (
            <div className="kanban__card-tags">
                {card.tags.map((tag, idx) => (
                    <span key={idx} className="kanban__card-tag">
                        {tag}
                    </span>
                ))}
            </div>
        )}
        {(card.assignee || card.dueDate) && (
            <div className="kanban__card-footer">
                {card.assignee && (
                    <div className="kanban__card-assignee" title={card.assignee}>
                        {card.assignee.charAt(0).toUpperCase()}
                    </div>
                )}
                {card.dueDate && (
                    <span className="kanban__card-due-date">
                        {card.dueDate}
                    </span>
                )}
            </div>
        )}
    </div>
)

const DefaultColumnHeader: React.FC<{
    column: KanbanColumn
    showCardCount: boolean
}> = ({ column, showCardCount }) => (
    <>
        <div className="kanban__column-title-wrapper">
            <h3 className="kanban__column-title">{column.title}</h3>
            {showCardCount && (
                <span className="kanban__column-count">
                    {column.cards.length}
                </span>
            )}
        </div>
        {column.maxCards && (
            <span className="kanban__column-max">/ {column.maxCards}</span>
        )}
    </>
)

interface KanbanColumnViewProps {
    column: KanbanColumn
    columnMinWidth: number
    showCardCount: boolean
    enableDragDrop: boolean
    draggedCard: KanbanDragState | null
    dragOverColumn: string | null
    dragOverIndex: number | null
    renderCard?: (card: KanbanCard, columnId: string) => React.ReactNode
    renderColumnHeader?: (column: KanbanColumn) => React.ReactNode
    onColumnToggle?: (columnId: string, collapsed: boolean) => void
    onColumnDragOver: (e: React.DragEvent, columnId: string) => void
    onColumnDrop: (e: React.DragEvent, columnId: string) => void
    onCardDragStart: (
        e: React.DragEvent,
        card: KanbanCard,
        columnId: string,
        cardIndex: number
    ) => void
    onCardDragEnd: () => void
    onCardDragOver: (
        e: React.DragEvent,
        columnId: string,
        index: number
    ) => void
    onCardDrop: (
        e: React.DragEvent,
        toColumnId: string,
        dropIndex: number
    ) => void
    onCardClick?: (card: KanbanCard, columnId: string) => void
}

export const KanbanColumnView: React.FC<KanbanColumnViewProps> = ({
    column,
    columnMinWidth,
    showCardCount,
    enableDragDrop,
    draggedCard,
    dragOverColumn,
    dragOverIndex,
    renderCard,
    renderColumnHeader,
    onColumnToggle,
    onColumnDragOver,
    onColumnDrop,
    onCardDragStart,
    onCardDragEnd,
    onCardDragOver,
    onCardDrop,
    onCardClick,
}) => {
    const isCollapsed = column.collapsed
    const isDragOver = dragOverColumn === column.id
    const isMaxed =
        column.maxCards && column.cards.length >= column.maxCards

    const columnClasses = classNames(
        'kanban__column',
        isCollapsed && 'kanban__column--collapsed',
        isDragOver && 'kanban__column--drag-over',
        isMaxed && 'kanban__column--maxed'
    )

    return (
        <div
            className={columnClasses}
            style={{
                minWidth: isCollapsed ? 'auto' : columnMinWidth,
                borderTopColor: column.color,
            }}
            onDragOver={(e) => onColumnDragOver(e, column.id)}
            onDrop={(e) => onColumnDrop(e, column.id)}
        >
            <div className="kanban__column-header">
                <button
                    type="button"
                    className="kanban__column-toggle"
                    onClick={() => onColumnToggle?.(column.id, !isCollapsed)}
                    aria-label={
                        isCollapsed ? 'Expand column' : 'Collapse column'
                    }
                    aria-expanded={!isCollapsed}
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                    >
                        <path
                            d="M6 4L10 8L6 12"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
                {renderColumnHeader ? (
                    renderColumnHeader(column)
                ) : (
                    <DefaultColumnHeader
                        column={column}
                        showCardCount={showCardCount}
                    />
                )}
            </div>

            {!isCollapsed && (
                <div className="kanban__column-content">
                    {column.cards.map((card, index) => {
                        const isDragging =
                            draggedCard?.cardId === card.id &&
                            draggedCard?.columnId === column.id
                        const showDropIndicator =
                            isDragOver &&
                            dragOverIndex === index &&
                            !(
                                draggedCard?.columnId === column.id &&
                                draggedCard?.cardIndex === index
                            )

                        return (
                            <React.Fragment key={card.id}>
                                {showDropIndicator && (
                                    <div className="kanban__drop-indicator" />
                                )}
                                <div
                                    className={classNames(
                                        'kanban__card',
                                        isDragging && 'kanban__card--dragging'
                                    )}
                                    draggable={enableDragDrop}
                                    onDragStart={(e) =>
                                        onCardDragStart(
                                            e,
                                            card,
                                            column.id,
                                            index
                                        )
                                    }
                                    onDragEnd={onCardDragEnd}
                                    onDragOver={(e) =>
                                        onCardDragOver(e, column.id, index)
                                    }
                                    onDrop={(e) =>
                                        onCardDrop(e, column.id, index)
                                    }
                                    onClick={() =>
                                        onCardClick?.(card, column.id)
                                    }
                                >
                                    {renderCard ? (
                                        renderCard(card, column.id)
                                    ) : (
                                        <DefaultKanbanCard card={card} />
                                    )}
                                </div>
                            </React.Fragment>
                        )
                    })}
                    {isDragOver && dragOverIndex === column.cards.length && (
                        <div className="kanban__drop-indicator" />
                    )}
                    {column.cards.length === 0 && (
                        <div className="kanban__column-empty">
                            Drop cards here
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
