import React from 'react'

export type SelectOption = {
    value: string
    label: string
    disabled?: boolean
    group?: string
}

export type SelectSize = 'sm' | 'md' | 'lg'
export type SelectVariant = 'default' | 'filled' | 'outlined'

export interface SelectProps {
    options: SelectOption[]
    value?: string | string[]
    defaultValue?: string | string[]
    onChange?: (value: string | string[]) => void
    placeholder?: string
    disabled?: boolean
    multiple?: boolean
    searchable?: boolean
    clearable?: boolean
    size?: SelectSize
    variant?: SelectVariant
    error?: boolean
    helperText?: string
    label?: string
    required?: boolean
    maxHeight?: number
    renderOption?: (option: SelectOption) => React.ReactNode
    renderValue?: (value: string | string[]) => React.ReactNode
    className?: string
    id?: string
    name?: string
}
