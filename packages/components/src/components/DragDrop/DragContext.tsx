import React, { createContext, useContext, useMemo, useState } from 'react'

export type DragContextValue<T = unknown> = {
    draggedItem: T | null
    draggedIndex: number | null
    draggedFrom: string | null
    setDraggedItem: (item: T | null) => void
    setDraggedIndex: (index: number | null) => void
    setDraggedFrom: (from: string | null) => void
}

const DragContext = createContext<DragContextValue<unknown> | null>(null)

export const useDragContext = <T = unknown,>() => {
    const context = useContext(DragContext) as DragContextValue<T> | null
    if (!context) {
        throw new Error('Drag components must be used within DragDropProvider')
    }
    return context
}

export type DragDropProviderProps = {
    children: React.ReactNode
}

export const DragDropProvider = ({ children }: DragDropProviderProps) => {
    const [draggedItem, setDraggedItem] = useState<unknown>(null)
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
    const [draggedFrom, setDraggedFrom] = useState<string | null>(null)

    const value = useMemo<DragContextValue<unknown>>(
        () => ({
            draggedItem,
            draggedIndex,
            draggedFrom,
            setDraggedItem,
            setDraggedIndex,
            setDraggedFrom,
        }),
        [draggedItem, draggedIndex, draggedFrom]
    )

    return <DragContext.Provider value={value}>{children}</DragContext.Provider>
}
