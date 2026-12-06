import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { classNames } from '../../utility/classnames'
import { JsonNode } from './JsonNode'
import type { JsonViewerProps, JsonValue } from './types'
import './jsonviewer.scss'

export type {
    JsonValue,
    JsonObject,
    JsonViewerSize,
    JsonViewerProps,
} from './types'

function collectCollapsiblePaths(obj: JsonValue, minLevel: number): Set<string> {
    const nodes = new Set<string>()
    const traverse = (curr: JsonValue, path: string[], level: number) => {
        if (typeof curr === 'object' && curr !== null) {
            if (level >= minLevel) {
                nodes.add(path.join('.'))
            }
            const entries = Array.isArray(curr)
                ? curr.map((val, idx) => [String(idx), val] as [string, JsonValue])
                : Object.entries(curr)
            entries.forEach(([key, val]) => {
                traverse(val, [...path, key], level + 1)
            })
        }
    }
    traverse(obj, [], 0)
    return nodes
}

export const JsonViewer: React.FC<JsonViewerProps> = ({
    data,
    size = 'medium',
    collapsed: defaultCollapsed = false,
    enableSearch = true,
    enableCopy = true,
    enableLineNumbers = false,
    enableCollapse = true,
    highlightUpdates = false,
    maxHeight,
    rootName = 'root',
    indentWidth = 20,
    className,
    style,
    onSelect,
    renderCustom,
}) => {
    const [searchTerm, setSearchTerm] = useState('')
    const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set())
    const [copiedNotification, setCopiedNotification] = useState(false)

    // Initialize collapsed state
    useEffect(() => {
        if (typeof defaultCollapsed === 'number' && defaultCollapsed >= 0) {
            setCollapsedNodes(collectCollapsiblePaths(data, defaultCollapsed))
        } else if (defaultCollapsed === true) {
            setCollapsedNodes(new Set(['']))
        }
    }, [defaultCollapsed, data])

    const lineCount = useMemo(
        () => JSON.stringify(data, null, 2)?.split('\n').length ?? 0,
        [data]
    )

    const handleToggle = useCallback((path: string[]) => {
        setCollapsedNodes((prev) => {
            const newSet = new Set(prev)
            const pathKey = path.join('.')
            if (newSet.has(pathKey)) {
                newSet.delete(pathKey)
            } else {
                newSet.add(pathKey)
            }
            return newSet
        })
    }, [])

    const handleCopy = useCallback(() => {
        const jsonString = JSON.stringify(data, null, 2)
        window.navigator.clipboard?.writeText(jsonString).then(() => {
            setCopiedNotification(true)
            setTimeout(() => setCopiedNotification(false), 2000)
        })
    }, [data])

    const handleCollapseAll = useCallback(() => {
        setCollapsedNodes(collectCollapsiblePaths(data, 0))
    }, [data])

    const handleExpandAll = useCallback(() => {
        setCollapsedNodes(new Set())
    }, [])

    const isNodeCollapsed = useCallback(
        (path: string[]) => collapsedNodes.has(path.join('.')),
        [collapsedNodes]
    )

    const viewerClasses = classNames(
        'jsonviewer',
        `jsonviewer--${size}`,
        enableLineNumbers && 'jsonviewer--line-numbers',
        className
    )

    const viewerStyle: React.CSSProperties = {
        ...style,
        ...(maxHeight && {
            maxHeight:
                typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
        }),
    }

    return (
        <div className={viewerClasses} style={viewerStyle}>
            {(enableSearch || enableCopy || enableCollapse) && (
                <div className="jsonviewer__toolbar">
                    {enableSearch && (
                        <input
                            type="text"
                            className="jsonviewer__search"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            aria-label="Search JSON"
                        />
                    )}
                    {enableCollapse && (
                        <div className="jsonviewer__collapse-controls">
                            <button
                                type="button"
                                className="jsonviewer__button"
                                onClick={handleCollapseAll}
                                title="Collapse all"
                                aria-label="Collapse all nodes"
                            >
                                Collapse All
                            </button>
                            <button
                                type="button"
                                className="jsonviewer__button"
                                onClick={handleExpandAll}
                                title="Expand all"
                                aria-label="Expand all nodes"
                            >
                                Expand All
                            </button>
                        </div>
                    )}
                    {enableCopy && (
                        <button
                            type="button"
                            className="jsonviewer__button jsonviewer__button--copy"
                            onClick={handleCopy}
                            title="Copy JSON"
                            aria-label="Copy JSON to clipboard"
                        >
                            {copiedNotification ? '✓ Copied' : 'Copy'}
                        </button>
                    )}
                </div>
            )}
            <div className="jsonviewer__content">
                {enableLineNumbers && (
                    <div className="jsonviewer__line-numbers">
                        {Array.from({ length: lineCount }, (_, i) => (
                            <div key={i} className="jsonviewer__line-number">
                                {i + 1}
                            </div>
                        ))}
                    </div>
                )}
                <div className="jsonviewer__body">
                    <JsonNode
                        keyName={rootName}
                        value={data}
                        path={[]}
                        level={0}
                        isLast={true}
                        isNodeCollapsed={isNodeCollapsed}
                        onToggle={handleToggle}
                        onSelect={onSelect}
                        searchTerm={searchTerm}
                        indentWidth={indentWidth}
                        renderCustom={renderCustom}
                        highlightUpdates={highlightUpdates}
                    />
                </div>
            </div>
        </div>
    )
}

export default JsonViewer
