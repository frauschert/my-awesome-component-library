import React, { useState, useRef, useEffect, useCallback } from 'react'
import Portal from '../Portal'
import { classNames } from '../../utility/classnames'
import {
    FloatingPlacement,
    FloatingPosition,
    calculateFloatingPosition,
} from '../../utility/floating'
import './HoverCard.scss'

export type HoverCardPlacement = FloatingPlacement

export interface HoverCardProps {
    /** Rich content to display inside the card */
    content: React.ReactNode
    /** Element that triggers the hover card */
    children: React.ReactNode
    /** Placement of the card relative to the trigger */
    placement?: HoverCardPlacement
    /** Whether the card is open (controlled) */
    open?: boolean
    /** Default open state (uncontrolled) */
    defaultOpen?: boolean
    /** Called when open state changes */
    onOpenChange?: (open: boolean) => void
    /** Delay before opening the card (ms) */
    openDelay?: number
    /** Delay before closing the card (ms) */
    closeDelay?: number
    /** Offset from the trigger element in pixels */
    offset?: number
    /** Show arrow pointing to the trigger */
    showArrow?: boolean
    /** Additional CSS class for the card */
    className?: string
    /** Disable the hover card */
    disabled?: boolean
    /** Z-index of the card */
    zIndex?: number
}

function HoverCard({
    content,
    children,
    placement = 'bottom',
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    openDelay = 300,
    closeDelay = 200,
    offset = 8,
    showArrow = true,
    className,
    disabled = false,
    zIndex = 1050,
}: HoverCardProps) {
    const [internalOpen, setInternalOpen] = useState(defaultOpen)
    const isControlled = controlledOpen !== undefined
    const isOpen = isControlled ? controlledOpen : internalOpen

    const triggerRef = useRef<HTMLDivElement>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const openTimerRef = useRef<NodeJS.Timeout | null>(null)
    const closeTimerRef = useRef<NodeJS.Timeout | null>(null)
    const [position, setPosition] = useState<FloatingPosition>({
        top: 0,
        left: 0,
    })

    const setOpen = useCallback(
        (open: boolean) => {
            if (disabled) return
            if (!isControlled) {
                setInternalOpen(open)
            }
            onOpenChange?.(open)
        },
        [disabled, isControlled, onOpenChange]
    )

    const clearTimers = useCallback(() => {
        if (openTimerRef.current) {
            clearTimeout(openTimerRef.current)
            openTimerRef.current = null
        }
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current)
            closeTimerRef.current = null
        }
    }, [])

    const handleTriggerMouseEnter = useCallback(() => {
        if (disabled) return
        clearTimers()
        openTimerRef.current = setTimeout(() => {
            setOpen(true)
        }, openDelay)
    }, [disabled, clearTimers, setOpen, openDelay])

    const handleTriggerMouseLeave = useCallback(() => {
        if (disabled) return
        clearTimers()
        closeTimerRef.current = setTimeout(() => {
            setOpen(false)
        }, closeDelay)
    }, [disabled, clearTimers, setOpen, closeDelay])

    // Hover bridge: cancel close when cursor enters the card
    const handleCardMouseEnter = useCallback(() => {
        clearTimers()
    }, [clearTimers])

    const handleCardMouseLeave = useCallback(() => {
        closeTimerRef.current = setTimeout(() => {
            setOpen(false)
        }, closeDelay)
    }, [setOpen, closeDelay])

    const calculatePosition = useCallback(() => {
        if (!triggerRef.current || !cardRef.current) return
        setPosition(
            calculateFloatingPosition(
                triggerRef.current,
                cardRef.current,
                placement,
                offset
            )
        )
    }, [placement, offset])

    // Recalculate position when open
    useEffect(() => {
        if (!isOpen) return

        calculatePosition()

        const handleResize = () => calculatePosition()
        const handleScroll = () => calculatePosition()

        window.addEventListener('resize', handleResize)
        window.addEventListener('scroll', handleScroll, true)

        return () => {
            window.removeEventListener('resize', handleResize)
            window.removeEventListener('scroll', handleScroll, true)
        }
    }, [isOpen, calculatePosition])

    // Close on Escape
    useEffect(() => {
        if (!isOpen) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false)
            }
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, setOpen])

    // Cleanup timers on unmount
    useEffect(() => {
        return () => clearTimers()
    }, [clearTimers])

    const cardContent = isOpen && (
        <div
            ref={cardRef}
            className={classNames('hover-card', className, {
                'hover-card--visible': isOpen,
                [`hover-card--${placement}`]: true,
            })}
            style={{
                position: 'absolute',
                top: `${position.top}px`,
                left: `${position.left}px`,
                zIndex,
                visibility:
                    position.top === 0 && position.left === 0
                        ? 'hidden'
                        : 'visible',
            }}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
            role="dialog"
            aria-modal="false"
        >
            {showArrow && (
                <div
                    className={classNames('hover-card__arrow', {
                        [`hover-card__arrow--${placement}`]: true,
                    })}
                />
            )}
            <div className="hover-card__content">{content}</div>
        </div>
    )

    return (
        <>
            <div
                ref={triggerRef}
                className="hover-card__trigger"
                onMouseEnter={handleTriggerMouseEnter}
                onMouseLeave={handleTriggerMouseLeave}
                aria-haspopup="dialog"
            >
                {children}
            </div>
            {cardContent && (
                <Portal wrapperId="hover-card-portal">{cardContent}</Portal>
            )}
        </>
    )
}

HoverCard.displayName = 'HoverCard'

export default HoverCard
