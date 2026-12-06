import React, { useCallback, useEffect, useRef, useState } from 'react'
import { classNames } from '../../utility/classnames'
import { JsonObject, JsonValue } from './types'

export interface JsonNodeProps {
    keyName: string | null
    value: JsonValue
    path: string[]
    level: number
    isLast: boolean
    isNodeCollapsed: (path: string[]) => boolean
    onToggle: (path: string[]) => void
    onSelect?: (path: string[], value: JsonValue) => void
    searchTerm: string
    indentWidth: number
    renderCustom?: (
        value: JsonValue,
        path: string[]
    ) => React.ReactNode | undefined
    highlightUpdates?: boolean
}

const escapeRegExp = (str: string) =>
    str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const highlightMatch = (text: string, searchTerm: string) => {
    if (!searchTerm) return text
    const regex = new RegExp(`(${escapeRegExp(searchTerm)})`, 'gi')
    const lowerTerm = searchTerm.toLowerCase()
    return text.split(regex).map((part, i) =>
        part.toLowerCase() === lowerTerm ? (
            <mark key={i} className="jsonviewer__highlight">
                {part}
            </mark>
        ) : (
            part
        )
    )
}

export const JsonNode: React.FC<JsonNodeProps> = ({
    keyName,
    value,
    path,
    level,
    isLast,
    isNodeCollapsed,
    onToggle,
    onSelect,
    searchTerm,
    indentWidth,
    renderCustom,
    highlightUpdates,
}) => {
    const [isUpdated, setIsUpdated] = useState(false)
    const prevValueRef = useRef(value)

    useEffect(() => {
        if (highlightUpdates && prevValueRef.current !== value) {
            setIsUpdated(true)
            const timer = setTimeout(() => setIsUpdated(false), 1000)
            prevValueRef.current = value
            return () => clearTimeout(timer)
        }
    }, [value, highlightUpdates])

    const handleClick = useCallback(() => {
        onSelect?.(path, value)
    }, [path, value, onSelect])

    const handleToggle = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation()
            onToggle(path)
        },
        [path, onToggle]
    )

    const isObject =
        typeof value === 'object' && value !== null && !Array.isArray(value)
    const isArray = Array.isArray(value)
    const isExpandable = isObject || isArray
    const collapsed = isNodeCollapsed(path)

    const customNode = renderCustom?.(value, path)
    if (customNode) {
        return <div className="jsonviewer__custom-node">{customNode}</div>
    }

    const renderValue = () => {
        if (value === null) {
            return (
                <span className="jsonviewer__value jsonviewer__value--null">
                    null
                </span>
            )
        }
        if (typeof value === 'boolean') {
            return (
                <span className="jsonviewer__value jsonviewer__value--boolean">
                    {value.toString()}
                </span>
            )
        }
        if (typeof value === 'number') {
            return (
                <span className="jsonviewer__value jsonviewer__value--number">
                    {value}
                </span>
            )
        }
        if (typeof value === 'string') {
            return (
                <span className="jsonviewer__value jsonviewer__value--string">
                    &quot;{highlightMatch(value, searchTerm)}&quot;
                </span>
            )
        }
        return null
    }

    const getPreview = () => {
        if (isArray) return collapsed ? `Array[${value.length}]` : ''
        if (isObject) {
            const keys = Object.keys(value as JsonObject)
            return collapsed ? `Object{${keys.length}}` : ''
        }
        return ''
    }

    const getBracket = () => {
        if (isArray) return collapsed ? '[...]' : '['
        if (isObject) return collapsed ? '{...}' : '{'
        return ''
    }

    const getClosingBracket = () => {
        if (isArray) return ']'
        if (isObject) return '}'
        return ''
    }

    const nodeClasses = classNames(
        'jsonviewer__node',
        isUpdated && 'jsonviewer__node--updated',
        isExpandable && 'jsonviewer__node--expandable',
        collapsed && 'jsonviewer__node--collapsed'
    )

    return (
        <div
            className={nodeClasses}
            style={{ marginLeft: `${level * indentWidth}px` }}
        >
            <div className="jsonviewer__line" onClick={handleClick}>
                {isExpandable && (
                    <button
                        type="button"
                        className="jsonviewer__toggle"
                        onClick={handleToggle}
                        aria-label={collapsed ? 'Expand' : 'Collapse'}
                        aria-expanded={!collapsed}
                    >
                        {collapsed ? '▶' : '▼'}
                    </button>
                )}
                {keyName !== null && (
                    <>
                        <span className="jsonviewer__key">
                            {highlightMatch(keyName, searchTerm)}
                        </span>
                        <span className="jsonviewer__colon">: </span>
                    </>
                )}
                {!isExpandable ? (
                    renderValue()
                ) : (
                    <>
                        <span className="jsonviewer__bracket">
                            {getBracket()}
                        </span>
                        {collapsed && (
                            <span className="jsonviewer__preview">
                                {getPreview()}
                            </span>
                        )}
                    </>
                )}
                {!collapsed && isExpandable && (
                    <span className="jsonviewer__comma" />
                )}
                {!isExpandable && !isLast && (
                    <span className="jsonviewer__comma">,</span>
                )}
            </div>
            {!collapsed && isExpandable && (
                <div className="jsonviewer__children">
                    {isArray
                        ? value.map((item, index) => (
                              <JsonNode
                                  key={index}
                                  keyName={null}
                                  value={item}
                                  path={[...path, String(index)]}
                                  level={level + 1}
                                  isLast={index === value.length - 1}
                                  isNodeCollapsed={isNodeCollapsed}
                                  onToggle={onToggle}
                                  onSelect={onSelect}
                                  searchTerm={searchTerm}
                                  indentWidth={indentWidth}
                                  renderCustom={renderCustom}
                                  highlightUpdates={highlightUpdates}
                              />
                          ))
                        : Object.entries(value as JsonObject).map(
                              ([key, val], index, arr) => (
                                  <JsonNode
                                      key={key}
                                      keyName={key}
                                      value={val}
                                      path={[...path, key]}
                                      level={level + 1}
                                      isLast={index === arr.length - 1}
                                      isNodeCollapsed={isNodeCollapsed}
                                      onToggle={onToggle}
                                      onSelect={onSelect}
                                      searchTerm={searchTerm}
                                      indentWidth={indentWidth}
                                      renderCustom={renderCustom}
                                      highlightUpdates={highlightUpdates}
                                  />
                              )
                          )}
                    <div
                        className="jsonviewer__line"
                        style={{ marginLeft: `${level * indentWidth}px` }}
                    >
                        <span className="jsonviewer__bracket">
                            {getClosingBracket()}
                        </span>
                        {!isLast && (
                            <span className="jsonviewer__comma">,</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
