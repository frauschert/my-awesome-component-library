import React, { ReactNode } from 'react'
import { classNames } from '../../utility/classnames'
import Portal from '../Portal'
import Input from '../Input'
import { DropdownMenuItem } from './types'

export interface DropdownMenuContentProps<T> {
    menuRef: React.RefObject<HTMLDivElement | null>
    searchInputRef: React.RefObject<HTMLInputElement | null>
    items: DropdownMenuItem<T>[]
    selectedValues: T[]
    multiple: boolean
    searchable: boolean
    searchQuery: string
    searchPlaceholder: string
    onSearchChange: (value: string) => void
    onSelect: (value: T) => void
    renderItem?: (item: DropdownMenuItem<T>) => ReactNode
    ariaLabel?: string
    style: React.CSSProperties
}

export function DropdownMenuContent<T>({
    menuRef,
    searchInputRef,
    items,
    selectedValues,
    multiple,
    searchable,
    searchQuery,
    searchPlaceholder,
    onSearchChange,
    onSelect,
    renderItem,
    ariaLabel,
    style,
}: DropdownMenuContentProps<T>) {
    const renderItemContent = (item: DropdownMenuItem<T>) => {
        if (renderItem) {
            return renderItem(item)
        }
        return (
            <>
                {item.icon && (
                    <span className="dropdown-menu__item-icon">
                        {item.icon}
                    </span>
                )}
                <span className="dropdown-menu__item-label">{item.label}</span>
                {multiple && selectedValues.includes(item.value) && (
                    <span className="dropdown-menu__item-check">✓</span>
                )}
            </>
        )
    }

    return (
        <Portal>
            <div
                className="dropdown-menu__content"
                ref={menuRef}
                role="listbox"
                aria-label={ariaLabel ?? 'Dropdown options'}
                style={style}
            >
                {searchable && (
                    <div className="dropdown-menu__search">
                        <Input
                            ref={searchInputRef}
                            type="text"
                            value={searchQuery}
                            placeholder={searchPlaceholder}
                            onValueChange={(value) =>
                                onSearchChange(value.toString())
                            }
                            sizeVariant="sm"
                            clearable
                            onClear={() => onSearchChange('')}
                        />
                    </div>
                )}

                <div className="dropdown-menu__items">
                    {items.map((item) => {
                        const isSelected = selectedValues.includes(item.value)
                        return (
                            <div
                                key={item.id}
                                className={classNames('dropdown-menu__item', {
                                    'dropdown-menu__item--selected': isSelected,
                                    'dropdown-menu__item--disabled':
                                        item.disabled || false,
                                })}
                                role="option"
                                aria-selected={isSelected}
                                onClick={() =>
                                    !item.disabled && onSelect(item.value)
                                }
                                tabIndex={-1}
                            >
                                {renderItemContent(item)}
                            </div>
                        )
                    })}
                    {items.length === 0 && (
                        <div className="dropdown-menu__no-results">
                            No results found
                        </div>
                    )}
                </div>
            </div>
        </Portal>
    )
}
