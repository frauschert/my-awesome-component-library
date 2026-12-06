import React, {
    useRef,
    useState,
    useCallback,
    useEffect,
    Children,
    cloneElement,
    isValidElement,
} from 'react'
import { classNames } from '../../utility/classnames'
import { SplitPaneGutter } from './SplitPaneGutter'
import type { PaneProps, SplitPaneProps } from './types'
import './SplitPane.scss'

export type {
    SplitDirection,
    SplitPaneSize,
    SplitPaneProps,
    PaneProps,
} from './types'

function computeResizedSizes(
    initialSizes: number[],
    leftIndex: number,
    rightIndex: number,
    delta: number,
    containerSize: number,
    minSizes: number[],
    maxSizes: number[]
): number[] {
    if (leftIndex < 0 || rightIndex >= initialSizes.length) {
        return initialSizes
    }

    const safeContainerSize = containerSize > 0 ? containerSize : 100
    const deltaPercent = (delta / safeContainerSize) * 100
    const newSizes = [...initialSizes]

    const minLeftPercent = ((minSizes[leftIndex] || 50) / safeContainerSize) * 100
    const minRightPercent =
        ((minSizes[rightIndex] || 50) / safeContainerSize) * 100
    const maxLeftPercent =
        ((maxSizes[leftIndex] || Infinity) / safeContainerSize) * 100
    const maxRightPercent =
        ((maxSizes[rightIndex] || Infinity) / safeContainerSize) * 100

    const combined = newSizes[leftIndex] + newSizes[rightIndex]
    let newLeftSize = newSizes[leftIndex] + deltaPercent
    let newRightSize = newSizes[rightIndex] - deltaPercent

    if (newLeftSize < minLeftPercent) {
        newLeftSize = minLeftPercent
        newRightSize = combined - minLeftPercent
    } else if (newLeftSize > maxLeftPercent) {
        newLeftSize = maxLeftPercent
        newRightSize = combined - maxLeftPercent
    }

    if (newRightSize < minRightPercent) {
        newRightSize = minRightPercent
        newLeftSize = combined - minRightPercent
    } else if (newRightSize > maxRightPercent) {
        newRightSize = maxRightPercent
        newLeftSize = combined - maxRightPercent
    }

    newSizes[leftIndex] = newLeftSize
    newSizes[rightIndex] = newRightSize
    return newSizes
}

export const Pane: React.FC<PaneProps> = ({ children, className }) => {
    return (
        <div className={classNames('split-pane__pane', className)}>
            {children}
        </div>
    )
}

export const SplitPane: React.FC<SplitPaneProps> = ({
    direction = 'horizontal',
    initialSizes,
    minSizes = [],
    maxSizes = [],
    collapsible = false,
    collapsed: controlledCollapsed,
    onSizeChange,
    onCollapse,
    storageKey,
    splitterSize = 8,
    showGutters = true,
    renderGutter,
    children,
    className,
}) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [dragIndex, setDragIndex] = useState<number>(-1)
    const dragStartPos = useRef<number>(0)
    const initialPaneSizes = useRef<number[]>([])

    const childArray = Children.toArray(children).filter(
        (child) => isValidElement(child) && child.type === Pane
    )
    const paneCount = childArray.length

    const getInitialSizes = useCallback((): number[] => {
        if (storageKey) {
            const stored = localStorage.getItem(storageKey)
            if (stored) {
                try {
                    return JSON.parse(stored)
                } catch (e) {
                    console.warn('Failed to parse stored sizes', e)
                }
            }
        }

        if (initialSizes && initialSizes.length === paneCount) {
            return initialSizes.map((size) => {
                if (typeof size === 'string' && size.endsWith('%')) {
                    return parseFloat(size)
                }
                return Number(size)
            })
        }

        return Array(paneCount).fill(100 / paneCount)
    }, [initialSizes, paneCount, storageKey])

    const [sizes, setSizes] = useState<number[]>(getInitialSizes)
    const [internalCollapsed, setInternalCollapsed] = useState<boolean[]>(
        Array(paneCount).fill(false)
    )

    const isCollapsed =
        controlledCollapsed !== undefined
            ? controlledCollapsed
            : internalCollapsed

    useEffect(() => {
        if (storageKey) {
            localStorage.setItem(storageKey, JSON.stringify(sizes))
        }
    }, [sizes, storageKey])

    const getCollapsible = useCallback(
        (index: number): boolean => {
            if (Array.isArray(collapsible)) {
                return collapsible[index] ?? false
            }
            return collapsible
        },
        [collapsible]
    )

    const handleCollapse = useCallback(
        (index: number) => {
            const newCollapsed = [...isCollapsed]
            newCollapsed[index] = !newCollapsed[index]

            if (controlledCollapsed === undefined) {
                setInternalCollapsed(newCollapsed)
            }

            onCollapse?.(index, newCollapsed[index])

            if (newCollapsed[index]) {
                const collapsedSize = sizes[index]
                const newSizes = [...sizes]
                const nonCollapsedCount =
                    sizes.length - newCollapsed.filter(Boolean).length

                newSizes[index] = 0
                const extraPerPane = collapsedSize / (nonCollapsedCount || 1)

                newSizes.forEach((_, i) => {
                    if (i !== index && !newCollapsed[i]) {
                        newSizes[i] += extraPerPane
                    }
                })

                setSizes(newSizes)
                onSizeChange?.(newSizes)
            } else {
                const targetSize = 100 / paneCount
                const newSizes = [...sizes]
                const nonCollapsedPanes = newSizes
                    .map((_, i) => i)
                    .filter((i) => i !== index && !newCollapsed[i])

                newSizes[index] = targetSize

                const reductionPerPane =
                    targetSize / (nonCollapsedPanes.length || 1)

                nonCollapsedPanes.forEach((i) => {
                    newSizes[i] = Math.max(0, newSizes[i] - reductionPerPane)
                })

                setSizes(newSizes)
                onSizeChange?.(newSizes)
            }
        },
        [
            isCollapsed,
            sizes,
            controlledCollapsed,
            onCollapse,
            onSizeChange,
            paneCount,
        ]
    )

    const handleMouseDown = useCallback(
        (e: React.MouseEvent, index: number) => {
            e.preventDefault()
            setIsDragging(true)
            setDragIndex(index)

            dragStartPos.current =
                direction === 'horizontal' ? e.clientX : e.clientY
            initialPaneSizes.current = [...sizes]

            document.body.style.cursor =
                direction === 'horizontal' ? 'col-resize' : 'row-resize'
        },
        [direction, sizes]
    )

    const handleMouseMove = useCallback(
        (e: MouseEvent) => {
            if (!isDragging || dragIndex === -1 || !containerRef.current) return

            const container = containerRef.current
            const containerSize =
                direction === 'horizontal'
                    ? container.offsetWidth
                    : container.offsetHeight
            const currentPos =
                direction === 'horizontal' ? e.clientX : e.clientY

            const newSizes = computeResizedSizes(
                initialPaneSizes.current,
                dragIndex,
                dragIndex + 1,
                currentPos - dragStartPos.current,
                containerSize,
                minSizes,
                maxSizes
            )

            setSizes(newSizes)
            onSizeChange?.(newSizes)
        },
        [isDragging, dragIndex, direction, minSizes, maxSizes, onSizeChange]
    )

    const handleMouseUp = useCallback(() => {
        if (isDragging) {
            setIsDragging(false)
            setDragIndex(-1)
            document.body.style.cursor = ''
        }
    }, [isDragging])

    useEffect(() => {
        if (!isDragging) return

        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)

        return () => {
            document.removeEventListener('mousemove', handleMouseMove)
            document.removeEventListener('mouseup', handleMouseUp)
            document.body.style.cursor = ''
        }
    }, [isDragging, handleMouseMove, handleMouseUp])

    return (
        <div
            ref={containerRef}
            className={classNames(
                'split-pane',
                `split-pane--${direction}`,
                isDragging && 'split-pane--dragging',
                className
            )}
        >
            {childArray.map((child, index) => {
                const isLastPane = index === paneCount - 1
                const isPaneCollapsed = isCollapsed[index]
                const paneCollapsible = getCollapsible(index)

                return (
                    <React.Fragment key={index}>
                        <div
                            className={classNames(
                                'split-pane__pane-wrapper',
                                isPaneCollapsed &&
                                    'split-pane__pane-wrapper--collapsed'
                            )}
                            style={{
                                [direction === 'horizontal'
                                    ? 'width'
                                    : 'height']: isPaneCollapsed
                                    ? '0%'
                                    : `${sizes[index]}%`,
                            }}
                        >
                            {isValidElement(child) && cloneElement(child)}
                        </div>

                        {!isLastPane && showGutters && (
                            <SplitPaneGutter
                                index={index}
                                direction={direction}
                                splitterSize={splitterSize}
                                isActive={isDragging && dragIndex === index}
                                isCollapsed={Boolean(isPaneCollapsed)}
                                collapsible={paneCollapsible}
                                renderGutter={renderGutter}
                                onMouseDown={handleMouseDown}
                                onCollapse={handleCollapse}
                            />
                        )}
                    </React.Fragment>
                )
            })}
        </div>
    )
}

export default SplitPane
