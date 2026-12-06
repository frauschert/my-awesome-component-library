import React, { useState, useCallback, useMemo } from 'react'
import { classNames } from '../../utility/classnames'
import { TreeNodeItem } from './TreeNodeItem'
import type { TreeNode, TreeViewProps } from './types'
import './treeview.scss'

export type { TreeNode, TreeViewProps }

function getAllDescendantIds(node: TreeNode): (string | number)[] {
    const ids: (string | number)[] = [node.id]
    if (node.children) {
        node.children.forEach((child) => {
            ids.push(...getAllDescendantIds(child))
        })
    }
    return ids
}

export const TreeView: React.FC<TreeViewProps> = ({
    data,
    className,
    defaultExpandedKeys = [],
    expandedKeys: controlledExpandedKeys,
    onExpand,
    selectedKeys: controlledSelectedKeys,
    onSelect,
    checkable = false,
    checkedKeys: controlledCheckedKeys,
    onCheck,
    showLine = false,
    showIcon = true,
    selectable = true,
    multiple = false,
    expandOnClickNode = false,
    defaultExpandAll = false,
    renderNode,
    filterText = '',
    onNodeClick,
    onNodeRightClick,
}) => {
    const allNodeIds = useMemo(() => {
        const ids: (string | number)[] = []
        const collectIds = (nodes: TreeNode[]) => {
            nodes.forEach((node) => {
                if (node.children && node.children.length > 0) {
                    ids.push(node.id)
                    collectIds(node.children)
                }
            })
        }
        if (defaultExpandAll) {
            collectIds(data)
        }
        return ids
    }, [data, defaultExpandAll])

    const [internalExpandedKeys, setInternalExpandedKeys] = useState<
        (string | number)[]
    >(defaultExpandAll ? allNodeIds : defaultExpandedKeys)
    const [internalSelectedKeys, setInternalSelectedKeys] = useState<
        (string | number)[]
    >([])
    const [internalCheckedKeys, setInternalCheckedKeys] = useState<
        (string | number)[]
    >([])

    const expandedKeys = controlledExpandedKeys ?? internalExpandedKeys
    const selectedKeys = controlledSelectedKeys ?? internalSelectedKeys
    const checkedKeys = controlledCheckedKeys ?? internalCheckedKeys

    const handleToggleExpand = useCallback(
        (nodeId: string | number) => {
            const newExpandedKeys = expandedKeys.includes(nodeId)
                ? expandedKeys.filter((key) => key !== nodeId)
                : [...expandedKeys, nodeId]

            if (controlledExpandedKeys === undefined) {
                setInternalExpandedKeys(newExpandedKeys)
            }
            onExpand?.(newExpandedKeys)
        },
        [expandedKeys, controlledExpandedKeys, onExpand]
    )

    const handleSelectNode = useCallback(
        (node: TreeNode) => {
            if (!selectable || node.disabled) return

            const newSelectedKeys = multiple
                ? selectedKeys.includes(node.id)
                    ? selectedKeys.filter((key) => key !== node.id)
                    : [...selectedKeys, node.id]
                : selectedKeys.includes(node.id)
                ? []
                : [node.id]

            if (controlledSelectedKeys === undefined) {
                setInternalSelectedKeys(newSelectedKeys)
            }
            onSelect?.(newSelectedKeys, node)
        },
        [selectable, multiple, selectedKeys, controlledSelectedKeys, onSelect]
    )

    const handleCheckNode = useCallback(
        (node: TreeNode, checked: boolean) => {
            if (node.disabled) return

            const descendantIds = getAllDescendantIds(node)
            const newCheckedKeys = checked
                ? [...new Set([...checkedKeys, ...descendantIds])]
                : checkedKeys.filter((key) => !descendantIds.includes(key))

            if (controlledCheckedKeys === undefined) {
                setInternalCheckedKeys(newCheckedKeys)
            }
            onCheck?.(newCheckedKeys, node)
        },
        [checkedKeys, controlledCheckedKeys, onCheck]
    )

    const handleNodeClick = useCallback(
        (node: TreeNode, event: React.MouseEvent) => {
            onNodeClick?.(node, event)

            if (
                expandOnClickNode &&
                node.children &&
                node.children.length > 0
            ) {
                handleToggleExpand(node.id)
            } else if (selectable) {
                handleSelectNode(node)
            }
        },
        [
            expandOnClickNode,
            selectable,
            handleToggleExpand,
            handleSelectNode,
            onNodeClick,
        ]
    )

    const handleNodeRightClick = useCallback(
        (node: TreeNode, event: React.MouseEvent) => {
            event.preventDefault()
            onNodeRightClick?.(node, event)
        },
        [onNodeRightClick]
    )

    const matchesFilter = useCallback(
        (node: TreeNode): boolean => {
            if (!filterText) return true
            return node.label.toLowerCase().includes(filterText.toLowerCase())
        },
        [filterText]
    )

    const hasMatchingDescendant = useCallback(
        (node: TreeNode): boolean => {
            if (matchesFilter(node)) return true
            if (node.children) {
                return node.children.some((child) =>
                    hasMatchingDescendant(child)
                )
            }
            return false
        },
        [matchesFilter]
    )

    const treeClasses = classNames('tree-view', className, {
        'tree-view--show-line': showLine,
        'tree-view--checkable': checkable,
    })

    return (
        <div className={treeClasses}>
            {data.map((node, idx) => (
                <TreeNodeItem
                    key={node.id}
                    node={node}
                    isLast={idx === data.length - 1}
                    expandedKeys={expandedKeys}
                    selectedKeys={selectedKeys}
                    checkedKeys={checkedKeys}
                    filterText={filterText}
                    showLine={showLine}
                    showIcon={showIcon}
                    checkable={checkable}
                    renderNode={renderNode}
                    hasMatchingDescendant={hasMatchingDescendant}
                    onNodeClick={handleNodeClick}
                    onNodeRightClick={handleNodeRightClick}
                    onToggleExpand={handleToggleExpand}
                    onCheckNode={handleCheckNode}
                />
            ))}
            {filterText &&
                data.every((node) => !hasMatchingDescendant(node)) && (
                    <div className="tree-view__empty">
                        No matching nodes found
                    </div>
                )}
        </div>
    )
}

export default TreeView
