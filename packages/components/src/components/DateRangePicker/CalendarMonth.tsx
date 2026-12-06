import React from 'react'
import { classNames } from '../../utility/classnames'
import {
    CalendarDateFormat,
    DAYS,
    MONTHS,
    formatCalendarDate as formatSingleDate,
    getDaysInMonth,
    isSameDay,
} from '../../utility/calendar'

export interface CalendarMonthProps {
    monthDate: Date
    dateFormat: CalendarDateFormat
    isDateDisabled: (date: Date) => boolean
    isRangeStart: (date: Date) => boolean
    isRangeEnd: (date: Date) => boolean
    isInRange: (date: Date) => boolean
    onDayClick: (date: Date) => void
    onDayHover: (date: Date) => void
}

export const CalendarMonth: React.FC<CalendarMonthProps> = ({
    monthDate,
    dateFormat,
    isDateDisabled,
    isRangeStart,
    isRangeEnd,
    isInRange,
    onDayClick,
    onDayHover,
}) => {
    const days = getDaysInMonth(monthDate.getFullYear(), monthDate.getMonth())

    return (
        <div className="daterangepicker__calendar">
            <div className="daterangepicker__month-title">
                {MONTHS[monthDate.getMonth()]} {monthDate.getFullYear()}
            </div>
            <div className="daterangepicker__weekdays">
                {DAYS.map((d) => (
                    <div key={d} className="daterangepicker__weekday">
                        {d}
                    </div>
                ))}
            </div>
            <div className="daterangepicker__days">
                {days.map((day, idx) => {
                    const isCurrentMonth =
                        day.getMonth() === monthDate.getMonth()
                    const disabledDay = isDateDisabled(day)
                    const today = isSameDay(day, new Date())
                    const selected = isRangeStart(day) || isRangeEnd(day)
                    const inRange = isInRange(day)

                    return (
                        <button
                            key={idx}
                            type="button"
                            className={classNames('daterangepicker__day', {
                                'daterangepicker__day--other-month':
                                    !isCurrentMonth,
                                'daterangepicker__day--selected': selected,
                                'daterangepicker__day--in-range': inRange,
                                'daterangepicker__day--range-start':
                                    isRangeStart(day),
                                'daterangepicker__day--range-end':
                                    isRangeEnd(day),
                                'daterangepicker__day--today': today,
                                'daterangepicker__day--disabled': disabledDay,
                            })}
                            disabled={disabledDay}
                            onClick={() => onDayClick(day)}
                            onMouseEnter={() => onDayHover(day)}
                            aria-label={formatSingleDate(day, dateFormat)}
                        >
                            {day.getDate()}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
