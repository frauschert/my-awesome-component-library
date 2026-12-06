import React from 'react'
import { classNames } from '../../utility/classnames'
import { ActivityItem, ActivityType } from './types'

const DEFAULT_ICONS: Record<ActivityType, string> = {
    comment: '💬',
    like: '❤️',
    share: '🔄',
    follow: '👤',
    upload: '📤',
    download: '📥',
    edit: '✏️',
    delete: '🗑️',
    create: '✨',
    update: '🔄',
    login: '🔑',
    logout: '🚪',
    error: '❌',
    warning: '⚠️',
    success: '✅',
    info: 'ℹ️',
}

function formatTimestamp(timestamp: Date | string): string {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return date.toLocaleDateString()
}

export interface ActivityFeedItemProps {
    activity: ActivityItem
    index: number
    showIcons: boolean
    showAvatars: boolean
    showTimestamps: boolean
    animateNew: boolean
    iconRenderer?: (type: ActivityType) => React.ReactNode
    hasClickHandler: boolean
    onItemActivate: (activity: ActivityItem) => void
}

export const ActivityFeedItem: React.FC<ActivityFeedItemProps> = ({
    activity,
    index,
    showIcons,
    showAvatars,
    showTimestamps,
    animateNew,
    iconRenderer,
    hasClickHandler,
    onItemActivate,
}) => {
    const itemClasses = classNames(
        'activity-feed__item',
        `activity-feed__item--${activity.type}`,
        {
            'activity-feed__item--unread': !activity.read,
            'activity-feed__item--clickable': !!(
                hasClickHandler || activity.link
            ),
            'activity-feed__item--animate-in': animateNew && index < 5,
        }
    )

    const icon = activity.icon
        ? activity.icon
        : iconRenderer
        ? iconRenderer(activity.type)
        : DEFAULT_ICONS[activity.type] || '•'

    return (
        <div
            className={itemClasses}
            onClick={() => onItemActivate(activity)}
            role={hasClickHandler ? 'button' : undefined}
            tabIndex={hasClickHandler ? 0 : undefined}
            onKeyDown={(e) => {
                if (hasClickHandler && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    onItemActivate(activity)
                }
            }}
            style={
                animateNew && index < 5
                    ? ({
                          '--animation-delay': `${index * 0.1}s`,
                      } as React.CSSProperties)
                    : undefined
            }
        >
            {showIcons && <div className="activity-feed__icon">{icon}</div>}
            <div className="activity-feed__content">
                <div className="activity-feed__header">
                    {showAvatars && activity.user?.avatar && (
                        <img
                            src={activity.user.avatar}
                            alt={activity.user.name}
                            className="activity-feed__avatar"
                        />
                    )}
                    <div className="activity-feed__info">
                        <div className="activity-feed__title">
                            {activity.user && (
                                <span className="activity-feed__user">
                                    {activity.user.name}
                                </span>
                            )}
                            <span className="activity-feed__action">
                                {activity.title}
                            </span>
                        </div>
                        {activity.description && (
                            <div className="activity-feed__description">
                                {activity.description}
                            </div>
                        )}
                    </div>
                </div>
                {showTimestamps && (
                    <div className="activity-feed__timestamp">
                        {formatTimestamp(activity.timestamp)}
                    </div>
                )}
            </div>
            {!activity.read && (
                <div className="activity-feed__unread-indicator" />
            )}
        </div>
    )
}
