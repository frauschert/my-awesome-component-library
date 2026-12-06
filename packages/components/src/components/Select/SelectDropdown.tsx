import React from 'react'
import Portal from '../Portal'
import type { SelectOption } from './types'

interface SelectDropdownProps {
    dropdownRef: React.RefObject<HTMLDivElement | null>
    searchInputRef: React.RefObject<HTMLInputElement | null>
    dropdownPosition: { top: number; left: number; width: number }
    maxHeight: number
    multiple: boolean
    searchable: boolean
    searchTerm: string
    onSearchChange: (term: string) => void
    onSearchKeyDown: (e: React.KeyboardEvent) => void
    filteredOptions: SelectOption[]
    groupedOptions: Record<string, SelectOption[]>
    hasGroups: boolean
    currentValue: string | string[]
    highlightedIndex: number
    renderOption?: (option: SelectOption) => React.ReactNode
    onSelect: (value: string) => void
}

function isOptionSelected(
    currentValue: string | string[],
    optionValue: string
): boolean {
    return Array.isArray(currentValue)
        ? currentValue.includes(optionValue)
        : currentValue === optionValue
}

interface SelectOptionRowProps {
    option: SelectOption
    isSelected: boolean
    isHighlighted: boolean
    multiple: boolean
    renderOption?: (option: SelectOption) => React.ReactNode
    onSelect: (value: string) => void
}

const SelectOptionRow: React.FC<SelectOptionRowProps> = ({
    option,
    isSelected,
    isHighlighted,
    multiple,
    renderOption,
    onSelect,
}) => (
    <div
        className={`select__option ${
            isSelected ? 'select__option--selected' : ''
        } ${option.disabled ? 'select__option--disabled' : ''} ${
            isHighlighted ? 'select__option--highlighted' : ''
        }`}
        onClick={() => {
            if (!option.disabled) {
                onSelect(option.value)
            }
        }}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled}
    >
        {multiple && (
            <span
                className={`select__checkbox ${
                    isSelected ? 'select__checkbox--checked' : ''
                }`}
            >
                {isSelected && '✓'}
            </span>
        )}
        {renderOption ? renderOption(option) : <span>{option.label}</span>}
    </div>
)

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
    dropdownRef,
    searchInputRef,
    dropdownPosition,
    maxHeight,
    multiple,
    searchable,
    searchTerm,
    onSearchChange,
    onSearchKeyDown,
    filteredOptions,
    groupedOptions,
    hasGroups,
    currentValue,
    highlightedIndex,
    renderOption,
    onSelect,
}) => (
    <Portal>
        <div
            ref={dropdownRef}
            className="select__dropdown"
            style={{
                position: 'absolute',
                top: `${dropdownPosition.top}px`,
                left: `${dropdownPosition.left}px`,
                width: `${dropdownPosition.width}px`,
                maxHeight: `${maxHeight}px`,
            }}
            role="listbox"
            aria-multiselectable={multiple}
        >
            {searchable && (
                <div className="select__search">
                    <input
                        ref={searchInputRef}
                        type="text"
                        className="select__search-input"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onKeyDown={onSearchKeyDown}
                    />
                </div>
            )}

            <div className="select__options">
                {filteredOptions.length === 0 ? (
                    <div className="select__empty">No options found</div>
                ) : hasGroups ? (
                    Object.entries(groupedOptions).map(
                        ([group, groupOptions]) => (
                            <div key={group} className="select__group">
                                {group !== '__default__' && (
                                    <div className="select__group-label">
                                        {group}
                                    </div>
                                )}
                                {groupOptions.map((option) => {
                                    const globalIndex =
                                        filteredOptions.indexOf(option)
                                    return (
                                        <SelectOptionRow
                                            key={option.value}
                                            option={option}
                                            isSelected={isOptionSelected(
                                                currentValue,
                                                option.value
                                            )}
                                            isHighlighted={
                                                highlightedIndex === globalIndex
                                            }
                                            multiple={multiple}
                                            renderOption={renderOption}
                                            onSelect={onSelect}
                                        />
                                    )
                                })}
                            </div>
                        )
                    )
                ) : (
                    filteredOptions.map((option, index) => (
                        <SelectOptionRow
                            key={option.value}
                            option={option}
                            isSelected={isOptionSelected(
                                currentValue,
                                option.value
                            )}
                            isHighlighted={highlightedIndex === index}
                            multiple={multiple}
                            renderOption={renderOption}
                            onSelect={onSelect}
                        />
                    ))
                )}
            </div>
        </div>
    </Portal>
)
