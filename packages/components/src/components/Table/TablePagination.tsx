import React from 'react'
import { classNames } from '../../utility/classnames'
import type { PaginationConfig } from './types'

interface TablePaginationProps {
    pagination: PaginationConfig
    totalRows: number
    totalPages: number
    pageRange: number[]
    onPageChange: (page: number) => void
    onPageSizeChange: (event: React.ChangeEvent<HTMLSelectElement>) => void
}

export const TablePagination: React.FC<TablePaginationProps> = ({
    pagination,
    totalRows,
    totalPages,
    pageRange,
    onPageChange,
    onPageSizeChange,
}) => (
    <div
        className="table-pagination"
        role="navigation"
        aria-label="Pagination"
    >
        <div className="table-pagination__info">
            Showing {(pagination.page - 1) * pagination.pageSize + 1} to{' '}
            {Math.min(pagination.page * pagination.pageSize, totalRows)} of{' '}
            {totalRows} rows
        </div>

        <div className="table-pagination__controls">
            <button
                type="button"
                className="table-pagination__button"
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                aria-label="Previous page"
            >
                Previous
            </button>

            {pageRange.map((page) => (
                <button
                    key={page}
                    type="button"
                    className={classNames('table-pagination__button', {
                        'table-pagination__button--active':
                            page === pagination.page,
                    })}
                    onClick={() => onPageChange(page)}
                    aria-label={`Page ${page}`}
                    aria-current={page === pagination.page ? 'page' : undefined}
                >
                    {page}
                </button>
            ))}

            <button
                type="button"
                className="table-pagination__button"
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page === totalPages}
                aria-label="Next page"
            >
                Next
            </button>
        </div>

        <div className="table-pagination__page-size">
            <label htmlFor="page-size-select">Rows per page:</label>
            <select
                id="page-size-select"
                value={pagination.pageSize}
                onChange={onPageSizeChange}
                className="table-pagination__select"
            >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
            </select>
        </div>
    </div>
)
