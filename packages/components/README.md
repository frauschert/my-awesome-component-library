# @frauschert/my-awesome-component-library

Accessible, themeable React UI component library built with TypeScript, Sass, and Vite.

## Installation

```bash
yarn add @frauschert/my-awesome-component-library
# or
npm install @frauschert/my-awesome-component-library
```

Import the stylesheet once at your application entry point:

```tsx
import '@frauschert/my-awesome-component-library/styles'
```

## Toast Quick Start

Wrap your app once with `ToastProvider` and trigger notifications with `notify`:

```tsx
import { ToastProvider, notify } from '@frauschert/my-awesome-component-library'

export function App() {
    return (
        <ToastProvider position="bottom-right" maxVisible={3} dismissOnEscape>
            <button
                type="button"
                onClick={() =>
                    notify({
                        content: 'Saved!',
                        variant: 'success',
                        duration: 3000,
                    })
                }
            >
                Show toast
            </button>
        </ToastProvider>
    )
}
```

### Provider Props
- `position`: `'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'`
- `maxVisible?: number` — shows only the last N toasts per position
- `dismissOnEscape?: boolean` (default `true`) — Escape key dismisses the most recent toast

### Toast Options
- `content: ReactNode` (required)
- `duration?: number` — milliseconds; `< 0` disables auto-dismiss
- `position?:` overrides provider default
- `variant?: 'info' | 'success' | 'warn' | 'error'`

## Storybook

Run Storybook locally from the repository root:

```bash
yarn storybook
```
