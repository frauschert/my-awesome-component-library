import React, { useState, useRef, useId } from 'react'
import { useControllableState, useOnClickOutside } from '@frauschert/react-hooks'
import { classNames } from '../../utility/classnames'
import {
    CalendarDateFormat,
    formatCalendarDate as formatSingleDate,
    isDateOutOfBounds,
    isSameDay,
} from '../../utility/calendar'
import { CalendarMonth } from './CalendarMonth'
import './DateRangePicker.scss'

export interface DateRange {
    start: Date | null
    end: Date | null
}

export type DateRangePickerSize = 'small' | 'medium' | 'large'

export interface DateRangePickerProps {
    /** Selected date range (controlled) */
    value?: DateRange
    /** Default date range (uncontrolled) */
    defaultValue?: DateRange
    /** Callback when range changes */
    onChange?: (range: DateRange) => void
    /** Minimum selectable date */
    minDate?: Date
    /** Maximum selectable date */
    maxDate?: Date
    /** Placeholder text */
    placeholder?: string
    /** Label for the input */
    label?: string
    /** Error message */
    error?: string
    /** Whether the field is required */
    required?: boolean
    /** Whether the field is disabled */
    disabled?: boolean
    /** Input size */
    size?: DateRangePickerSize
    /** Custom className */
    className?: string
    /** Date format */
    dateFormat?: CalendarDateFormat
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
    value: controlledValue,
    defaultValue = { start: null, end: null },
    onChange,
    minDate,
    maxDate,
    placeholder = 'Select date range',
    label,
    error,
    required = false,
    disabled = false,
    size = 'medium',
    className,
    dateFormat = 'MM/DD/YYYY',
}) => {
    const inputId = useId()
    const { value: range, setValue: setRange } = useControllableState({
        value: controlledValue,
        defaultValue,
        onChange,
    })

    const [isOpen, setIsOpen] = useState(false)
    const [leftMonth, setLeftMonth] = useState(range.start || new Date())
    const [hovered, setHovered] = useState<Date | null>(null)
    // Selection phase: 'start' means waiting for start date, 'end' means waiting for end date
    const [phase, setPhase] = useState<'start' | 'end'>(
        range.start && !range.end ? 'end' : 'start'
    )

    const containerRef = useRef<HTMLDivElement>(null)

    const rightMonth = new Date(
        leftMonth.getFullYear(),
        leftMonth.getMonth() + 1,
        1
    )

    useOnClickOutside(containerRef, () => {
        if (isOpen) setIsOpen(false)
    })

    const isDateDisabled = (date: Date): boolean =>
        isDateOutOfBounds(date, minDate, maxDate)

    const handleDayClick = (date: Date) => {
        if (isDateDisabled(date)) return

        if (phase === 'start') {
            setRange({ start: date, end: null })
            setPhase('end')
        } else if (range.start && date < range.start) {
            // Clicked before start — restart selection from this date
            setRange({ start: date, end: null })
            setPhase('end')
        } else {
            setRange({ start: range.start, end: date })
            setPhase('start')
            setIsOpen(false)
        }
    }

    const isInRange = (date: Date): boolean => {
        const { start, end } = range
        const effectiveEnd = end || hovered
        if (!start || !effectiveEnd) return false
        const lo = start < effectiveEnd ? start : effectiveEnd
        const hi = start < effectiveEnd ? effectiveEnd : start
        return date > lo && date < hi
    }

    const isRangeStart = (date: Date): boolean =>
        !!range.start && isSameDay(date, range.start)

    const isRangeEnd = (date: Date): boolean => {
        if (range.end) return isSameDay(date, range.end)
        if (hovered && range.start && hovered >= range.start)
            return isSameDay(date, hovered)
        return false
    }

    const handlePrevMonth = () => {
        setLeftMonth(
            new Date(leftMonth.getFullYear(), leftMonth.getMonth() - 1, 1)
        )
    }

    const handleNextMonth = () => {
        setLeftMonth(
            new Date(leftMonth.getFullYear(), leftMonth.getMonth() + 1, 1)
        )
    }

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation()
        setRange({ start: null, end: null })
        setPhase('start')
    }

    const handleDayHover = (day: Date) => {
        if (phase === 'end') setHovered(day)
    }

    const displayValue = (() => {
        if (range.start && range.end) {
            return `${formatSingleDate(
                range.start,
                dateFormat
            )} – ${formatSingleDate(range.end, dateFormat)}`
        }
        if (range.start) {
            return `${formatSingleDate(range.start, dateFormat)} – …`
        }
        return ''
    })()

    return (
        <div
            ref={containerRef}
            className={classNames(
                'daterangepicker',
                `daterangepicker--${size}`,
                disabled && 'daterangepicker--disabled',
                error && 'daterangepicker--error',
                isOpen && 'daterangepicker--open',
                className
            )}
        >
            {label && (
                <label htmlFor={inputId} className="daterangepicker__label">
                    {label}
                    {required && (
                        <span className="daterangepicker__required">*</span>
                    )}
                </label>
            )}
            <div
                className="daterangepicker__input-wrapper"
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <input
                    id={inputId}
                    type="text"
                    className="daterangepicker__input"
                    value={displayValue}
                    placeholder={placeholder}
                    readOnly
                    disabled={disabled}
                    aria-label={label || 'Date range picker'}
                    aria-required={required}
                    aria-invalid={!!error}
                />
                <div className="daterangepicker__icons">
                    {(range.start || range.end) && !disabled && (
                        <button
                            type="button"
                            className="daterangepicker__clear"
                            onClick={handleClear}
                            aria-label="Clear date range"
                        >
                            ✕
                        </button>
                    )}
                    <span className="daterangepicker__calendar-icon">📅</span>
                </div>
            </div>
            {isOpen && (
                <div
                    className="daterangepicker__dropdown"
                    onMouseLeave={() => setHovered(null)}
                >
                    <div className="daterangepicker__header">
                        <button
                            type="button"
                            className="daterangepicker__nav-button"
                            onClick={handlePrevMonth}
                            aria-label="Previous month"
                        >
                            ‹
                        </button>
                        <div className="daterangepicker__header-spacer" />
                        <button
                            type="button"
                            className="daterangepicker__nav-button"
                            onClick={handleNextMonth}
                            aria-label="Next month"
                        >
                            ›
                        </button>
                    </div>
                    <div className="daterangepicker__calendars">
                        <CalendarMonth
                            monthDate={leftMonth}
                            dateFormat={dateFormat}
                            isDateDisabled={isDateDisabled}
                            isRangeStart={isRangeStart}
                            isRangeEnd={isRangeEnd}
                            isInRange={isInRange}
                            onDayClick={handleDayClick}
                            onDayHover={handleDayHover}
                        />
                        <CalendarMonth
                            monthDate={rightMonth}
                            dateFormat={dateFormat}
                            isDateDisabled={isDateDisabled}
                            isRangeStart={isRangeStart}
                            isRangeEnd={isRangeEnd}
                            isInRange={isInRange}
                            onDayClick={handleDayClick}
                            onDayHover={handleDayHover}
                        />
                    </div>
                </div>
            )}
            {error && (
                <span className="daterangepicker__error" role="alert">
                    {error}
                </span>
            )}
        </div>
    )
}

DateRangePicker.displayName = 'DateRangePicker'
export default DateRangePicker
