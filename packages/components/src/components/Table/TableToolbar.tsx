import React from 'react'
import type { BulkAction, RowDefinitionType } from './types'

interface TableToolbarProps<T> {
    searchable: boolean
    searchPlaceholder: string
    searchString: string
    onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void
    hasBulkActions: boolean
    selectedCount: number
    selectedRowData: RowDefinitionType<T>[]
    bulkActions?: BulkAction<T>[]
}

export function TableToolbar<T>({
    searchable,
    searchPlaceholder,
    searchString,
    onSearchChange,
    hasBulkActions,
    selectedCount,
    selectedRowData,
    bulkActions,
}: TableToolbarProps<T>) {
    if (!searchable && !hasBulkActions) {
        return null
    }

    return (
        <div className="table-toolbar">
            {searchable && (
                <div className="table-search">
                    <input
                        id="table-search"
                        type="text"
                        className="table-search__input"
                        placeholder={searchPlaceholder}
                        value={searchString}
                        onChange={onSearchChange}
                        aria-label="Search table"
                    />
                </div>
            )}

            {hasBulkActions && (
                <div className="table-bulk-actions">
                    <span className="table-bulk-actions__count">
                        {selectedCount} selected
                    </span>
                    {bulkActions?.map((action, index) => {
                        const disabled =
                            action.disabled?.(selectedRowData) ?? false
                        return (
                            <button
                                key={index}
                                type="button"
                                className="table-bulk-actions__button"
                                onClick={() => action.onClick(selectedRowData)}
                                disabled={disabled}
                                aria-label={action.label}
                            >
                                {action.icon && (
                                    <span className="table-bulk-actions__icon">
                                        {action.icon}
                                    </span>
                                )}
                                {action.label}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
