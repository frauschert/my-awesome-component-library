import React from 'react'
import { classNames } from '../../utility/classnames'
import type { NotificationItem } from './types'

export function formatNotificationTimestamp(timestamp: number): string {
    const now = Date.now()
    const diff = now - timestamp
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (seconds < 60) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`

    return new Date(timestamp).toLocaleDateString()
}

type NotificationItemRowProps = {
    notification: NotificationItem
    showTimestamp: boolean
    onClick: (notification: NotificationItem) => void
    onRemove: (id: string, e: React.MouseEvent) => void
}

export const NotificationItemRow: React.FC<NotificationItemRowProps> = ({
    notification,
    showTimestamp,
    onClick,
    onRemove,
}) => (
    <div
        className={classNames(
            'notification-center__item',
            `notification-center__item--${notification.variant || 'info'}`,
            {
                'notification-center__item--unread': !notification.read,
            }
        )}
        onClick={() => onClick(notification)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick(notification)
            }
        }}
    >
        <div className="notification-center__item-indicator" />
        <div className="notification-center__item-content">
            {notification.title && (
                <div className="notification-center__item-title">
                    {notification.title}
                </div>
            )}
            <div className="notification-center__item-text">
                {notification.content}
            </div>
            {showTimestamp && (
                <div className="notification-center__item-timestamp">
                    {formatNotificationTimestamp(notification.timestamp)}
                </div>
            )}
            {notification.actions && notification.actions.length > 0 && (
                <div className="notification-center__item-actions">
                    {notification.actions.map((action, idx) => (
                        <button
                            key={idx}
                            className={classNames(
                                'notification-center__item-action',
                                `notification-center__item-action--${
                                    action.variant || 'secondary'
                                }`
                            )}
                            onClick={(e) => {
                                e.stopPropagation()
                                action.onClick(notification.id)
                            }}
                            type="button"
                        >
                            {action.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
        <button
            className="notification-center__item-remove"
            onClick={(e) => onRemove(notification.id, e)}
            aria-label="Remove notification"
            type="button"
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
            >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
        </button>
    </div>
)
