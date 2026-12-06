import React from 'react'
import { useOnClickOutside as useClickOutside } from '@frauschert/react-hooks'

export interface WithClickOutsideOptions {
    onOutsideClick?: (e: MouseEvent | TouchEvent) => void
}

export function withClickOutside<
    P extends object & { onOutsideClick?: (e: MouseEvent | TouchEvent) => void }
>(Component: React.ComponentType<P>, options: WithClickOutsideOptions = {}) {
    const Wrapped: React.FC<P> = (props) => {
        const ref = React.useRef<HTMLDivElement>(null)

        const handler = props.onOutsideClick || options.onOutsideClick

        useClickOutside(ref, (e: MouseEvent | TouchEvent) => {
            handler?.(e)
        })

        return (
            <div ref={ref} data-hoc="withClickOutside">
                <Component {...props} />
            </div>
        )
    }

    const name = Component.displayName || Component.name || 'Component'
    Wrapped.displayName = `withClickOutside(${name})`
    return Wrapped
}
