import React from 'react'
import { classNames } from '../../utility/classnames'
import type { TimeFormat, TimeValue } from './types'

export function padTimeUnit(n: number): string {
    return n.toString().padStart(2, '0')
}

interface TimePickerDropdownProps {
    format: TimeFormat
    hours: number[]
    minutes: number[]
    current?: TimeValue
    onHourSelect: (hour: number) => void
    onMinuteSelect: (minute: number) => void
    onPeriodToggle: () => void
}

export const TimePickerDropdown: React.FC<TimePickerDropdownProps> = ({
    format,
    hours,
    minutes,
    current,
    onHourSelect,
    onMinuteSelect,
    onPeriodToggle,
}) => (
    <div className="timepicker__dropdown" role="listbox">
        <div className="timepicker__columns">
            <div
                className="timepicker__column"
                role="group"
                aria-label="Hours"
            >
                <div className="timepicker__column-header">Hr</div>
                <div className="timepicker__scroll">
                    {hours.map((h) => {
                        const isSelected =
                            current &&
                            (format === '24h'
                                ? current.hours === h
                                : current.hours % 12 === h % 12 ||
                                  (h === 12 && current.hours % 12 === 0))
                        return (
                            <button
                                key={h}
                                type="button"
                                className={classNames(
                                    'timepicker__option',
                                    isSelected &&
                                        'timepicker__option--selected'
                                )}
                                onClick={() => onHourSelect(h)}
                                role="option"
                                aria-selected={!!isSelected}
                            >
                                {padTimeUnit(h)}
                            </button>
                        )
                    })}
                </div>
            </div>

            <div
                className="timepicker__column"
                role="group"
                aria-label="Minutes"
            >
                <div className="timepicker__column-header">Min</div>
                <div className="timepicker__scroll">
                    {minutes.map((m) => {
                        const isSelected = current && current.minutes === m
                        return (
                            <button
                                key={m}
                                type="button"
                                className={classNames(
                                    'timepicker__option',
                                    isSelected &&
                                        'timepicker__option--selected'
                                )}
                                onClick={() => onMinuteSelect(m)}
                                role="option"
                                aria-selected={!!isSelected}
                            >
                                {padTimeUnit(m)}
                            </button>
                        )
                    })}
                </div>
            </div>

            {format === '12h' && (
                <div
                    className="timepicker__column timepicker__column--period"
                    role="group"
                    aria-label="Period"
                >
                    <div className="timepicker__column-header">&nbsp;</div>
                    <div className="timepicker__scroll">
                        <button
                            type="button"
                            className={classNames(
                                'timepicker__option',
                                current &&
                                    current.hours < 12 &&
                                    'timepicker__option--selected'
                            )}
                            onClick={() => {
                                if (current && current.hours >= 12) {
                                    onPeriodToggle()
                                }
                            }}
                            role="option"
                            aria-selected={!!current && current.hours < 12}
                        >
                            AM
                        </button>
                        <button
                            type="button"
                            className={classNames(
                                'timepicker__option',
                                current &&
                                    current.hours >= 12 &&
                                    'timepicker__option--selected'
                            )}
                            onClick={() => {
                                if (current && current.hours < 12) {
                                    onPeriodToggle()
                                }
                            }}
                            role="option"
                            aria-selected={!!current && current.hours >= 12}
                        >
                            PM
                        </button>
                    </div>
                </div>
            )}
        </div>
    </div>
)
