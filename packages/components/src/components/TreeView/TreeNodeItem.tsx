import React from 'react'
import { classNames } from '../../utility/classnames'
import type { TreeNode } from './types'

const ChevronRight: React.FC = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
    >
        <path
            d="M6 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
        />
    </svg>
)

const ChevronDown: React.FC = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
    >
        <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="none"
        />
    </svg>
)

const FolderIcon: React.FC = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
    >
        <path d="M1 3h5l1 2h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V3z" />
    </svg>
)

const FileIcon: React.FC = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
    >
        <path d="M3 1h6l4 4v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" />
    </svg>
)

interface TreeNodeItemProps {
    node: TreeNode
    level?: number
    isLast?: boolean
    parentLines?: boolean[]
    expandedKeys: (string | number)[]
    selectedKeys: (string | number)[]
    checkedKeys: (string | number)[]
    filterText: string
    showLine: boolean
    showIcon: boolean
    checkable: boolean
    renderNode?: (node: TreeNode) => React.ReactNode
    hasMatchingDescendant: (node: TreeNode) => boolean
    onNodeClick: (node: TreeNode, event: React.MouseEvent) => void
    onNodeRightClick: (node: TreeNode, event: React.MouseEvent) => void
    onToggleExpand: (nodeId: string | number) => void
    onCheckNode: (node: TreeNode, checked: boolean) => void
}

export const TreeNodeItem: React.FC<TreeNodeItemProps> = ({
    node,
    level = 0,
    isLast = false,
    parentLines = [],
    expandedKeys,
    selectedKeys,
    checkedKeys,
    filterText,
    showLine,
    showIcon,
    checkable,
    renderNode,
    hasMatchingDescendant,
    onNodeClick,
    onNodeRightClick,
    onToggleExpand,
    onCheckNode,
}) => {
    const hasChildren = Boolean(node.children && node.children.length > 0)
    const isExpanded = expandedKeys.includes(node.id)
    const isSelected = selectedKeys.includes(node.id)
    const isChecked = checkedKeys.includes(node.id)
    const shouldDisplay = !filterText || hasMatchingDescendant(node)

    if (!shouldDisplay) return null

    const nodeClasses = classNames('tree-node', {
        'tree-node--selected': isSelected,
        'tree-node--disabled': node.disabled,
        'tree-node--expanded': isExpanded,
    })

    const contentClasses = classNames('tree-node__content', {
        'tree-node__content--has-children': hasChildren,
    })

    return (
        <div className={nodeClasses}>
            <div
                className={contentClasses}
                style={{ paddingLeft: `${level * 20 + 4}px` }}
                onClick={(e) => !node.disabled && onNodeClick(node, e)}
                onContextMenu={(e) =>
                    !node.disabled && onNodeRightClick(node, e)
                }
            >
                {showLine && (
                    <div className="tree-node__lines">
                        {parentLines.map((hasLine, idx) => (
                            <span
                                key={idx}
                                className={classNames(
                                    'tree-node__line-segment',
                                    {
                                        'tree-node__line-segment--visible':
                                            hasLine,
                                    }
                                )}
                            />
                        ))}
                        <span
                            className={classNames(
                                'tree-node__line-segment',
                                'tree-node__line-segment--branch',
                                {
                                    'tree-node__line-segment--last': isLast,
                                }
                            )}
                        />
                    </div>
                )}

                {hasChildren ? (
                    <span
                        className="tree-node__expand-icon"
                        onClick={(e) => {
                            e.stopPropagation()
                            onToggleExpand(node.id)
                        }}
                    >
                        {isExpanded ? <ChevronDown /> : <ChevronRight />}
                    </span>
                ) : (
                    <span className="tree-node__expand-icon tree-node__expand-icon--placeholder" />
                )}

                {checkable && (
                    <input
                        type="checkbox"
                        className="tree-node__checkbox"
                        checked={isChecked}
                        disabled={node.disabled}
                        onChange={(e) => {
                            e.stopPropagation()
                            onCheckNode(node, e.target.checked)
                        }}
                    />
                )}

                {showIcon && (
                    <span className="tree-node__icon">
                        {node.icon ||
                            (hasChildren ? <FolderIcon /> : <FileIcon />)}
                    </span>
                )}

                <span className="tree-node__label">
                    {renderNode ? renderNode(node) : node.label}
                </span>
            </div>

            {hasChildren && isExpanded && node.children && (
                <div className="tree-node__children">
                    {node.children.map((child, idx) => (
                        <TreeNodeItem
                            key={child.id}
                            node={child}
                            level={level + 1}
                            isLast={
                                idx ===
                                (node.children ? node.children.length - 1 : 0)
                            }
                            parentLines={[...parentLines, !isLast]}
                            expandedKeys={expandedKeys}
                            selectedKeys={selectedKeys}
                            checkedKeys={checkedKeys}
                            filterText={filterText}
                            showLine={showLine}
                            showIcon={showIcon}
                            checkable={checkable}
                            renderNode={renderNode}
                            hasMatchingDescendant={hasMatchingDescendant}
                            onNodeClick={onNodeClick}
                            onNodeRightClick={onNodeRightClick}
                            onToggleExpand={onToggleExpand}
                            onCheckNode={onCheckNode}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
