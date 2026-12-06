import React from 'react'

export interface KanbanCard {
    id: string
    title: string
    description?: string
    tags?: string[]
    assignee?: string
    priority?: 'low' | 'medium' | 'high'
    dueDate?: string
    metadata?: Record<string, unknown>
}

export interface KanbanColumn {
    id: string
    title: string
    cards: KanbanCard[]
    color?: string
    maxCards?: number
    collapsed?: boolean
}

export interface KanbanProps {
    /** Columns with cards */
    columns: KanbanColumn[]
    /** Callback when a card is moved */
    onCardMove?: (
        cardId: string,
        fromColumnId: string,
        toColumnId: string,
        newIndex: number
    ) => void
    /** Callback when a card is clicked */
    onCardClick?: (card: KanbanCard, columnId: string) => void
    /** Callback when column is collapsed/expanded */
    onColumnToggle?: (columnId: string, collapsed: boolean) => void
    /** Custom card renderer */
    renderCard?: (card: KanbanCard, columnId: string) => React.ReactNode
    /** Custom column header renderer */
    renderColumnHeader?: (column: KanbanColumn) => React.ReactNode
    /** Enable drag and drop */
    enableDragDrop?: boolean
    /** Show card count in column header */
    showCardCount?: boolean
    /** Column minimum width */
    columnMinWidth?: number
    /** Additional CSS class */
    className?: string
    /** Additional styles */
    style?: React.CSSProperties
}

export interface KanbanDragState {
    cardId: string
    columnId: string
    cardIndex: number
}
