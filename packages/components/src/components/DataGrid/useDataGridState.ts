import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react'
import type { DataGridColumn, DataGridSortBy } from './types'

export function getDataGridCellValue<T extends Record<string, unknown>>(
    row: T,
    column: DataGridColumn<T>
): unknown {
    if (typeof column.accessor === 'function') {
        return column.accessor(row)
    }
    return row[column.accessor]
}

interface UseDataGridStateOptions<T extends Record<string, unknown>> {
    data: T[]
    initialColumns: DataGridColumn<T>[]
    virtualScroll: boolean
    rowHeight: number
    height: number | string
    resizable: boolean
    reorderable: boolean
    sortable: boolean
    sortBy?: DataGridSortBy
    onSortChange?: (sortBy: DataGridSortBy | null) => void
    onColumnResize?: (columnId: string, width: number) => void
    onColumnReorder?: (columnIds: string[]) => void
}

export function useDataGridState<T extends Record<string, unknown>>({
    data,
    initialColumns,
    virtualScroll,
    rowHeight,
    height,
    resizable,
    reorderable,
    sortable,
    sortBy,
    onSortChange,
    onColumnResize,
    onColumnReorder,
}: UseDataGridStateOptions<T>) {
    const [columns, setColumns] = useState(initialColumns)
    const [columnWidths, setColumnWidths] = useState<Record<string, number>>({})
    const [resizingColumn, setResizingColumn] = useState<string | null>(null)
    const [draggedColumn, setDraggedColumn] = useState<string | null>(null)
    const [scrollTop, setScrollTop] = useState(0)
    const [internalSortBy, setInternalSortBy] = useState<DataGridSortBy | null>(
        null
    )

    const resizeStartX = useRef<number>(0)
    const resizeStartWidth = useRef<number>(0)

    const activeSortBy = sortBy !== undefined ? sortBy : internalSortBy

    const visibleColumns = useMemo(
        () => columns.filter((col) => col.visible !== false),
        [columns]
    )

    const { leftColumns, centerColumns, rightColumns } = useMemo(() => {
        const left = visibleColumns.filter((col) => col.pinned === 'left')
        const right = visibleColumns.filter((col) => col.pinned === 'right')
        const center = visibleColumns.filter(
            (col) => !col.pinned || col.pinned === 'none'
        )
        return { leftColumns: left, centerColumns: center, rightColumns: right }
    }, [visibleColumns])

    const sortedData = useMemo(() => {
        if (!activeSortBy) return data

        const column = columns.find((col) => col.id === activeSortBy.columnId)
        if (!column) return data

        return [...data].sort((a, b) => {
            const aValue = getDataGridCellValue(a, column)
            const bValue = getDataGridCellValue(b, column)

            if (aValue === bValue) return 0

            const comparison =
                (aValue as string | number) > (bValue as string | number)
                    ? 1
                    : -1
            return activeSortBy.direction === 'asc' ? comparison : -comparison
        })
    }, [data, activeSortBy, columns])

    const visibleRowCount = virtualScroll
        ? Math.ceil((typeof height === 'number' ? height : 600) / rowHeight) + 1
        : sortedData.length

    const startIndex = virtualScroll ? Math.floor(scrollTop / rowHeight) : 0
    const endIndex = Math.min(startIndex + visibleRowCount, sortedData.length)
    const visibleData = sortedData.slice(startIndex, endIndex)
    const totalHeight = sortedData.length * rowHeight
    const offsetY = startIndex * rowHeight

    const handleSort = (columnId: string) => {
        if (!sortable) return

        const column = columns.find((col) => col.id === columnId)
        if (!column?.sortable) return

        let newSortBy: DataGridSortBy | null = null

        if (!activeSortBy || activeSortBy.columnId !== columnId) {
            newSortBy = { columnId, direction: 'asc' }
        } else if (activeSortBy.direction === 'asc') {
            newSortBy = { columnId, direction: 'desc' }
        }

        if (onSortChange) {
            onSortChange(newSortBy)
        } else {
            setInternalSortBy(newSortBy)
        }
    }

    const handleResizeStart = (columnId: string, e: React.MouseEvent) => {
        if (!resizable) return

        e.preventDefault()
        setResizingColumn(columnId)

        const column = columns.find((col) => col.id === columnId)
        resizeStartX.current = e.clientX
        resizeStartWidth.current =
            columnWidths[columnId] || column?.width || 150
    }

    const handleResizeMove = useCallback(
        (e: MouseEvent) => {
            if (!resizingColumn) return

            const delta = e.clientX - resizeStartX.current
            const newWidth = Math.max(50, resizeStartWidth.current + delta)

            setColumnWidths((prev) => ({ ...prev, [resizingColumn]: newWidth }))
            onColumnResize?.(resizingColumn, newWidth)
        },
        [resizingColumn, onColumnResize]
    )

    const handleResizeEnd = useCallback(() => {
        setResizingColumn(null)
    }, [])

    useEffect(() => {
        if (!resizingColumn) return
        document.addEventListener('mousemove', handleResizeMove)
        document.addEventListener('mouseup', handleResizeEnd)
        return () => {
            document.removeEventListener('mousemove', handleResizeMove)
            document.removeEventListener('mouseup', handleResizeEnd)
        }
    }, [resizingColumn, handleResizeMove, handleResizeEnd])

    const handleDragStart = (columnId: string) => {
        if (!reorderable) return
        setDraggedColumn(columnId)
    }

    const handleDragOver = (e: React.DragEvent, columnId: string) => {
        e.preventDefault()
        if (!draggedColumn || draggedColumn === columnId) return

        const newColumns = [...columns]
        const draggedIndex = newColumns.findIndex(
            (col) => col.id === draggedColumn
        )
        const targetIndex = newColumns.findIndex((col) => col.id === columnId)

        const [draggedItem] = newColumns.splice(draggedIndex, 1)
        newColumns.splice(targetIndex, 0, draggedItem)

        setColumns(newColumns)
        onColumnReorder?.(newColumns.map((col) => col.id))
    }

    const handleDragEnd = () => {
        setDraggedColumn(null)
    }

    return {
        columnWidths,
        resizingColumn,
        activeSortBy,
        leftColumns,
        centerColumns,
        rightColumns,
        sortedData,
        visibleData,
        startIndex,
        totalHeight,
        offsetY,
        setScrollTop,
        handleSort,
        handleResizeStart,
        handleDragStart,
        handleDragOver,
        handleDragEnd,
    }
}
