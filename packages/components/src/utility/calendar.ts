export type CalendarDateFormat = 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD'

export const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const

export const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
] as const

export function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getDate() === b.getDate() &&
        a.getMonth() === b.getMonth() &&
        a.getFullYear() === b.getFullYear()
    )
}

export function formatCalendarDate(
    date: Date | undefined,
    dateFormat: CalendarDateFormat = 'MM/DD/YYYY'
): string {
    if (!date) return ''

    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()

    switch (dateFormat) {
        case 'DD/MM/YYYY':
            return `${day}/${month}/${year}`
        case 'YYYY-MM-DD':
            return `${year}-${month}-${day}`
        case 'MM/DD/YYYY':
        default:
            return `${month}/${day}/${year}`
    }
}

export function isDateOutOfBounds(
    date: Date,
    minDate?: Date,
    maxDate?: Date
): boolean {
    if (minDate && date < minDate) return true
    if (maxDate && date > maxDate) return true
    return false
}

export function getDaysInMonth(year: number, month: number): Date[] {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: Date[] = []

    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        days.push(new Date(year, month - 1, prevMonthLastDay - i))
    }

    for (let i = 1; i <= daysInMonth; i++) {
        days.push(new Date(year, month, i))
    }

    const remainingDays = 42 - days.length // 6 rows * 7 days
    for (let i = 1; i <= remainingDays; i++) {
        days.push(new Date(year, month + 1, i))
    }

    return days
}
