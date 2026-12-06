import React, { useState, useCallback, useMemo } from 'react'
import type {
    NotificationCenterContextValue,
    NotificationItem,
} from './types'

let notificationIdCounter = 0

function generateNotificationId(): string {
    if (
        typeof crypto !== 'undefined' &&
        typeof crypto.randomUUID === 'function'
    ) {
        return `notif-${crypto.randomUUID()}`
    }
    notificationIdCounter += 1
    return `notif-${Date.now()}-${notificationIdCounter}`
}

const NotificationCenterContext =
    React.createContext<NotificationCenterContextValue | null>(null)

export const useNotificationCenter = () => {
    const context = React.useContext(NotificationCenterContext)
    if (!context) {
        throw new Error(
            'useNotificationCenter must be used within NotificationCenterProvider'
        )
    }
    return context
}

export const NotificationCenterProvider: React.FC<{
    children: React.ReactNode
    maxNotifications?: number
}> = ({ children, maxNotifications = 50 }) => {
    const [notifications, setNotifications] = useState<NotificationItem[]>([])

    const addNotification = useCallback(
        (notification: Omit<NotificationItem, 'id' | 'timestamp'>) => {
            const newNotification: NotificationItem = {
                ...notification,
                id: generateNotificationId(),
                timestamp: Date.now(),
                read: false,
            }

            setNotifications((prev) => {
                const updated = [newNotification, ...prev]
                return updated.slice(0, maxNotifications)
            })
        },
        [maxNotifications]
    )

    const removeNotification = useCallback((id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, [])

    const markAsRead = useCallback((id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        )
    }, [])

    const markAllAsRead = useCallback(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    }, [])

    const clearAll = useCallback(() => {
        setNotifications([])
    }, [])

    const unreadCount = useMemo(
        () => notifications.filter((n) => !n.read).length,
        [notifications]
    )

    const value = useMemo(
        () => ({
            notifications,
            addNotification,
            removeNotification,
            markAsRead,
            markAllAsRead,
            clearAll,
            unreadCount,
        }),
        [
            notifications,
            addNotification,
            removeNotification,
            markAsRead,
            markAllAsRead,
            clearAll,
            unreadCount,
        ]
    )

    return (
        <NotificationCenterContext.Provider value={value}>
            {children}
        </NotificationCenterContext.Provider>
    )
}
