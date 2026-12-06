// Atom state management utility
export { atom } from './atom'
export type { ReadOnlyAtom, WritableAtom } from './atom'

// Atom React hooks
export {
    useAtom,
    useAtomValue,
    useSetAtom,
    useResetAtom,
    useAtomSelector,
} from './useAtom'

// Debounce utility
export { default as debounce } from './debounce'

// Named exports not covered by the bulk re-export below
export type {
    ResizeOptions,
    ResizeDirection,
    UseResizeReturn,
} from './useResize'

import useMenuPosition from './useMenuPosition'

import useDebounceEffect from './useDebounceEffect'
import usePrevious from './usePrevious'
import { useLocalStorage, useSessionStorage } from './useStorage'
import useOnClickOutside from './useOnClickOutside'
import useKeyPress from './useKeyPress'
import useOnScreen from './useOnScreen'
import useAnimationFrame from './useAnimationFrame'
import useEventListener from './useEventListener'
import useSize from './useSize'
import useTimeout from './useTimeout'
import useMediaDevices from './useMediaDevices'
import useDisplayMedia from './useDisplayMedia'
import useMediaQuery from './useMediaQuery'
import useMediaRecorder from './useMediaRecorder'
import useWhyDidYouUpdate from './useWhyDidYouUpdate'
import useCopyToClipboard from './useCopyToClipboard'
import useInterval from './useInterval'
import useWindowSize from './useWindowSize'
import useDebounce from './useDebounce'
import useThrottle from './useThrottle'
import useToggle from './useToggle'
import useHover from './useHover'
import useAsync from './useAsync'
import { useFetch } from './useFetch'
import useCounter from './useCounter'
import useForm from './useForm'
import useTextSelection from './useTextSelection'
import useDropzone from './useDropzone'
import { useDoubleClick } from './useDoubleClick'
import useUndoRedo from './useUndoRedo'
import useDidUpdate from './useDidUpdate'
import useEffectOnce from './useEffectOnce'
import useFileUpload from './useFileUpload'
import useIdleEffect from './useIdleEffect'
import useLongPress, { useLongPressHandlers } from './useLongPress'
import { useLatestRef } from './useLatestRef'
import useMemoCompare from './useMemoCompare'
import { useResize } from './useResize'
import useScrollIntoView from './useScrollIntoView'
import useTimeoutFn from './useTimeoutFn'
import useResizeObserver from './useResizeObserver'
import useIntersectionObserver from './useIntersectionObserver'
import useIsFirstRender from './useIsFirstRender'
import useClickAway from './useClickAway'
import useHash from './useHash'
import useSearchParam from './useSearchParam'
import useFullscreen from './useFullscreen'
import useIdle from './useIdle'
import useIdleDetector from './useIdleDetector'
import useStorageEvent from './useStorageEvent'
import useBroadcastChannel from './useBroadcastChannel'
import useColorScheme from './useColorScheme'
import useWebSocket from './useWebSocket'
import useEventSource from './useEventSource'
import usePromise from './usePromise'
import useList from './useList'
import useHotkeys, { useHotkeysMap } from './useHotkeys'
import useIsMounted from './useIsMounted'
import useMutationObserver from './useMutationObserver'
import usePreferredLanguage from './usePreferredLanguage'
import useWakeLock from './useWakeLock'
import useShare from './useShare'
import useEyeDropper from './useEyeDropper'
import useMap from './useMap'
import useSet from './useSet'
import useQueue from './useQueue'
import useStack from './useStack'
import useEvent from './useEvent'
import useTitle from './useTitle'
import useFavicon from './useFavicon'
import useFocusWithin from './useFocusWithin'
import useIndexedDB from './useIndexedDB'
import useNetwork from './useNetwork'
import useOnline from './useOnline'
import useMouse from './useMouse'
import useDraggable from './useDraggable'
import useWorker from './useWorker'
import useBreakpoint from './useBreakpoint'
import useDeviceOrientation from './useDeviceOrientation'
import useScreenOrientation from './useScreenOrientation'
import useVibrate from './useVibrate'
import useGeolocation from './useGeolocation'
import useClipboard from './useClipboard'
import useSwipe from './useSwipe'
import usePinch from './usePinch'
import usePageVisibility from './usePageVisibility'
import usePageLifecycle from './usePageLifecycle'
import useNotification from './useNotification'
import useBattery from './useBattery'
import useControllableState from './useControllableState'
import useFocusTrap from './useFocusTrap'
import useScrollLock from './useScrollLock'
import usePermission from './usePermission'
import useBeforeUnload from './useBeforeUnload'
import useRect from './useRect'
import useScroll from './useScroll'
import usePointerLock from './usePointerLock'
import usePictureInPicture from './usePictureInPicture'
import useSound from './useSound'
import useSpeechRecognition from './useSpeechRecognition'
import useSpeechSynthesis from './useSpeechSynthesis'
import useUserMedia from './useUserMedia'

export {
    useDebounceEffect,
    useDebounce,
    useThrottle,
    usePrevious,
    useLocalStorage,
    useSessionStorage,
    useOnClickOutside,
    useMenuPosition,
    useKeyPress,
    useOnScreen,
    useAnimationFrame,
    useEventListener,
    useSize,
    useTimeout,
    useMediaDevices,
    useDisplayMedia,
    useMediaQuery,
    useMediaRecorder,
    useWhyDidYouUpdate,
    useCopyToClipboard,
    useInterval,
    useWindowSize,
    useToggle,
    useHover,
    useAsync,
    useFetch,
    useCounter,
    useDoubleClick,
    useUndoRedo,
    useDidUpdate,
    useEffectOnce,
    useFileUpload,
    useIdleEffect,
    useLongPress,
    useLongPressHandlers,
    useLatestRef,
    useMemoCompare,
    useResize,
    useScrollIntoView,
    useTimeoutFn,
    useResizeObserver,
    useIntersectionObserver,
    useIsFirstRender,
    useClickAway,
    useHash,
    useSearchParam,
    useFullscreen,
    useIdle,
    useIdleDetector,
    useStorageEvent,
    useBroadcastChannel,
    useColorScheme,
    useWebSocket,
    useEventSource,
    usePromise,
    useList,
    useHotkeys,
    useHotkeysMap,
    useIsMounted,
    useMutationObserver,
    usePreferredLanguage,
    useWakeLock,
    useShare,
    useEyeDropper,
    useMap,
    useSet,
    useQueue,
    useStack,
    useEvent,
    useTitle,
    useFavicon,
    useFocusWithin,
    useIndexedDB,
    useForm,
    useTextSelection,
    useDropzone,
    useNetwork,
    useOnline,
    useMouse,
    useDraggable,
    useWorker,
    useBreakpoint,
    useDeviceOrientation,
    useScreenOrientation,
    useVibrate,
    useGeolocation,
    useClipboard,
    useSwipe,
    usePinch,
    usePageVisibility,
    usePageLifecycle,
    useNotification,
    useBattery,
    useControllableState,
    useFocusTrap,
    useScrollLock,
    usePermission,
    useBeforeUnload,
    useRect,
    useScroll,
    usePointerLock,
    usePictureInPicture,
    useSound,
    useSpeechRecognition,
    useSpeechSynthesis,
    useUserMedia,
}

export type { UseSetActions } from './useSet'
export type { UseQueueActions, UseQueueReturn } from './useQueue'
export type { UseStackActions, UseStackReturn } from './useStack'
export type {
    AnimationFrameCallback,
    UseAnimationFrameOptions,
    UseAnimationFrameReturn,
} from './useAnimationFrame'
export type { UseIndexedDBOptions, UseIndexedDBReturn } from './useIndexedDB'
export type {
    ValidationRule,
    FieldConfig,
    UseFormOptions,
    FieldState,
    UseFormReturn,
} from './useForm'
export type {
    TextSelectionState,
    UseTextSelectionOptions,
} from './useTextSelection'
export type {
    UseDropzoneOptions,
    UseDropzoneState,
    UseDropzoneReturn,
} from './useDropzone'
export type { NetworkState, NetworkInformation } from './useNetwork'
export type { MouseState, UseMouseOptions } from './useMouse'
export type { UseDraggableOptions, UseDraggableReturn } from './useDraggable'
export type { UseWorkerOptions, UseWorkerReturn } from './useWorker'
export type {
    DeviceOrientationData,
    DeviceOrientationPermissionState,
    UseDeviceOrientationOptions,
    UseDeviceOrientationReturn,
} from './useDeviceOrientation'
export type {
    ScreenOrientationData,
    ScreenOrientationLockType,
    ScreenOrientationType,
    UseScreenOrientationOptions,
    UseScreenOrientationReturn,
} from './useScreenOrientation'
export type {
    EventSourceMessageData,
    EventSourceReadyState,
    UseEventSourceOptions,
    UseEventSourceReturn,
} from './useEventSource'
export type {
    MediaDeviceInfoData,
    MediaDeviceKind,
    UseMediaDevicesOptions,
    UseMediaDevicesReturn,
} from './useMediaDevices'
export type {
    DisplayMediaConstraints,
    UseDisplayMediaOptions,
    UseDisplayMediaReturn,
} from './useDisplayMedia'
export type {
    Breakpoints,
    BreakpointName,
    UseBreakpointOptions,
    UseBreakpointReturn,
} from './useBreakpoint'
export type {
    VibrationPattern,
    UseVibrateOptions,
    UseVibrateReturn,
} from './useVibrate'
export type {
    GeolocationCoordinates,
    GeolocationPosition,
    GeolocationError,
    UseGeolocationOptions,
    UseGeolocationReturn,
} from './useGeolocation'
export type {
    MediaRecorderStatus,
    UseMediaRecorderOptions,
    UseMediaRecorderReturn,
} from './useMediaRecorder'
export type { UseClipboardOptions, UseClipboardReturn } from './useClipboard'
export type {
    SwipeDirection,
    SwipeEvent,
    UseSwipeOptions,
    UseSwipeReturn,
} from './useSwipe'
export type { PinchEvent, UsePinchOptions, UsePinchReturn } from './usePinch'
export type {
    NotificationPermissionState,
    UseNotificationOptions,
    UseNotificationReturn,
} from './useNotification'
export type {
    VisibilityState,
    UsePageVisibilityOptions,
    UsePageVisibilityReturn,
} from './usePageVisibility'
export type {
    PageLifecycleEvent,
    PageLifecycleSnapshot,
    PageLifecycleState,
    UsePageLifecycleOptions,
    UsePageLifecycleReturn,
} from './usePageLifecycle'
export type {
    EyeDropperResult,
    UseEyeDropperOptions,
    UseEyeDropperReturn,
} from './useEyeDropper'
export type { BatteryState, UseBatteryReturn } from './useBattery'
export type {
    UseControllableStateOptions,
    UseControllableStateReturn,
} from './useControllableState'
export type { UseFocusTrapOptions, UseFocusTrapReturn } from './useFocusTrap'
export type { UseScrollLockOptions } from './useScrollLock'
export type {
    PermissionName,
    PermissionState,
    UsePermissionOptions,
    UsePermissionReturn,
} from './usePermission'
export type {
    IdleDetectorPermissionState,
    IdleDetectorScreenState,
    IdleDetectorState,
    IdleDetectorUserState,
    UseIdleDetectorOptions,
    UseIdleDetectorReturn,
} from './useIdleDetector'
export type {
    StorageEventData,
    UseStorageEventOptions,
    UseStorageEventReturn,
} from './useStorageEvent'
export type {
    BroadcastChannelMessageData,
    UseBroadcastChannelOptions,
    UseBroadcastChannelReturn,
} from './useBroadcastChannel'
export type { UseBeforeUnloadOptions } from './useBeforeUnload'
export type { Rect, UseRectOptions } from './useRect'
export type { ScrollState, UseScrollOptions } from './useScroll'
export type {
    PointerMovement,
    UsePointerLockOptions,
    UsePointerLockReturn,
} from './usePointerLock'
export type {
    PictureInPictureWindowData,
    UsePictureInPictureOptions,
    UsePictureInPictureReturn,
} from './usePictureInPicture'
export type { UseSoundOptions, UseSoundReturn } from './useSound'
export type {
    SpeechRecognitionError,
    UseSpeechRecognitionOptions,
    UseSpeechRecognitionReturn,
} from './useSpeechRecognition'
export type {
    SpeakOptions,
    SpeechSynthesisVoiceData,
    UseSpeechSynthesisOptions,
    UseSpeechSynthesisReturn,
} from './useSpeechSynthesis'
export type { UseUserMediaOptions, UseUserMediaReturn } from './useUserMedia'

export default {
    useDebounceEffect,
    useDebounce,
    useThrottle,
    usePrevious,
    useLocalStorage,
    useSessionStorage,
    useOnClickOutside,
    useMenuPosition,
    useKeyPress,
    useOnScreen,
    useAnimationFrame,
    useEventListener,
    useSize,
    useTimeout,
    useMediaDevices,
    useDisplayMedia,
    useMediaQuery,
    useMediaRecorder,
    useWhyDidYouUpdate,
    useCopyToClipboard,
    useInterval,
    useWindowSize,
    useToggle,
    useHover,
    useAsync,
    useFetch,
    useCounter,
    useDoubleClick,
    useUndoRedo,
    useDidUpdate,
    useEffectOnce,
    useFileUpload,
    useIdleEffect,
    useLongPress,
    useLongPressHandlers,
    useLatestRef,
    useMemoCompare,
    useResize,
    useScrollIntoView,
    useTimeoutFn,
    useResizeObserver,
    useIntersectionObserver,
    useIsFirstRender,
    useClickAway,
    useHash,
    useSearchParam,
    useFullscreen,
    useIdle,
    useIdleDetector,
    useStorageEvent,
    useBroadcastChannel,
    useColorScheme,
    useWebSocket,
    useEventSource,
    usePromise,
    useList,
    useHotkeys,
    useHotkeysMap,
    useIsMounted,
    useMutationObserver,
    usePreferredLanguage,
    useWakeLock,
    useShare,
    useEyeDropper,
    useMap,
    useSet,
    useQueue,
    useStack,
    useEvent,
    useTitle,
    useFavicon,
    useFocusWithin,
    useIndexedDB,
    useForm,
    useTextSelection,
    useDropzone,
    useNetwork,
    useOnline,
    useMouse,
    useDraggable,
    useWorker,
    useBreakpoint,
    useDeviceOrientation,
    useScreenOrientation,
    useVibrate,
    useGeolocation,
    useClipboard,
    useSwipe,
    usePinch,
    usePageVisibility,
    usePageLifecycle,
    useNotification,
    useBattery,
    useControllableState,
    useFocusTrap,
    useScrollLock,
    usePermission,
    useBeforeUnload,
    useRect,
    useScroll,
    usePointerLock,
    usePictureInPicture,
    useSound,
    useSpeechRecognition,
    useSpeechSynthesis,
    useUserMedia,
}
