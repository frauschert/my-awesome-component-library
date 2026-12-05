/**
 * React hook for using theme-based styles
 */

import { useEffect, useMemo, useState } from 'react'
import { createStyles, type StyleFunction } from './createStyles'
import type { ThemeMode } from './tokens'

/**
 * Hook to create theme-aware styles
 *
 * @example
 * ```tsx
 * const MyComponent = ({ variant }: { variant: 'primary' | 'secondary' }) => {
 *   const styles = useThemeStyles(
 *     (theme, props) => ({
 *       backgroundColor: props.variant === 'primary'
 *         ? theme.primaryColor
 *         : theme.backgroundColor,
 *       color: theme.textColor,
 *       padding: '1rem',
 *       '&:hover': {
 *         backgroundColor: theme.hoverBackgroundColor,
 *       },
 *     }),
 *     'light',
 *     { variant }
 *   )
 *
 *   return <div style={styles.toInlineStyles()}>Content</div>
 * }
 * ```
 */
export function useThemeStyles<T = unknown>(
    stylesFn: StyleFunction<T>,
    themeMode: ThemeMode = 'light',
    props?: T
) {
    return useMemo(() => {
        const stylesInstance = createStyles(stylesFn, themeMode)

        return {
            styles: stylesInstance.getStyles(props),
            css: stylesInstance.toCss(props),
            inlineStyles: stylesInstance.toInlineStyles(props),
        }
    }, [stylesFn, themeMode, props])
}

function readDocumentThemeMode(): ThemeMode {
    if (typeof document === 'undefined') {
        return 'light'
    }

    const isDark =
        document.documentElement.classList.contains('theme--dark') ||
        document.body?.classList.contains('theme--dark')
    return isDark ? 'dark' : 'light'
}

/**
 * Hook to get current theme mode from the document root class (`theme--dark`).
 * Reactively updates when `ThemeWrapper` or Storybook toggles the theme class.
 */
export function useThemeMode(): ThemeMode {
    const [mode, setMode] = useState<ThemeMode>(readDocumentThemeMode)

    useEffect(() => {
        if (typeof document === 'undefined') {
            return
        }

        const update = () => setMode(readDocumentThemeMode())
        update()

        if (typeof MutationObserver === 'undefined') {
            return
        }

        const observer = new MutationObserver(update)
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        })
        if (document.body) {
            observer.observe(document.body, {
                attributes: true,
                attributeFilter: ['class'],
            })
        }

        return () => observer.disconnect()
    }, [])

    return mode
}
