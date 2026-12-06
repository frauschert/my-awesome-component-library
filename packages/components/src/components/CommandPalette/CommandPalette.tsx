import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useControllableState } from '@frauschert/react-hooks'
import Portal from '../Portal'
import { classNames } from '../../utility/classnames'
import { CommandPaletteList } from './CommandPaletteList'
import type { CommandItem, CommandPaletteProps } from './types'
import './command-palette.scss'

export type { CommandItem, CommandPaletteProps } from './types'

const DEFAULT_MAX = 10

function useShortcut(key: string, handler: (e: KeyboardEvent) => void) {
    useEffect(() => {
        const fn = (e: KeyboardEvent) => {
            const platform =
                typeof window !== 'undefined'
                    ? (
                          window.navigator as Navigator & {
                              userAgentData?: { platform?: string }
                          }
                      ).userAgentData?.platform ?? window.navigator.userAgent
                    : ''
            const isMac = /mac/i.test(platform)
            const modifier = isMac ? e.metaKey : e.ctrlKey
            if (modifier && e.key.toLowerCase() === key.toLowerCase()) {
                handler(e)
            }
        }
        window.addEventListener('keydown', fn)
        return () => window.removeEventListener('keydown', fn)
    }, [key, handler])
}

function fuzzyMatch(term: string, text: string) {
    if (!term) return true
    term = term.toLowerCase()
    text = text.toLowerCase()
    let i = 0
    for (const ch of text) {
        if (ch === term[i]) {
            i++
            if (i === term.length) return true
        }
    }
    return false
}

const CommandPalette = ({
    commands,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    placeholder = 'Search commands...',
    maxResults = DEFAULT_MAX,
    shortcut = 'Ctrl+K',
    ariaLabel = 'Command Palette',
    emptyStateMessage = 'No commands found',
    showRecentCommands = true,
    maxRecentCommands = 5,
}: CommandPaletteProps) => {
    const { value: isOpen, setValue: setOpen } = useControllableState({
        value: controlledOpen,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    })

    const [query, setQuery] = useState('')
    const [activeIndex, setActiveIndex] = useState(0)
    const [recentCommandIds, setRecentCommandIds] = useState<string[]>([])

    const inputRef = useRef<HTMLInputElement | null>(null)
    const listRef = useRef<HTMLUListElement | null>(null)
    const itemRefs = useRef<Map<number, HTMLLIElement>>(new Map())

    useShortcut('k', (e) => {
        // don't open when typing in inputs
        const tag = (e.target as HTMLElement).tagName
        if (
            tag === 'INPUT' ||
            tag === 'TEXTAREA' ||
            (e.target as HTMLElement).isContentEditable
        )
            return
        e.preventDefault()
        setOpen(true)
    })

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 0)
        } else {
            setQuery('')
            setActiveIndex(0)
        }
    }, [isOpen])

    const filtered = useMemo(() => {
        if (!query && showRecentCommands && recentCommandIds.length > 0) {
            const recentCommands = recentCommandIds
                .map((id) => commands.find((c) => c.id === id))
                .filter((c): c is CommandItem => c !== undefined)
                .slice(0, maxRecentCommands)

            const recentIds = new Set(recentCommands.map((c) => c.id))
            const otherCommands = commands
                .filter((c) => !recentIds.has(c.id))
                .slice(0, maxResults - recentCommands.length)

            return [...recentCommands, ...otherCommands]
        }

        return commands
            .filter(
                (c) =>
                    fuzzyMatch(query, c.title) ||
                    fuzzyMatch(query, c.description || '')
            )
            .slice(0, maxResults)
    }, [
        commands,
        query,
        maxResults,
        showRecentCommands,
        recentCommandIds,
        maxRecentCommands,
    ])

    const grouped = useMemo(() => {
        const groups: Record<string, CommandItem[]> = {}
        for (const c of filtered) {
            const g = c.group || 'General'
            groups[g] = groups[g] || []
            groups[g].push(c)
        }
        return groups
    }, [filtered])

    const visualOrder = useMemo(() => {
        const result: CommandItem[] = []
        for (const items of Object.values(grouped)) {
            result.push(...items)
        }
        return result
    }, [grouped])

    useEffect(() => {
        if (activeIndex >= visualOrder.length) setActiveIndex(0)
    }, [visualOrder.length, activeIndex])

    useEffect(() => {
        const activeElement = itemRefs.current.get(activeIndex)
        if (
            activeElement &&
            listRef.current &&
            typeof activeElement.scrollIntoView === 'function'
        ) {
            activeElement.scrollIntoView({
                block: 'nearest',
                behavior: 'smooth',
            })
        }
    }, [activeIndex])

    const selectCommand = useCallback(
        (item: CommandItem) => {
            setRecentCommandIds((prev) => {
                const withoutCurrent = prev.filter((id) => id !== item.id)
                return [item.id, ...withoutCurrent].slice(0, maxRecentCommands)
            })
            item.onSelect?.()
            setOpen(false)
        },
        [maxRecentCommands, setOpen]
    )

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen) return
        if (e.key === 'Escape') {
            e.preventDefault()
            e.stopPropagation()
            setOpen(false)
        } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            e.stopPropagation()
            if (visualOrder.length === 0) return
            setActiveIndex((i) => (i + 1) % visualOrder.length)
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            e.stopPropagation()
            if (visualOrder.length === 0) return
            setActiveIndex(
                (i) => (i - 1 + visualOrder.length) % visualOrder.length
            )
        } else if (e.key === 'Enter') {
            e.preventDefault()
            e.stopPropagation()
            const item = visualOrder[activeIndex]
            if (item) {
                selectCommand(item)
            }
        }
    }

    if (!isOpen) return null

    return (
        <Portal wrapperId="command-palette-portal">
            <div
                className={classNames('command-palette__overlay', {
                    'command-palette__overlay--visible': isOpen,
                })}
                role="dialog"
                aria-label={ariaLabel}
            >
                <div
                    className="command-palette__backdrop"
                    onClick={() => setOpen(false)}
                />
                <div className="command-palette__container">
                    <div className="command-palette__input-wrap">
                        <input
                            ref={inputRef}
                            className="command-palette__input"
                            placeholder={placeholder}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleInputKeyDown}
                            aria-label={placeholder}
                        />
                        <div className="command-palette__shortcut">
                            {shortcut}
                        </div>
                    </div>
                    <CommandPaletteList
                        listRef={listRef}
                        itemRefs={itemRefs}
                        grouped={grouped}
                        visualOrder={visualOrder}
                        activeIndex={activeIndex}
                        query={query}
                        emptyStateMessage={emptyStateMessage}
                        showRecentCommands={showRecentCommands}
                        recentCommandIds={recentCommandIds}
                        onActiveIndexChange={setActiveIndex}
                        onSelectItem={selectCommand}
                    />
                </div>
            </div>
        </Portal>
    )
}

export default CommandPalette
