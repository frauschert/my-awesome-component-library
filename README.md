# my-awesome-component-library

A Yarn workspaces monorepo containing reusable React UI components and custom hooks.

## Packages

| Package | Path | Description |
|---|---|---|
| `@frauschert/my-awesome-component-library` | `packages/components` | Accessible React UI component library with theming and Storybook |
| `@frauschert/react-hooks` | `packages/hooks` | Standalone collection of reusable React hooks |

## Development

```bash
yarn install
yarn build          # Builds @frauschert/react-hooks then @frauschert/my-awesome-component-library
yarn test           # Runs Jest test suites across all workspaces
yarn lint           # Runs ESLint across all packages
yarn storybook      # Starts Storybook on port 9001
```

## Quick Start (Components)

```tsx
import { ThemeProvider, ToastProvider, notify } from '@frauschert/my-awesome-component-library'
import '@frauschert/my-awesome-component-library/styles'

export function App() {
    return (
        <ThemeProvider>
            <ToastProvider position="bottom-right" maxVisible={3} dismissOnEscape>
                <button
                    type="button"
                    onClick={() => notify({ content: 'Saved!', variant: 'success', duration: 3000 })}
                >
                    Save
                </button>
            </ToastProvider>
        </ThemeProvider>
    )
}
```

See [packages/components/README.md](./packages/components/README.md) and [packages/hooks/README.md](./packages/hooks/README.md) for package-specific documentation.
