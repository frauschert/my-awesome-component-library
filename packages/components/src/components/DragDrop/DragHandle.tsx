import React from 'react'

export const GripIcon: React.FC = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
    >
        <circle cx="4" cy="4" r="1.5" />
        <circle cx="4" cy="8" r="1.5" />
        <circle cx="4" cy="12" r="1.5" />
        <circle cx="12" cy="4" r="1.5" />
        <circle cx="12" cy="8" r="1.5" />
        <circle cx="12" cy="12" r="1.5" />
    </svg>
)

export type DragHandleProps = {
    children?: React.ReactNode
    className?: string
}

export const DragHandle: React.FC<DragHandleProps> = ({
    children,
    className = '',
}) => {
    return (
        <div className={`drag-handle ${className}`} draggable={true}>
            {children || <GripIcon />}
        </div>
    )
}
