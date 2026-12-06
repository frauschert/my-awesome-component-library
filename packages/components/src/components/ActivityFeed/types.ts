import React from 'react'

export type ActivityType =
    | 'comment'
    | 'like'
    | 'share'
    | 'follow'
    | 'upload'
    | 'download'
    | 'edit'
    | 'delete'
    | 'create'
    | 'update'
    | 'login'
    | 'logout'
    | 'error'
    | 'warning'
    | 'success'
    | 'info'

export interface ActivityItem {
    id: string | number
    type: ActivityType
    user?: {
        name: string
        avatar?: string
        role?: string
    }
    title: string
    description?: string
    timestamp: Date | string
    icon?: React.ReactNode
    link?: string
    metadata?: Record<string, unknown>
    read?: boolean
}

export interface ActivityGroup {
    date: string
    items: ActivityItem[]
}

export interface ActivityFeedProps {
    /** Array of activity items */
    activities: ActivityItem[]
    /** Visual variant */
    variant?: 'default' | 'compact' | 'detailed' | 'timeline'
    /** Show avatars */
    showAvatars?: boolean
    /** Show timestamps */
    showTimestamps?: boolean
    /** Show type icons */
    showIcons?: boolean
    /** Group activities by date */
    groupByDate?: boolean
    /** Filter by activity type */
    filterTypes?: ActivityType[]
    /** Show only unread items */
    showUnreadOnly?: boolean
    /** Custom icon renderer */
    iconRenderer?: (type: ActivityType) => React.ReactNode
    /** Callback when activity is clicked */
    onActivityClick?: (activity: ActivityItem) => void
    /** Callback when activity is marked as read */
    onMarkAsRead?: (activityId: string | number) => void
    /** Maximum height (enables scrolling) */
    maxHeight?: string | number
    /** Loading state */
    loading?: boolean
    /** Empty state message */
    emptyMessage?: string
    /** Show load more button */
    showLoadMore?: boolean
    /** Load more callback */
    onLoadMore?: () => void
    /** Loading more state */
    loadingMore?: boolean
    /** Animate new items */
    animateNew?: boolean
    /** Custom className */
    className?: string
    /** Custom styles */
    style?: React.CSSProperties
}
