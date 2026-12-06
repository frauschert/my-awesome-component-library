import React from 'react'

export type SplitDirection = 'horizontal' | 'vertical'
export type SplitPaneSize = number | string

export interface SplitPaneProps {
    /** Split direction */
    direction?: SplitDirection
    /** Initial sizes of panes (percentages or pixels) */
    initialSizes?: SplitPaneSize[]
    /** Minimum size for each pane in pixels */
    minSizes?: number[]
    /** Maximum size for each pane in pixels */
    maxSizes?: number[]
    /** Allow panes to be collapsed */
    collapsible?: boolean | boolean[]
    /** Collapsed state for each pane */
    collapsed?: boolean[]
    /** Callback when sizes change */
    onSizeChange?: (sizes: number[]) => void
    /** Callback when pane is collapsed/expanded */
    onCollapse?: (index: number, collapsed: boolean) => void
    /** Storage key for persisting layout */
    storageKey?: string
    /** Splitter size in pixels */
    splitterSize?: number
    /** Show gutters between panes */
    showGutters?: boolean
    /** Custom gutter content */
    renderGutter?: (index: number, direction: SplitDirection) => React.ReactNode
    /** Children panes */
    children: React.ReactNode
    /** Additional class name */
    className?: string
}

export interface PaneProps {
    /** Minimum size in pixels */
    minSize?: number
    /** Maximum size in pixels */
    maxSize?: number
    /** Is this pane collapsible */
    collapsible?: boolean
    /** Initial collapsed state */
    collapsed?: boolean
    /** Pane content */
    children: React.ReactNode
    /** Additional class name */
    className?: string
}
