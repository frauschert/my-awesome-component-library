import React, { useRef, useState, useEffect } from 'react'
import { SelectDropdown } from './SelectDropdown'
import type {
    SelectOption,
    SelectProps,
    SelectSize,
    SelectVariant,
} from './types'
import './select.scss'

export type { SelectOption, SelectProps, SelectSize, SelectVariant }

const Select = React.forwardRef<HTMLButtonElement, SelectProps>(
    (
        {
            options,
            value: controlledValue,
            defaultValue,
            onChange,
            placeholder = 'Select...',
            disabled = false,
            multiple = false,
            searchable = false,
            clearable = false,
            size = 'md',
            variant = 'default',
            error = false,
            helperText,
            label,
            required = false,
            maxHeight = 300,
            renderOption,
            renderValue,
            className = '',
            id,
            name,
        },
        ref
    ) => {
        const [isOpen, setIsOpen] = useState(false)
        const [internalValue, setInternalValue] = useState<string | string[]>(
            defaultValue || (multiple ? [] : '')
        )
        const [searchTerm, setSearchTerm] = useState('')
        const [highlightedIndex, setHighlightedIndex] = useState(-1)
        const [dropdownPosition, setDropdownPosition] = useState<{
            top: number
            left: number
            width: number
        }>({ top: 0, left: 0, width: 0 })

        const containerRef = useRef<HTMLDivElement>(null)
        const searchInputRef = useRef<HTMLInputElement>(null)
        const dropdownRef = useRef<HTMLDivElement>(null)

        const isControlled = controlledValue !== undefined
        const currentValue = isControlled ? controlledValue : internalValue

        const filteredOptions = searchTerm
            ? options.filter((option) =>
                  option.label.toLowerCase().includes(searchTerm.toLowerCase())
              )
            : options

        const groupedOptions = filteredOptions.reduce((acc, option) => {
            const group = option.group || '__default__'
            if (!acc[group]) acc[group] = []
            acc[group].push(option)
            return acc
        }, {} as Record<string, SelectOption[]>)

        const hasGroups = Object.keys(groupedOptions).length > 1

        const handleSelect = (optionValue: string) => {
            let newValue: string | string[]

            if (multiple) {
                const currentArray = Array.isArray(currentValue)
                    ? currentValue
                    : []
                newValue = currentArray.includes(optionValue)
                    ? currentArray.filter((v) => v !== optionValue)
                    : [...currentArray, optionValue]
            } else {
                newValue = optionValue
                setIsOpen(false)
            }

            if (!isControlled) {
                setInternalValue(newValue)
            }
            onChange?.(newValue)
            setSearchTerm('')
        }

        const handleClear = (e: React.MouseEvent) => {
            e.stopPropagation()
            const newValue = multiple ? [] : ''
            if (!isControlled) {
                setInternalValue(newValue)
            }
            onChange?.(newValue)
        }

        const toggleDropdown = () => {
            if (disabled) return
            setIsOpen((prev) => !prev)
        }

        const updateDropdownPosition = () => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect()
                setDropdownPosition({
                    top: rect.bottom + window.scrollY,
                    left: rect.left + window.scrollX,
                    width: rect.width,
                })
            }
        }

        useEffect(() => {
            if (isOpen) {
                updateDropdownPosition()
                if (searchable && searchInputRef.current) {
                    searchInputRef.current.focus()
                }
            } else {
                setSearchTerm('')
                setHighlightedIndex(-1)
            }
        }, [isOpen, searchable])

        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                if (
                    isOpen &&
                    containerRef.current &&
                    !containerRef.current.contains(event.target as Node) &&
                    dropdownRef.current &&
                    !dropdownRef.current.contains(event.target as Node)
                ) {
                    setIsOpen(false)
                }
            }

            document.addEventListener('mousedown', handleClickOutside)
            return () =>
                document.removeEventListener('mousedown', handleClickOutside)
        }, [isOpen])

        const handleKeyDown = (e: React.KeyboardEvent) => {
            if (disabled) return

            switch (e.key) {
                case 'Enter':
                case ' ':
                    if (!isOpen) {
                        e.preventDefault()
                        setIsOpen(true)
                    } else if (filteredOptions[highlightedIndex]) {
                        e.preventDefault()
                        handleSelect(filteredOptions[highlightedIndex].value)
                    }
                    break
                case 'Escape':
                    e.preventDefault()
                    setIsOpen(false)
                    break
                case 'ArrowDown':
                    e.preventDefault()
                    if (!isOpen) {
                        setIsOpen(true)
                    } else {
                        setHighlightedIndex((prev) =>
                            Math.min(prev + 1, filteredOptions.length - 1)
                        )
                    }
                    break
                case 'ArrowUp':
                    e.preventDefault()
                    if (isOpen) {
                        setHighlightedIndex((prev) => Math.max(prev - 1, 0))
                    }
                    break
                case 'Tab':
                    if (isOpen) {
                        setIsOpen(false)
                    }
                    break
            }
        }

        const handleSearchKeyDown = (e: React.KeyboardEvent) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                handleKeyDown(e)
            }
        }

        const renderDisplayValue = () => {
            if (renderValue) {
                return renderValue(currentValue)
            }

            if (Array.isArray(currentValue)) {
                if (currentValue.length === 0) return placeholder
                return `${currentValue.length} selected`
            }

            if (!currentValue) return placeholder

            const selected = options.find((opt) => opt.value === currentValue)
            return selected?.label || placeholder
        }

        const hasValue = Array.isArray(currentValue)
            ? currentValue.length > 0
            : !!currentValue

        return (
            <div
                className={`select-container select-container--${size} ${className}`}
            >
                {label && (
                    <label
                        htmlFor={id}
                        className={`select-label ${
                            required ? 'select-label--required' : ''
                        }`}
                    >
                        {label}
                    </label>
                )}
                <div
                    ref={containerRef}
                    className={`select select--${variant} select--${size} ${
                        isOpen ? 'select--open' : ''
                    } ${disabled ? 'select--disabled' : ''} ${
                        error ? 'select--error' : ''
                    }`}
                >
                    <button
                        ref={ref}
                        type="button"
                        className="select__trigger"
                        onClick={toggleDropdown}
                        onKeyDown={handleKeyDown}
                        disabled={disabled}
                        aria-haspopup="listbox"
                        aria-expanded={isOpen}
                        aria-labelledby={label ? id : undefined}
                        id={id}
                    >
                        <span
                            className={`select__value ${
                                !hasValue ? 'select__value--placeholder' : ''
                            }`}
                        >
                            {renderDisplayValue()}
                        </span>
                        <div className="select__icons">
                            {clearable && hasValue && !disabled && (
                                <span
                                    className="select__clear"
                                    onClick={handleClear}
                                    role="button"
                                    aria-label="Clear selection"
                                >
                                    ✕
                                </span>
                            )}
                            <span
                                className={`select__arrow ${
                                    isOpen ? 'select__arrow--open' : ''
                                }`}
                            >
                                ▼
                            </span>
                        </div>
                    </button>

                    {isOpen && (
                        <SelectDropdown
                            dropdownRef={dropdownRef}
                            searchInputRef={searchInputRef}
                            dropdownPosition={dropdownPosition}
                            maxHeight={maxHeight}
                            multiple={multiple}
                            searchable={searchable}
                            searchTerm={searchTerm}
                            onSearchChange={setSearchTerm}
                            onSearchKeyDown={handleSearchKeyDown}
                            filteredOptions={filteredOptions}
                            groupedOptions={groupedOptions}
                            hasGroups={hasGroups}
                            currentValue={currentValue}
                            highlightedIndex={highlightedIndex}
                            renderOption={renderOption}
                            onSelect={handleSelect}
                        />
                    )}
                </div>
                {helperText && (
                    <span
                        className={`select-helper ${
                            error ? 'select-helper--error' : ''
                        }`}
                    >
                        {helperText}
                    </span>
                )}
                {name && (
                    <input
                        type="hidden"
                        name={name}
                        value={
                            Array.isArray(currentValue)
                                ? currentValue.join(',')
                                : currentValue
                        }
                    />
                )}
            </div>
        )
    }
)

Select.displayName = 'Select'

export default Select
