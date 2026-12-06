import React from 'react'

export type NotificationAction = {
    label: string
    onClick: (id: string) => void
    variant?: 'primary' | 'secondary' | 'danger'
}

export type NotificationItem = {
    id: string
    content: React.ReactNode
    variant?: 'info' | 'success' | 'warn' | 'error'
    timestamp: number
    read?: boolean
    title?: string
    actions?: NotificationAction[]
}

export type NotificationCenterProps = {
    /** Maximum number of notifications to store (older ones are removed) */
    maxNotifications?: number
    /** Position of the notification center panel */
    position?: 'right' | 'left'
    /** Custom trigger button (if not provided, uses default bell icon) */
    trigger?: React.ReactNode
    /** Callback when a notification is clicked */
    onNotificationClick?: (notification: NotificationItem) => void
    /** Callback when a notification is removed */
    onNotificationRemove?: (id: string) => void
    /** Callback when all notifications are cleared */
    onClearAll?: () => void
    /** Custom empty state message */
    emptyMessage?: string
    /** Whether to show timestamp */
    showTimestamp?: boolean
    /** Whether to group by date */
    groupByDate?: boolean
    /** Additional CSS class */
    className?: string
}

export type NotificationCenterContextValue = {
    notifications: NotificationItem[]
    addNotification: (
        notification: Omit<NotificationItem, 'id' | 'timestamp'>
    ) => void
    removeNotification: (id: string) => void
    markAsRead: (id: string) => void
    markAllAsRead: () => void
    clearAll: () => void
    unreadCount: number
}
