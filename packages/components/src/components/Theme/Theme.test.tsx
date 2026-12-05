import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { axe } from 'jest-axe'
import ThemeProvider from './ThemeProvider'
import ThemeSwitcher from './ThemeSwitcher'
import { useTheme } from './ThemeContext'

// Mock localStorage
const localStorageMock = (() => {
    let store: Record<string, string> = {}
    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value
        },
        removeItem: (key: string) => {
            delete store[key]
        },
        clear: () => {
            store = {}
        },
    }
})()

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
})

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
    })),
})

describe('Theme System', () => {
    beforeEach(() => {
        localStorageMock.clear()
        document.documentElement.className = ''
    })

    describe('ThemeProvider', () => {
        it('applies light theme by default', () => {
            render(
                <ThemeProvider>
                    <div>Content</div>
                </ThemeProvider>
            )

            expect(
                document.documentElement.classList.contains('theme--light')
            ).toBe(true)
        })

        it('provides theme context', () => {
            const TestComponent = () => {
                const [{ theme }] = useTheme()
                return <div>Current theme: {theme}</div>
            }

            render(
                <ThemeProvider>
                    <TestComponent />
                </ThemeProvider>
            )

            expect(screen.getByText(/Current theme:/)).toBeInTheDocument()
        })
    })

    describe('ThemeSwitcher - Buttons Variant', () => {
        it('renders all theme options', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                </ThemeProvider>
            )

            expect(screen.getByText('Light')).toBeInTheDocument()
            expect(screen.getByText('Dark')).toBeInTheDocument()
            expect(screen.getByText('Auto')).toBeInTheDocument()
        })

        it('switches to dark theme when clicked', async () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                </ThemeProvider>
            )

            const darkButton = screen.getByText('Dark')
            fireEvent.click(darkButton)

            await waitFor(() => {
                expect(
                    document.documentElement.classList.contains('theme--dark')
                ).toBe(true)
            })
        })

        it('shows active state on current theme', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                </ThemeProvider>
            )

            const lightButton = screen.getByLabelText('light theme')
            expect(lightButton).toHaveClass('theme-switcher__button--active')
        })

        it('hides labels when showLabels is false', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" showLabels={false} />
                </ThemeProvider>
            )

            expect(screen.queryByText('Light')).not.toBeInTheDocument()
            expect(screen.queryByText('Dark')).not.toBeInTheDocument()
        })

        it('applies size classes', () => {
            const { container } = render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" size="lg" />
                </ThemeProvider>
            )

            const switcher = container.querySelector('.theme-switcher')
            expect(switcher).toHaveClass('theme-switcher--lg')
        })
    })

    describe('ThemeSwitcher - Select Variant', () => {
        it('renders as a select element', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="select" />
                </ThemeProvider>
            )

            const select = screen.getByRole('combobox')
            expect(select).toBeInTheDocument()
        })

        it('changes theme via select', async () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="select" />
                </ThemeProvider>
            )

            const select = screen.getByRole('combobox') as HTMLSelectElement
            fireEvent.change(select, { target: { value: 'dark' } })

            await waitFor(() => {
                expect(select.value).toBe('dark')
            })
        })
    })

    describe('ThemeSwitcher - Toggle Variant', () => {
        it('renders as a toggle button', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="toggle" />
                </ThemeProvider>
            )

            const toggle = screen.getByRole('button')
            expect(toggle).toBeInTheDocument()
        })

        it('toggles between light and dark', async () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="toggle" />
                </ThemeProvider>
            )

            const toggle = screen.getByRole('button')

            // Should start with light theme, so button should switch to dark
            expect(toggle).toHaveAttribute('aria-label', 'Switch to dark theme')

            fireEvent.click(toggle)

            await waitFor(() => {
                expect(
                    document.documentElement.classList.contains('theme--dark')
                ).toBe(true)
            })
        })
    })

    describe('LocalStorage Persistence', () => {
        it('saves theme preference to localStorage', async () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                </ThemeProvider>
            )

            const darkButton = screen.getByText('Dark')
            fireEvent.click(darkButton)

            await waitFor(() => {
                expect(localStorageMock.getItem('app-theme')).toBe('dark')
            })
        })

        it('loads theme from localStorage on mount', async () => {
            localStorageMock.setItem('app-theme', 'dark')

            render(
                <ThemeProvider>
                    <div>Content</div>
                </ThemeProvider>
            )

            await waitFor(() => {
                expect(
                    document.documentElement.classList.contains('theme--dark')
                ).toBe(true)
            })
        })
    })

    describe('System Preference', () => {
        it('respects system dark mode preference with auto', async () => {
            // Mock dark mode preference
            window.matchMedia = jest.fn().mockImplementation((query) => ({
                matches: query === '(prefers-color-scheme: dark)',
                media: query,
                onchange: null,
                addListener: jest.fn(),
                removeListener: jest.fn(),
                addEventListener: jest.fn(),
                removeEventListener: jest.fn(),
                dispatchEvent: jest.fn(),
            }))

            const ResolvedThemeDisplay = () => {
                const [{ resolvedTheme }] = useTheme()
                return <div data-testid="resolved-theme">{resolvedTheme}</div>
            }

            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                    <ResolvedThemeDisplay />
                </ThemeProvider>
            )

            const autoButton = screen.getByText('Auto')
            fireEvent.click(autoButton)

            await waitFor(() => {
                expect(
                    document.documentElement.classList.contains('theme--dark')
                ).toBe(true)
                expect(screen.getByTestId('resolved-theme')).toHaveTextContent(
                    'dark'
                )
            })
        })
    })

    describe('Accessibility', () => {
        it('has proper ARIA labels', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                </ThemeProvider>
            )

            expect(screen.getByLabelText('light theme')).toBeInTheDocument()
            expect(screen.getByLabelText('dark theme')).toBeInTheDocument()
            expect(screen.getByLabelText('auto theme')).toBeInTheDocument()
        })

        it('has proper ARIA pressed state', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                </ThemeProvider>
            )

            const lightButton = screen.getByLabelText('light theme')
            expect(lightButton).toHaveAttribute('aria-pressed', 'true')
        })

        it('select has proper ARIA label', () => {
            render(
                <ThemeProvider>
                    <ThemeSwitcher variant="select" />
                </ThemeProvider>
            )

            const select = screen.getByLabelText('Select theme')
            expect(select).toBeInTheDocument()
        })

        it('has no accessibility violations across variants', async () => {
            const { container } = render(
                <ThemeProvider>
                    <ThemeSwitcher variant="buttons" />
                    <ThemeSwitcher variant="select" />
                    <ThemeSwitcher variant="toggle" />
                </ThemeProvider>
            )
            expect(await axe(container)).toHaveNoViolations()
        })
    })
})
