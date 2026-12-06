import React from 'react'

export type JsonValue =
    | string
    | number
    | boolean
    | null
    | JsonObject
    | Array<JsonValue>

export interface JsonObject {
    [key: string]: JsonValue
}

export type JsonViewerSize = 'small' | 'medium' | 'large'

export interface JsonViewerProps {
    data: JsonValue
    size?: JsonViewerSize
    collapsed?: boolean | number
    enableSearch?: boolean
    enableCopy?: boolean
    enableLineNumbers?: boolean
    enableCollapse?: boolean
    highlightUpdates?: boolean
    maxHeight?: string | number
    rootName?: string
    indentWidth?: number
    className?: string
    style?: React.CSSProperties
    onSelect?: (path: string[], value: JsonValue) => void
    renderCustom?: (
        value: JsonValue,
        path: string[]
    ) => React.ReactNode | undefined
}
