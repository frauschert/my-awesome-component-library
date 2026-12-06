import React from 'react'
import { classNames } from '../../utility/classnames'
import { CommandItem } from './types'

export interface CommandPaletteListProps {
    listRef: React.RefObject<HTMLUListElement | null>
    itemRefs: React.MutableRefObject<Map<number, HTMLLIElement>>
    grouped: Record<string, CommandItem[]>
    visualOrder: CommandItem[]
    activeIndex: number
    query: string
    emptyStateMessage: string
    showRecentCommands: boolean
    recentCommandIds: string[]
    onActiveIndexChange: (index: number) => void
    onSelectItem: (item: CommandItem) => void
}

export const CommandPaletteList: React.FC<CommandPaletteListProps> = ({
    listRef,
    itemRefs,
    grouped,
    visualOrder,
    activeIndex,
    query,
    emptyStateMessage,
    showRecentCommands,
    recentCommandIds,
    onActiveIndexChange,
    onSelectItem,
}) => {
    if (visualOrder.length === 0) {
        return (
            <div className="command-palette__empty">
                <div className="command-palette__empty-icon">🔍</div>
                <div className="command-palette__empty-message">
                    {emptyStateMessage}
                </div>
                {query && (
                    <div className="command-palette__empty-hint">
                        Try a different search term
                    </div>
                )}
            </div>
        )
    }

    return (
        <ul className="command-palette__list" ref={listRef} role="listbox">
            {Object.entries(grouped).map(([groupName, items]) => (
                <React.Fragment key={groupName}>
                    <li className="command-palette__group" aria-hidden>
                        {groupName}
                    </li>
                    {items.map((item) => {
                        const visualIndex = visualOrder.indexOf(item)
                        const active = visualIndex === activeIndex
                        const isRecent =
                            !query &&
                            showRecentCommands &&
                            recentCommandIds.includes(item.id)

                        return (
                            <li
                                key={item.id}
                                ref={(el) => {
                                    if (el) {
                                        itemRefs.current.set(visualIndex, el)
                                    } else {
                                        itemRefs.current.delete(visualIndex)
                                    }
                                }}
                                role="option"
                                aria-selected={active}
                                data-index={visualIndex}
                                className={classNames('command-palette__item', {
                                    'command-palette__item--active': active,
                                })}
                                onMouseEnter={() =>
                                    onActiveIndexChange(visualIndex)
                                }
                                onMouseDown={(e) => {
                                    // prevent blur before selection fires
                                    e.preventDefault()
                                    onSelectItem(item)
                                }}
                            >
                                {item.icon && (
                                    <div className="command-palette__item-icon">
                                        {item.icon}
                                    </div>
                                )}
                                <div className="command-palette__item-content">
                                    <div className="command-palette__item-title">
                                        {item.title}
                                        {isRecent && (
                                            <span className="command-palette__recent-badge">
                                                Recent
                                            </span>
                                        )}
                                    </div>
                                    {item.description && (
                                        <div className="command-palette__item-desc">
                                            {item.description}
                                        </div>
                                    )}
                                </div>
                                {item.shortcut && (
                                    <div className="command-palette__item-shortcut">
                                        {item.shortcut}
                                    </div>
                                )}
                            </li>
                        )
                    })}
                </React.Fragment>
            ))}
        </ul>
    )
}
