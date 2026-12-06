import React, { useState, useEffect, useMemo } from 'react'
import { classNames } from '../../utility/classnames'
import Portal from '../Portal'
import {
    NotificationCenterProvider,
    useNotificationCenter,
} from './NotificationContext'
import { NotificationItemRow } from './NotificationItemRow'
import type {
    NotificationAction,
    NotificationCenterProps,
    NotificationItem,
} from './types'
import './notification-center.scss'

export { NotificationCenterProvider, useNotificationCenter }
export type { NotificationAction, NotificationCenterProps, NotificationItem }

const BellIcon: React.FC = () => (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
)

const NotificationCenter: React.FC<NotificationCenterProps> = ({
    position = 'right',
    trigger,
    onNotificationClick,
    onNotificationRemove,
    onClearAll,
    emptyMessage = 'No notifications',
    showTimestamp = true,
    groupByDate = true,
    className,
}) => {
    const {
        notifications,
        removeNotification,
        markAsRead,
        markAllAsRead,
        clearAll,
        unreadCount,
    } = useNotificationCenter()

    const [isOpen, setIsOpen] = useState(false)

    // Close on Escape key
    useEffect(() => {
        if (!isOpen) return

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false)
            }
        }

        document.addEventListener('keydown', handleEscape)
        return () => document.removeEventListener('keydown', handleEscape)
    }, [isOpen])

    // Close when clicking outside
    useEffect(() => {
        if (!isOpen) return

        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as HTMLElement
            if (
                !target.closest('.notification-center') &&
                !target.closest('.notification-center__trigger')
            ) {
                setIsOpen(false)
            }
        }

        // Add delay to avoid immediate close on open
        const timeoutId = setTimeout(() => {
            document.addEventListener('mousedown', handleClickOutside)
        }, 100)

        return () => {
            clearTimeout(timeoutId)
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isOpen])

    const handleToggle = () => {
        setIsOpen((prev) => !prev)
        if (!isOpen && unreadCount > 0) {
            setTimeout(() => markAllAsRead(), 500)
        }
    }

    const handleNotificationClick = (notification: NotificationItem) => {
        if (!notification.read) {
            markAsRead(notification.id)
        }
        onNotificationClick?.(notification)
    }

    const handleRemove = (id: string, e: React.MouseEvent) => {
        e.stopPropagation()
        removeNotification(id)
        onNotificationRemove?.(id)
    }

    const handleClearAll = () => {
        clearAll()
        onClearAll?.()
    }

    const groupedNotifications = useMemo(() => {
        if (!groupByDate) {
            return [{ title: '', notifications }]
        }

        const now = Date.now()
        const today = new Date(now).setHours(0, 0, 0, 0)
        const yesterday = today - 24 * 60 * 60 * 1000

        const groups: { title: string; notifications: NotificationItem[] }[] =
            []

        const todayItems = notifications.filter((n) => n.timestamp >= today)
        const yesterdayItems = notifications.filter(
            (n) => n.timestamp >= yesterday && n.timestamp < today
        )
        const olderItems = notifications.filter((n) => n.timestamp < yesterday)

        if (todayItems.length > 0) {
            groups.push({ title: 'Today', notifications: todayItems })
        }
        if (yesterdayItems.length > 0) {
            groups.push({ title: 'Yesterday', notifications: yesterdayItems })
        }
        if (olderItems.length > 0) {
            groups.push({ title: 'Earlier', notifications: olderItems })
        }

        return groups
    }, [notifications, groupByDate])

    return (
        <>
            <button
                type="button"
                className={classNames(
                    'notification-center__trigger',
                    className
                )}
                onClick={handleToggle}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={isOpen}
                aria-haspopup="dialog"
            >
                {trigger || (
                    <div className="notification-center__bell">
                        <BellIcon />
                        {unreadCount > 0 && (
                            <span className="notification-center__badge">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </div>
                )}
            </button>

            {isOpen && (
                <Portal wrapperId="notification-center-portal">
                    <div
                        className={classNames(
                            'notification-center',
                            `notification-center--${position}`,
                            { 'notification-center--open': isOpen }
                        )}
                        role="dialog"
                        aria-label="Notification Center"
                        aria-modal="false"
                    >
                        <div className="notification-center__header">
                            <h2 className="notification-center__title">
                                Notifications
                            </h2>
                            {notifications.length > 0 && (
                                <button
                                    className="notification-center__clear"
                                    onClick={handleClearAll}
                                    type="button"
                                >
                                    Clear all
                                </button>
                            )}
                        </div>

                        <div className="notification-center__body">
                            {notifications.length === 0 ? (
                                <div className="notification-center__empty">
                                    <BellIcon />
                                    <p>{emptyMessage}</p>
                                </div>
                            ) : (
                                <div className="notification-center__list">
                                    {groupedNotifications.map(
                                        (group, groupIndex) => (
                                            <div key={groupIndex}>
                                                {group.title && (
                                                    <div className="notification-center__group-title">
                                                        {group.title}
                                                    </div>
                                                )}
                                                {group.notifications.map(
                                                    (notification) => (
                                                        <NotificationItemRow
                                                            key={
                                                                notification.id
                                                            }
                                                            notification={
                                                                notification
                                                            }
                                                            showTimestamp={
                                                                showTimestamp
                                                            }
                                                            onClick={
                                                                handleNotificationClick
                                                            }
                                                            onRemove={
                                                                handleRemove
                                                            }
                                                        />
                                                    )
                                                )}
                                            </div>
                                        )
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </Portal>
            )}
        </>
    )
}

export default NotificationCenter
