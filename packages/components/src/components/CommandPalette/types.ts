import React from 'react'

export interface CommandItem {
    id: string
    title: string
    description?: string
    icon?: React.ReactNode
    shortcut?: string
    group?: string
    onSelect?: () => void
}

export interface CommandPaletteProps {
    commands: CommandItem[]
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    placeholder?: string
    maxResults?: number
    shortcut?: string // display text like 'Ctrl+K'
    ariaLabel?: string
    emptyStateMessage?: string
    showRecentCommands?: boolean
    maxRecentCommands?: number
}
