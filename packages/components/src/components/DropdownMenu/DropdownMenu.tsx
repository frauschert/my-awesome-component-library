import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useOnClickOutside, useMenuPosition } from '@frauschert/react-hooks'
import { DropdownContext } from './context'
import { DropdownMenuContent } from './DropdownMenuContent'
import { DropdownMenuProps } from './types'
import { classNames } from '../../utility/classnames'
import Button from '../Button'

import './dropdown-menu.scss'

const normalizeValues = <T,>(val: T | T[] | undefined): T[] => {
    if (val === undefined) return []
    return Array.isArray(val) ? val : [val]
}

const DropdownMenu = <T,>({
    items,
    value,
    defaultValue,
    onChange,
    onOpenChange,
    open: controlledOpen,
    defaultOpen = false,
    trigger: triggerProp,
    renderItem,
    placement = 'bottom',
    closeOnSelect = true,
    multiple = false,
    searchable = false,
    searchPlaceholder = 'Search...',
    maxHeight = 300,
    className,
    variant = 'secondary',
    size = 'medium',
    'aria-label': ariaLabel,
    disabled = false,
}: DropdownMenuProps<T>) => {
    const triggerRef = useRef<HTMLButtonElement | null>(null)
    const menuRef = useRef<HTMLDivElement>(null)
    const searchInputRef = useRef<HTMLInputElement>(null)
    const outsideClickRefs = useMemo(() => [menuRef, triggerRef], [])

    const [internalOpen, setInternalOpen] = useState(defaultOpen)
    const [internalSelectedValues, setInternalSelectedValues] = useState<T[]>(
        () => normalizeValues(defaultValue)
    )
    const [searchQuery, setSearchQuery] = useState('')

    const isOpenControlled = controlledOpen !== undefined
    const isOpen_ = isOpenControlled ? controlledOpen : internalOpen

    const isValueControlled = value !== undefined
    const selectedValues = useMemo(
        () =>
            isValueControlled
                ? normalizeValues(value)
                : internalSelectedValues,
        [isValueControlled, value, internalSelectedValues]
    )

    const handleOpenChange = useCallback(
        (nextOpen: boolean) => {
            if (!isOpenControlled) {
                setInternalOpen(nextOpen)
            }
            onOpenChange?.(nextOpen)
        },
        [isOpenControlled, onOpenChange]
    )

    const handleSelect = useCallback(
        (itemValue: T) => {
            if (multiple) {
                const newValues = selectedValues.includes(itemValue)
                    ? selectedValues.filter((v) => v !== itemValue)
                    : [...selectedValues, itemValue]
                if (!isValueControlled) {
                    setInternalSelectedValues(newValues)
                }
                onChange?.(newValues)
            } else {
                if (!isValueControlled) {
                    setInternalSelectedValues([itemValue])
                }
                onChange?.(itemValue)
                if (closeOnSelect) {
                    handleOpenChange(false)
                }
            }
        },
        [
            multiple,
            selectedValues,
            isValueControlled,
            onChange,
            closeOnSelect,
            handleOpenChange,
        ]
    )

    useOnClickOutside(outsideClickRefs, () => {
        if (isOpen_) {
            handleOpenChange(false)
        }
    })

    useEffect(() => {
        if (!isOpen_) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                handleOpenChange(false)
                triggerRef.current?.focus()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen_, handleOpenChange])

    const getMenuPosition = useMenuPosition(triggerRef, placement)

    useEffect(() => {
        if (isOpen_ && searchable) {
            searchInputRef.current?.focus()
        }
    }, [isOpen_, searchable])

    useEffect(() => {
        if (!isOpen_) return

        const updatePosition = () => {
            if (!menuRef.current || !triggerRef.current) return
            const rect = triggerRef.current.getBoundingClientRect()
            menuRef.current.style.top = `${rect.bottom}px`
            menuRef.current.style.left = `${rect.left}px`
            menuRef.current.style.minWidth = `${Math.max(rect.width, 200)}px`
        }

        window.addEventListener('scroll', updatePosition, true)
        window.addEventListener('resize', updatePosition)

        updatePosition()

        return () => {
            window.removeEventListener('scroll', updatePosition, true)
            window.removeEventListener('resize', updatePosition)
        }
    }, [isOpen_])

    const filteredItems =
        searchable && searchQuery
            ? items.filter(
                  (item) =>
                      typeof item.label === 'string' &&
                      item.label
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase())
              )
            : items

    const menuClasses = classNames(
        'dropdown-menu',
        `dropdown-menu--${variant}`,
        `dropdown-menu--${size}`,
        `dropdown-menu--${placement}`,
        {
            'dropdown-menu--open': isOpen_,
            'dropdown-menu--disabled': disabled,
        },
        className
    )

    const contextValue = useMemo(
        () => ({
            selectedValues,
            isOpen: isOpen_,
            setIsOpen: handleOpenChange,
            onSelect: (val: unknown) => handleSelect(val as T),
            multiple,
        }),
        [selectedValues, isOpen_, handleOpenChange, handleSelect, multiple]
    )

    return (
        <DropdownContext.Provider value={contextValue}>
            <div className={menuClasses}>
                <Button
                    ref={triggerRef}
                    className="dropdown-menu__trigger"
                    variant={variant === 'default' ? 'secondary' : variant}
                    size={
                        size === 'small'
                            ? 'small'
                            : size === 'large'
                            ? 'large'
                            : 'medium'
                    }
                    onClick={(e) => {
                        e.preventDefault()
                        if (!disabled) {
                            handleOpenChange(!isOpen_)
                        }
                    }}
                    disabled={disabled}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen_}
                >
                    {typeof triggerProp === 'string' ||
                    React.isValidElement(triggerProp)
                        ? triggerProp
                        : null}
                </Button>

                {isOpen_ && (
                    <DropdownMenuContent
                        menuRef={menuRef}
                        searchInputRef={searchInputRef}
                        items={filteredItems}
                        selectedValues={selectedValues}
                        multiple={multiple}
                        searchable={searchable}
                        searchQuery={searchQuery}
                        searchPlaceholder={searchPlaceholder}
                        onSearchChange={setSearchQuery}
                        onSelect={handleSelect}
                        renderItem={renderItem}
                        ariaLabel={ariaLabel}
                        style={{
                            maxHeight,
                            position: 'fixed',
                            ...getMenuPosition(),
                            minWidth: Math.max(
                                triggerRef.current?.getBoundingClientRect()
                                    .width ?? 200,
                                200
                            ),
                        }}
                    />
                )}
            </div>
        </DropdownContext.Provider>
    )
}

export default DropdownMenu
