import React from 'react'

export type TimePickerSize = 'small' | 'medium' | 'large'
export type TimeFormat = '12h' | '24h'

export interface TimeValue {
    hours: number
    minutes: number
}

export interface TimePickerProps
    extends Omit<
        React.HTMLAttributes<HTMLDivElement>,
        'onChange' | 'defaultValue'
    > {
    /** Current time value (controlled) */
    value?: TimeValue
    /** Default time (uncontrolled) */
    defaultValue?: TimeValue
    /** Callback when time changes */
    onChange?: (time: TimeValue) => void
    /** 12-hour or 24-hour format */
    format?: TimeFormat
    /** Minute step interval */
    minuteStep?: number
    /** Label text */
    label?: string
    /** Placeholder text */
    placeholder?: string
    /** Error message */
    error?: string
    /** Size variant */
    size?: TimePickerSize
    /** Whether the input is disabled */
    disabled?: boolean
    /** Whether the field is required */
    required?: boolean
    /** Min selectable time */
    minTime?: TimeValue
    /** Max selectable time */
    maxTime?: TimeValue
}
