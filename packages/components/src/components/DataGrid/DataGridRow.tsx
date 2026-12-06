import React from 'react'
import type { DataGridColumn } from './types'
import { getDataGridCellValue } from './useDataGridState'

interface DataGridRowProps<T extends Record<string, unknown>> {
    row: T
    rowId: string | number
    rowIndex: number
    leftColumns: DataGridColumn<T>[]
    centerColumns: DataGridColumn<T>[]
    rightColumns: DataGridColumn<T>[]
    columnWidths: Record<string, number>
    virtualScroll: boolean
    rowHeight: number
}

function renderCellContent<T extends Record<string, unknown>>(
    row: T,
    column: DataGridColumn<T>,
    rowIndex: number
): React.ReactNode {
    const value = getDataGridCellValue(row, column)
    if (column.cell) {
        return column.cell(value, row, rowIndex)
    }
    return value?.toString() || ''
}

function renderCellGroup<T extends Record<string, unknown>>(
    cols: DataGridColumn<T>[],
    row: T,
    rowIndex: number,
    columnWidths: Record<string, number>
) {
    return cols.map((column) => {
        const width = columnWidths[column.id] || column.width || 150
        return (
            <div
                key={column.id}
                role="cell"
                className="datagrid__cell"
                style={{
                    width,
                    textAlign: column.align,
                }}
            >
                {renderCellContent(row, column, rowIndex)}
            </div>
        )
    })
}

export function DataGridRow<T extends Record<string, unknown>>({
    row,
    rowId,
    rowIndex,
    leftColumns,
    centerColumns,
    rightColumns,
    columnWidths,
    virtualScroll,
    rowHeight,
}: DataGridRowProps<T>) {
    return (
        <div
            data-row-id={rowId}
            role="row"
            className="datagrid__row"
            style={virtualScroll ? { height: rowHeight } : undefined}
        >
            {leftColumns.length > 0 && (
                <div className="datagrid__pinned-left">
                    {renderCellGroup(leftColumns, row, rowIndex, columnWidths)}
                </div>
            )}
            <div className="datagrid__center">
                {renderCellGroup(centerColumns, row, rowIndex, columnWidths)}
            </div>
            {rightColumns.length > 0 && (
                <div className="datagrid__pinned-right">
                    {renderCellGroup(rightColumns, row, rowIndex, columnWidths)}
                </div>
            )}
        </div>
    )
}
