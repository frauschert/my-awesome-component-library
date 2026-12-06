import React, { forwardRef, useMemo } from 'react'
import { classNames } from '../../utility/classnames'
import { ActivityFeedItem } from './ActivityFeedItem'
import type {
    ActivityFeedProps,
    ActivityGroup,
    ActivityItem,
} from './types'
import './ActivityFeed.scss'

export type {
    ActivityType,
    ActivityItem,
    ActivityGroup,
    ActivityFeedProps,
} from './types'

export const ActivityFeed = forwardRef<HTMLDivElement, ActivityFeedProps>(
    (
        {
            activities,
            variant = 'default',
            showAvatars = true,
            showTimestamps = true,
            showIcons = true,
            groupByDate = false,
            filterTypes,
            showUnreadOnly = false,
            iconRenderer,
            onActivityClick,
            onMarkAsRead,
            maxHeight,
            loading = false,
            emptyMessage = 'No activities to display',
            showLoadMore = false,
            onLoadMore,
            loadingMore = false,
            animateNew = false,
            className,
            style,
            ...rest
        },
        ref
    ) => {
        const filteredActivities = useMemo(() => {
            let filtered = [...activities]

            if (filterTypes && filterTypes.length > 0) {
                filtered = filtered.filter((activity) =>
                    filterTypes.includes(activity.type)
                )
            }

            if (showUnreadOnly) {
                filtered = filtered.filter((activity) => !activity.read)
            }

            return filtered
        }, [activities, filterTypes, showUnreadOnly])

        const groupedActivities = useMemo(() => {
            if (!groupByDate) {
                return null
            }

            const groups: ActivityGroup[] = []
            const groupMap = new Map<string, ActivityItem[]>()

            filteredActivities.forEach((activity) => {
                const dateKey = new Date(
                    activity.timestamp
                ).toLocaleDateString()

                if (!groupMap.has(dateKey)) {
                    groupMap.set(dateKey, [])
                }
                groupMap.get(dateKey)?.push(activity)
            })

            groupMap.forEach((items, date) => {
                groups.push({ date, items })
            })

            groups.sort((a, b) => {
                const dateA = new Date(a.items[0].timestamp)
                const dateB = new Date(b.items[0].timestamp)
                return dateB.getTime() - dateA.getTime()
            })

            return groups
        }, [filteredActivities, groupByDate])

        const handleItemActivate = (activity: ActivityItem) => {
            if (onActivityClick) {
                onActivityClick(activity)
            }
            if (onMarkAsRead && !activity.read) {
                onMarkAsRead(activity.id)
            }
        }

        const classes = classNames(
            'activity-feed',
            `activity-feed--${variant}`,
            {
                'activity-feed--loading': loading,
            },
            className
        )

        const containerStyle: React.CSSProperties = {
            ...style,
            ...(maxHeight ? { maxHeight, overflowY: 'auto' } : {}),
        }

        if (loading) {
            return (
                <div
                    ref={ref}
                    className={classes}
                    style={containerStyle}
                    {...rest}
                >
                    <div className="activity-feed__loading">
                        <div className="activity-feed__spinner" />
                        <span>Loading activities...</span>
                    </div>
                </div>
            )
        }

        if (filteredActivities.length === 0) {
            return (
                <div
                    ref={ref}
                    className={classes}
                    style={containerStyle}
                    {...rest}
                >
                    <div className="activity-feed__empty">{emptyMessage}</div>
                </div>
            )
        }

        const renderItem = (activity: ActivityItem, index: number) => (
            <ActivityFeedItem
                key={activity.id}
                activity={activity}
                index={index}
                showIcons={showIcons}
                showAvatars={showAvatars}
                showTimestamps={showTimestamps}
                animateNew={animateNew}
                iconRenderer={iconRenderer}
                hasClickHandler={Boolean(onActivityClick)}
                onItemActivate={handleItemActivate}
            />
        )

        return (
            <div ref={ref} className={classes} style={containerStyle} {...rest}>
                <div className="activity-feed__list">
                    {groupedActivities
                        ? groupedActivities.map((group) => (
                              <div
                                  key={group.date}
                                  className="activity-feed__group"
                              >
                                  <div className="activity-feed__group-header">
                                      {group.date}
                                  </div>
                                  <div className="activity-feed__group-items">
                                      {group.items.map(renderItem)}
                                  </div>
                              </div>
                          ))
                        : filteredActivities.map(renderItem)}
                </div>
                {showLoadMore && onLoadMore && (
                    <div className="activity-feed__load-more">
                        <button
                            type="button"
                            className="activity-feed__load-more-button"
                            onClick={onLoadMore}
                            disabled={loadingMore}
                        >
                            {loadingMore ? (
                                <>
                                    <div className="activity-feed__spinner activity-feed__spinner--small" />
                                    Loading...
                                </>
                            ) : (
                                'Load More'
                            )}
                        </button>
                    </div>
                )}
            </div>
        )
    }
)

ActivityFeed.displayName = 'ActivityFeed'

export default ActivityFeed
