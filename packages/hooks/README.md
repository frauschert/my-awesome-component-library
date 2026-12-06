# @frauschert/react-hooks

A collection of 90+ React hooks for everyday use.

## Installation

```bash
npm install @frauschert/react-hooks
# or
yarn add @frauschert/react-hooks
```

## Peer Dependencies

```json
{
    "react": "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0"
}
```

## Usage

```ts
import {
    useDebounce,
    useLocalStorage,
    useMediaQuery,
} from '@frauschert/react-hooks'
```

## Included

### State utilities

-   `atom` — lightweight observable state
-   `useAtom`, `useAtomValue`, `useSetAtom`, `useResetAtom`, `useAtomSelector`

### Hooks

-   **State & Storage**: `useControllableState`, `useLocalStorage`, `useSessionStorage`, `usePrevious`, `useUndoRedo`, `useToggle`, `useMap`, `useSet`
-   **DOM & Events**: `useOnClickOutside`, `useClickAway`, `useEventListener`, `useKeyPress`, `useHover`, `useFocusWithin`, `useFullscreen`, `useCopyToClipboard`
-   **Timers & Async**: `useDebounce`, `useThrottle`, `useTimeout`, `useTimeoutFn`, `useInterval`, `useAsync`, `useFetch`
-   **Observers & Viewport**: `useResizeObserver`, `useIntersectionObserver`, `useOnScreen`, `useMediaQuery`, `useWindowSize`, `useSize`, `useRect`, `useScrollPosition`
-   **Layout & Accessibility**: `useMenuPosition`, `useFocusTrap`, `useScrollLock`, `useFocusReturn`, `useReducedMotion`

See the [full API documentation on GitHub](https://github.com/frauschert/my-awesome-component-library/blob/main/packages/hooks/src/README.md).

## License

MIT
