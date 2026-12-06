import React from 'react'

export interface TreeNode {
    id: string | number
    label: string
    children?: TreeNode[]
    icon?: React.ReactNode
    disabled?: boolean
    metadata?: Record<string, unknown>
}

export interface TreeViewProps {
    data: TreeNode[]
    className?: string
    defaultExpandedKeys?: (string | number)[]
    expandedKeys?: (string | number)[]
    onExpand?: (expandedKeys: (string | number)[]) => void
    selectedKeys?: (string | number)[]
    onSelect?: (selectedKeys: (string | number)[], node: TreeNode) => void
    checkable?: boolean
    checkedKeys?: (string | number)[]
    onCheck?: (checkedKeys: (string | number)[], node: TreeNode) => void
    showLine?: boolean
    showIcon?: boolean
    selectable?: boolean
    multiple?: boolean
    expandOnClickNode?: boolean
    defaultExpandAll?: boolean
    renderNode?: (node: TreeNode) => React.ReactNode
    filterText?: string
    onNodeClick?: (node: TreeNode, event: React.MouseEvent) => void
    onNodeRightClick?: (node: TreeNode, event: React.MouseEvent) => void
}
