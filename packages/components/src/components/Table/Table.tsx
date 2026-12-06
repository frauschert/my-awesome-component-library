import React, { useState, useMemo, useCallback } from 'react'
import TableHeader from './TableHeader'
import TableRows from './TableRows'
import { TableToolbar } from './TableToolbar'
import { TablePagination } from './TablePagination'
import { SortConfig, TableProps, PaginationConfig } from './types'
import { classNames } from '../../utility/classnames'
import { useTheme } from '../Theme'
import './table.scss'
import {
    tableSearch,
    tableSort,
    paginateRows,
    getTotalPages,
    getPageRange,
} from './utils'

function Table<T, K extends keyof T>({
    // Data
    rowDefinitions,
    columnDefinitions,

    // Sorting
    sortConfig: externalSortConfig,
    onSortChange,
    sortable = true,

    // Pagination
    pagination: externalPagination,
    onPaginationChange,

    // Selection
    selectionMode = 'none',
    selectedRows: externalSelectedRows,
    onSelectionChange,

    // Search
    searchString: externalSearchString,
    onSearchChange,
    searchable = true,
    searchPlaceholder = 'Search...',

    // Row Actions
    rowActions,
    onRowClick,
    onRowDoubleClick,

    // Bulk Actions
    bulkActions,

    // Expandable Rows
    expandable = false,
    renderExpandedRow,
    onExpandChange,

    // States
    loading = false,
    loadingMessage = 'Loading...',
    emptyMessage = 'No data available',
    error,

    // Styling
    className,
    classNameTable,
    stickyHeader = false,
    striped = true,
    hoverable = true,
    bordered = false,
    compact = false,

    // Accessibility
    ariaLabel = 'Data table',
    ariaDescribedBy,
}: TableProps<T, K>) {
    const [{ theme }] = useTheme()

    const [internalSortConfig, setInternalSortConfig] = useState<
        SortConfig<T, K>
    >({
        sortKey: undefined,
        sortDirection: undefined,
    })
    const [internalSearchString, setInternalSearchString] = useState('')
    const [internalSelectedRows, setInternalSelectedRows] = useState<
        Array<string | number>
    >([])
    const [internalExpandedRows, setInternalExpandedRows] = useState<
        Array<string | number>
    >([])
    const [internalPagination, setInternalPagination] =
        useState<PaginationConfig>({
            page: 1,
            pageSize: 10,
            totalRows: 0,
        })

    const sortConfig = externalSortConfig ?? internalSortConfig
    const searchString = externalSearchString ?? internalSearchString
    const selectedRows = externalSelectedRows ?? internalSelectedRows
    const expandedRows = internalExpandedRows
    const pagination = externalPagination ?? internalPagination

    const handleSortChange = useCallback(
        (key: K) => {
            if (!sortable) return

            const currentDirection =
                sortConfig.sortKey === key
                    ? sortConfig.sortDirection
                    : undefined
            const newDirection =
                currentDirection === 'ascending'
                    ? 'descending'
                    : currentDirection === 'descending'
                    ? undefined
                    : 'ascending'

            const newConfig: SortConfig<T, K> = {
                sortKey: newDirection ? key : undefined,
                sortDirection: newDirection,
            }

            if (onSortChange) {
                onSortChange(newConfig)
            } else {
                setInternalSortConfig(newConfig)
            }
        },
        [sortable, sortConfig, onSortChange]
    )

    const handleSearchChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const value = event.target.value
            if (onSearchChange) {
                onSearchChange(value)
            } else {
                setInternalSearchString(value)
                if (!externalPagination) {
                    setInternalPagination((prev) => ({ ...prev, page: 1 }))
                }
            }
        },
        [onSearchChange, externalPagination]
    )

    const handleRowSelect = useCallback(
        (id: string | number) => {
            let newSelection: Array<string | number>

            if (selectionMode === 'single') {
                newSelection = selectedRows.includes(id) ? [] : [id]
            } else if (selectionMode === 'multiple') {
                newSelection = selectedRows.includes(id)
                    ? selectedRows.filter((rowId) => rowId !== id)
                    : [...selectedRows, id]
            } else {
                return
            }

            if (onSelectionChange) {
                onSelectionChange(newSelection)
            } else {
                setInternalSelectedRows(newSelection)
            }
        },
        [selectionMode, selectedRows, onSelectionChange]
    )

    const handleSelectAll = useCallback(() => {
        if (selectionMode !== 'multiple') return

        const allIds = rowDefinitions
            .filter((row) => !row.disabled)
            .map((row) => row.id)
        const allSelected = allIds.every((id) => selectedRows.includes(id))
        const newSelection = allSelected ? [] : allIds

        if (onSelectionChange) {
            onSelectionChange(newSelection)
        } else {
            setInternalSelectedRows(newSelection)
        }
    }, [selectionMode, rowDefinitions, selectedRows, onSelectionChange])

    const handleExpandToggle = useCallback(
        (id: string | number) => {
            const newExpanded = expandedRows.includes(id)
                ? expandedRows.filter((rowId) => rowId !== id)
                : [...expandedRows, id]

            setInternalExpandedRows(newExpanded)
            onExpandChange?.(newExpanded)
        },
        [expandedRows, onExpandChange]
    )

    const handlePageChange = useCallback(
        (newPage: number) => {
            const newConfig = { ...pagination, page: newPage }
            if (onPaginationChange) {
                onPaginationChange(newConfig)
            } else {
                setInternalPagination(newConfig)
            }
        },
        [pagination, onPaginationChange]
    )

    const handlePageSizeChange = useCallback(
        (event: React.ChangeEvent<HTMLSelectElement>) => {
            const newPageSize = parseInt(event.target.value, 10)
            const newConfig = { ...pagination, pageSize: newPageSize, page: 1 }
            if (onPaginationChange) {
                onPaginationChange(newConfig)
            } else {
                setInternalPagination(newConfig)
            }
        },
        [pagination, onPaginationChange]
    )

    // Pure data pipeline: search -> sort (no setState during render)
    const filteredAndSortedData = useMemo(() => {
        let data = rowDefinitions

        if (searchString && searchable) {
            data = tableSearch(data, columnDefinitions, searchString)
        }

        if (sortConfig.sortKey && sortConfig.sortDirection) {
            data = tableSort(data, sortConfig.sortKey, sortConfig.sortDirection)
        }

        return data
    }, [rowDefinitions, searchString, searchable, columnDefinitions, sortConfig])

    const totalRows = externalPagination
        ? externalPagination.totalRows
        : filteredAndSortedData.length

    const processedData = useMemo(() => {
        if (externalPagination || pagination.pageSize > 0) {
            return paginateRows(filteredAndSortedData, pagination)
        }
        return filteredAndSortedData
    }, [filteredAndSortedData, externalPagination, pagination])

    const selectableRows = rowDefinitions.filter((row) => !row.disabled)
    const allSelected =
        selectionMode === 'multiple' &&
        selectableRows.length > 0 &&
        selectableRows.every((row) => selectedRows.includes(row.id))
    const someSelected =
        selectionMode === 'multiple' && selectedRows.length > 0 && !allSelected

    const selectedRowData = rowDefinitions.filter((row) =>
        selectedRows.includes(row.id)
    )
    const hasBulkActions = Boolean(
        bulkActions && bulkActions.length > 0 && selectedRows.length > 0
    )

    const totalPages = getTotalPages(totalRows, pagination.pageSize)
    const pageRange = getPageRange(pagination.page, totalPages)
    const showPagination =
        Boolean(externalPagination) || totalRows > pagination.pageSize

    return (
        <div
            className={classNames(
                'table-container',
                theme,
                {
                    'table-container--sticky-header': stickyHeader,
                    'table-container--loading': loading,
                },
                className
            )}
            role="region"
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
        >
            <TableToolbar
                searchable={searchable}
                searchPlaceholder={searchPlaceholder}
                searchString={searchString}
                onSearchChange={handleSearchChange}
                hasBulkActions={hasBulkActions}
                selectedCount={selectedRows.length}
                selectedRowData={selectedRowData}
                bulkActions={bulkActions}
            />

            {error && (
                <div className="table-error" role="alert">
                    {error}
                </div>
            )}

            {loading && (
                <div className="table-loading" role="status" aria-live="polite">
                    <div className="table-loading__spinner" />
                    <span>{loadingMessage}</span>
                </div>
            )}

            {!loading && !error && (
                <>
                    {processedData.length === 0 ? (
                        <div className="table-empty" role="status">
                            {emptyMessage}
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table
                                className={classNames(
                                    'table',
                                    {
                                        'table--striped': striped,
                                        'table--hoverable': hoverable,
                                        'table--bordered': bordered,
                                        'table--compact': compact,
                                    },
                                    classNameTable
                                )}
                                role="table"
                                aria-label={ariaLabel}
                            >
                                <TableHeader
                                    columnDefinitions={columnDefinitions}
                                    sortConfig={sortConfig}
                                    onSortClick={handleSortChange}
                                    selectionMode={selectionMode}
                                    allSelected={allSelected}
                                    someSelected={someSelected}
                                    onSelectAll={handleSelectAll}
                                    hasRowActions={
                                        !!(rowActions && rowActions.length > 0)
                                    }
                                    expandable={expandable}
                                />
                                <TableRows
                                    rowDefinitions={processedData}
                                    columnDefinitions={columnDefinitions}
                                    selectedRows={selectedRows}
                                    expandedRows={expandedRows}
                                    selectionMode={selectionMode}
                                    onRowSelect={handleRowSelect}
                                    onRowClick={onRowClick}
                                    onRowDoubleClick={onRowDoubleClick}
                                    rowActions={rowActions}
                                    expandable={expandable}
                                    renderExpandedRow={renderExpandedRow}
                                    onExpandToggle={handleExpandToggle}
                                    hoverable={hoverable}
                                />
                            </table>
                        </div>
                    )}
                </>
            )}

            {showPagination &&
                !loading &&
                !error &&
                processedData.length > 0 && (
                    <TablePagination
                        pagination={pagination}
                        totalRows={totalRows}
                        totalPages={totalPages}
                        pageRange={pageRange}
                        onPageChange={handlePageChange}
                        onPageSizeChange={handlePageSizeChange}
                    />
                )}
        </div>
    )
}

export default Table
