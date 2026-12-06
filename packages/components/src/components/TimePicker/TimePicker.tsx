import React, { forwardRef, useCallback, useId, useRef, useState } from 'react'
import { useOnClickOutside } from '@frauschert/react-hooks'
import { classNames } from '../../utility/classnames'
import { TimePickerDropdown, padTimeUnit } from './TimePickerDropdown'
import type {
    TimeFormat,
    TimePickerProps,
    TimePickerSize,
    TimeValue,
} from './types'
import './TimePicker.scss'

export type { TimeFormat, TimePickerProps, TimePickerSize, TimeValue }

function formatTime(time: TimeValue, format: TimeFormat): string {
    if (format === '24h') {
        return `${padTimeUnit(time.hours)}:${padTimeUnit(time.minutes)}`
    }
    const period = time.hours >= 12 ? 'PM' : 'AM'
    const h12 = time.hours % 12 || 12
    return `${padTimeUnit(h12)}:${padTimeUnit(time.minutes)} ${period}`
}

function timeToMinutes(t: TimeValue): number {
    return t.hours * 60 + t.minutes
}

const ClockIcon: React.FC = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
    </svg>
)

const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>(
    (
        {
            value: controlledValue,
            defaultValue,
            onChange,
            format = '24h',
            minuteStep = 1,
            label,
            placeholder = 'Select time',
            error,
            size = 'medium',
            disabled = false,
            required = false,
            minTime,
            maxTime,
            className,
            ...rest
        },
        ref
    ) => {
        const isControlled = controlledValue !== undefined
        const [internalValue, setInternalValue] = useState<
            TimeValue | undefined
        >(defaultValue)
        const current = isControlled ? controlledValue : internalValue

        const [isOpen, setIsOpen] = useState(false)
        const containerRef = useRef<HTMLDivElement>(null)
        const generatedId = useId()
        const inputId = `timepicker-${generatedId}`

        const setValue = useCallback(
            (time: TimeValue) => {
                if (!isControlled) setInternalValue(time)
                onChange?.(time)
            },
            [isControlled, onChange]
        )

        const isTimeDisabled = useCallback(
            (t: TimeValue): boolean => {
                const mins = timeToMinutes(t)
                if (minTime && mins < timeToMinutes(minTime)) return true
                if (maxTime && mins > timeToMinutes(maxTime)) return true
                return false
            },
            [minTime, maxTime]
        )

        useOnClickOutside(containerRef, () => {
            if (isOpen) setIsOpen(false)
        })

        const hours = Array.from(
            { length: format === '24h' ? 24 : 12 },
            (_, i) => (format === '24h' ? i : i + 1)
        )

        const minutes: number[] = []
        for (let m = 0; m < 60; m += minuteStep) {
            minutes.push(m)
        }

        const handleHourSelect = (h: number) => {
            let hour = h
            if (format === '12h' && current) {
                const wasPM = current.hours >= 12
                if (wasPM && h < 12) hour = h + 12
                else if (!wasPM && h === 12) hour = 0
            } else if (format === '12h' && h === 12) {
                hour = 0
            }

            const newTime = { hours: hour, minutes: current?.minutes ?? 0 }
            if (!isTimeDisabled(newTime)) setValue(newTime)
        }

        const handleMinuteSelect = (m: number) => {
            const newTime = { hours: current?.hours ?? 0, minutes: m }
            if (!isTimeDisabled(newTime)) setValue(newTime)
        }

        const handlePeriodToggle = () => {
            if (!current) return
            const newHours =
                current.hours >= 12 ? current.hours - 12 : current.hours + 12
            const newTime = { hours: newHours, minutes: current.minutes }
            if (!isTimeDisabled(newTime)) setValue(newTime)
        }

        const handleClear = (e: React.MouseEvent) => {
            e.stopPropagation()
            if (!isControlled) setInternalValue(undefined)
            onChange?.(undefined as unknown as TimeValue)
            setIsOpen(false)
        }

        const displayValue = current ? formatTime(current, format) : ''

        return (
            <div
                ref={(node) => {
                    ;(
                        containerRef as React.MutableRefObject<HTMLDivElement | null>
                    ).current = node
                    if (typeof ref === 'function') ref(node)
                    else if (ref)
                        (
                            ref as React.MutableRefObject<HTMLDivElement | null>
                        ).current = node
                }}
                className={classNames(
                    'timepicker',
                    `timepicker--${size}`,
                    disabled && 'timepicker--disabled',
                    error && 'timepicker--error',
                    isOpen && 'timepicker--open',
                    className
                )}
                {...rest}
            >
                {label && (
                    <label htmlFor={inputId} className="timepicker__label">
                        {label}
                        {required && (
                            <span className="timepicker__required">*</span>
                        )}
                    </label>
                )}
                <div
                    className="timepicker__input-wrapper"
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                >
                    <input
                        id={inputId}
                        type="text"
                        className="timepicker__input"
                        value={displayValue}
                        placeholder={placeholder}
                        readOnly
                        disabled={disabled}
                        aria-label={label || 'Time picker'}
                        aria-required={required}
                        aria-invalid={!!error}
                    />
                    <div className="timepicker__icons">
                        {current && !disabled && (
                            <button
                                type="button"
                                className="timepicker__clear"
                                onClick={handleClear}
                                aria-label="Clear time"
                            >
                                ✕
                            </button>
                        )}
                        <span className="timepicker__clock-icon">
                            <ClockIcon />
                        </span>
                    </div>
                </div>
                {isOpen && (
                    <TimePickerDropdown
                        format={format}
                        hours={hours}
                        minutes={minutes}
                        current={current}
                        onHourSelect={handleHourSelect}
                        onMinuteSelect={handleMinuteSelect}
                        onPeriodToggle={handlePeriodToggle}
                    />
                )}
                {error && (
                    <span className="timepicker__error" role="alert">
                        {error}
                    </span>
                )}
            </div>
        )
    }
)

TimePicker.displayName = 'TimePicker'
export default TimePicker
