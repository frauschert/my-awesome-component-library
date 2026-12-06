import React from 'react'
import { classNames } from '../../utility/classnames'
import { SplitDirection } from './types'

export interface SplitPaneGutterProps {
    index: number
    direction: SplitDirection
    splitterSize: number
    isActive: boolean
    isCollapsed: boolean
    collapsible: boolean
    renderGutter?: (index: number, direction: SplitDirection) => React.ReactNode
    onMouseDown: (e: React.MouseEvent, index: number) => void
    onCollapse: (index: number) => void
}

export const SplitPaneGutter: React.FC<SplitPaneGutterProps> = ({
    index,
    direction,
    splitterSize,
    isActive,
    isCollapsed,
    collapsible,
    renderGutter,
    onMouseDown,
    onCollapse,
}) => (
    <div
        className={classNames(
            'split-pane__gutter',
            isActive && 'split-pane__gutter--active'
        )}
        style={{
            [direction === 'horizontal' ? 'width' : 'height']:
                `${splitterSize}px`,
        }}
        onMouseDown={(e) => onMouseDown(e, index)}
    >
        {renderGutter ? (
            renderGutter(index, direction)
        ) : (
            <>
                <div className="split-pane__gutter-line" />
                {collapsible && (
                    <button
                        type="button"
                        className="split-pane__collapse-btn"
                        onClick={() => onCollapse(index)}
                        aria-label={
                            isCollapsed ? 'Expand pane' : 'Collapse pane'
                        }
                    >
                        <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="currentColor"
                            aria-hidden="true"
                        >
                            {direction === 'horizontal' ? (
                                isCollapsed ? (
                                    <path d="M4 2L8 6L4 10V2Z" />
                                ) : (
                                    <path d="M8 2L4 6L8 10V2Z" />
                                )
                            ) : isCollapsed ? (
                                <path d="M2 4L6 8L10 4H2Z" />
                            ) : (
                                <path d="M2 8L6 4L10 8H2Z" />
                            )}
                        </svg>
                    </button>
                )}
            </>
        )}
    </div>
)
