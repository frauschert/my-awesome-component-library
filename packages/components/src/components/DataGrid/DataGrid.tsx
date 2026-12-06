import React, { useRef, useEffect } from 'react'
import { classNames } from '../../utility/classnames'
import { DataGridRow } from './DataGridRow'
import { useDataGridState } from './useDataGridState'
import type {
    DataGridColumn,
    DataGridColumnPinning,
    DataGridProps,
} from './types'
import './DataGrid.scss'

export type { DataGridColumn, DataGridColumnPinning, DataGridProps }

function DataGrid<T extends Record<string, unknown>>({
    data,
    columns: initialColumns,
    getRowId = (_, index) => index,
    virtualScroll = false,
    rowHeight = 48,
    resizable = true,
    reorderable = true,
    sortable = true,
    sortBy,
    onSortChange,
    onColumnResize,
    onColumnReorder,
    onCellEdit: _onCellEdit,
    height = 600,
    stickyHeader = true,
    striped = true,
    bordered = false,
    className,
    loading = false,
    emptyMessage = 'No data available',
}: DataGridProps<T>) {
    const containerRef = useRef<HTMLDivElement>(null)
    const headerRef = useRef<HTMLDivElement>(null)
    const bodyRef = useRef<HTMLDivElement>(null)

    const {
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
    } = useDataGridState({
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
    })

    // Sync scrollbar width to header padding
    useEffect(() => {
        const updateScrollbarWidth = () => {
            if (bodyRef.current && headerRef.current) {
                const scrollbarWidth =
                    bodyRef.current.offsetWidth - bodyRef.current.clientWidth
                headerRef.current.style.paddingRight = `${scrollbarWidth}px`
            }
        }

        updateScrollbarWidth()
        window.addEventListener('resize', updateScrollbarWidth)
        return () => window.removeEventListener('resize', updateScrollbarWidth)
    }, [sortedData.length, height])

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const target = e.currentTarget
        if (virtualScroll) {
            setScrollTop(target.scrollTop)
        }
        if (headerRef.current) {
            headerRef.current.scrollLeft = target.scrollLeft
        }
    }

    const renderColumnGroup = (
        cols: DataGridColumn<T>[],
        isPinned: boolean = false
    ) =>
        cols.map((column) => {
            const width = columnWidths[column.id] || column.width || 150
            const sortDirection =
                activeSortBy?.columnId === column.id
                    ? activeSortBy.direction
                    : undefined

            return (
                <div
                    key={column.id}
                    className={classNames('datagrid__column', {
                        'datagrid__column--pinned': isPinned,
                        'datagrid__column--resizing':
                            resizingColumn === column.id,
                    })}
                    style={{
                        width,
                        minWidth: column.minWidth,
                        maxWidth: column.maxWidth,
                    }}
                >
                    <div
                        role="columnheader"
                        aria-sort={
                            sortDirection
                                ? sortDirection === 'asc'
                                    ? 'ascending'
                                    : 'descending'
                                : undefined
                        }
                        className={classNames('datagrid__header-cell', {
                            'datagrid__header-cell--sortable':
                                column.sortable && sortable,
                            'datagrid__header-cell--sorted': !!sortDirection,
                        })}
                        onClick={() => handleSort(column.id)}
                        draggable={reorderable}
                        onDragStart={() => handleDragStart(column.id)}
                        onDragOver={(e) => handleDragOver(e, column.id)}
                        onDragEnd={handleDragEnd}
                    >
                        <span className="datagrid__header-text">
                            {column.header}
                        </span>
                        {sortDirection && (
                            <span className="datagrid__sort-icon">
                                {sortDirection === 'asc' ? '↑' : '↓'}
                            </span>
                        )}
                    </div>
                    {column.resizable !== false && resizable && (
                        <div
                            className="datagrid__resize-handle"
                            onMouseDown={(e) => handleResizeStart(column.id, e)}
                        />
                    )}
                </div>
            )
        })

    return (
        <div
            ref={containerRef}
            role="table"
            className={classNames('datagrid', className, {
                'datagrid--bordered': bordered,
                'datagrid--striped': striped,
            })}
            style={{ height }}
        >
            <div
                ref={headerRef}
                className={classNames('datagrid__header', {
                    'datagrid__header--sticky': stickyHeader,
                })}
            >
                <div className="datagrid__header-row" role="row">
                    {leftColumns.length > 0 && (
                        <div className="datagrid__pinned-left">
                            {renderColumnGroup(leftColumns, true)}
                        </div>
                    )}
                    <div className="datagrid__center">
                        {renderColumnGroup(centerColumns)}
                    </div>
                    {rightColumns.length > 0 && (
                        <div className="datagrid__pinned-right">
                            {renderColumnGroup(rightColumns, true)}
                        </div>
                    )}
                </div>
            </div>

            <div
                ref={bodyRef}
                className="datagrid__body"
                onScroll={handleScroll}
            >
                {loading ? (
                    <div className="datagrid__loading">Loading...</div>
                ) : sortedData.length === 0 ? (
                    <div className="datagrid__empty">{emptyMessage}</div>
                ) : (
                    <div
                        className="datagrid__viewport"
                        style={
                            virtualScroll ? { height: totalHeight } : undefined
                        }
                    >
                        <div
                            className="datagrid__rows"
                            style={
                                virtualScroll
                                    ? { transform: `translateY(${offsetY}px)` }
                                    : undefined
                            }
                        >
                            {visibleData.map((row, index) => {
                                const absoluteIndex = startIndex + index
                                const rowId = getRowId(row, absoluteIndex)
                                return (
                                    <DataGridRow
                                        key={rowId}
                                        row={row}
                                        rowId={rowId}
                                        rowIndex={absoluteIndex}
                                        leftColumns={leftColumns}
                                        centerColumns={centerColumns}
                                        rightColumns={rightColumns}
                                        columnWidths={columnWidths}
                                        virtualScroll={virtualScroll}
                                        rowHeight={rowHeight}
                                    />
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default DataGrid
