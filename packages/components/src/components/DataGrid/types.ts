import React from 'react'

export type DataGridColumnPinning = 'left' | 'right' | 'none'

export type DataGridSortBy = {
    columnId: string
    direction: 'asc' | 'desc'
}

export interface DataGridColumn<T> {
    /** Unique identifier for the column */
    id: string
    /** Header text or element */
    header: string | React.ReactNode
    /** Accessor function or key */
    accessor: keyof T | ((row: T) => unknown)
    /** Column width (pixels) */
    width?: number
    /** Minimum width (pixels) */
    minWidth?: number
    /** Maximum width (pixels) */
    maxWidth?: number
    /** Whether column is resizable */
    resizable?: boolean
    /** Whether column is sortable */
    sortable?: boolean
    /** Custom cell renderer */
    cell?: (value: unknown, row: T, rowIndex: number) => React.ReactNode
    /** Text alignment */
    align?: 'left' | 'center' | 'right'
    /** Column pinning */
    pinned?: DataGridColumnPinning
    /** Whether column is visible */
    visible?: boolean
    /** Whether column is editable */
    editable?: boolean
}

export interface DataGridProps<T> {
    /** Data rows */
    data: T[]
    /** Column definitions */
    columns: DataGridColumn<T>[]
    /** Row key accessor */
    getRowId?: (row: T, index: number) => string | number
    /** Enable virtual scrolling */
    virtualScroll?: boolean
    /** Row height for virtual scrolling */
    rowHeight?: number
    /** Enable column resizing */
    resizable?: boolean
    /** Enable column reordering */
    reorderable?: boolean
    /** Enable sorting */
    sortable?: boolean
    /** Sort state */
    sortBy?: DataGridSortBy
    /** Sort change handler */
    onSortChange?: (sortBy: DataGridSortBy | null) => void
    /** Column resize handler */
    onColumnResize?: (columnId: string, width: number) => void
    /** Column reorder handler */
    onColumnReorder?: (columnIds: string[]) => void
    /** Cell edit handler */
    onCellEdit?: (
        rowId: string | number,
        columnId: string,
        value: unknown
    ) => void
    /** Container height */
    height?: number | string
    /** Sticky header */
    stickyHeader?: boolean
    /** Striped rows */
    striped?: boolean
    /** Show borders */
    bordered?: boolean
    /** Custom className */
    className?: string
    /** Loading state */
    loading?: boolean
    /** Empty state message */
    emptyMessage?: string
}
