import React, { useRef, useCallback, useEffect, useState } from 'react'
import { defaultSanitizeHtml } from './sanitizeHtml'
import {
    DEFAULT_TOOLBAR_ITEMS,
    RichTextToolbar,
    ToolbarItem,
} from './RichTextToolbar'
import './RichTextEditor.scss'

export type { ToolbarItem } from './RichTextToolbar'

export type RichTextEditorProps = {
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    placeholder?: string
    disabled?: boolean
    readOnly?: boolean
    autoFocus?: boolean
    minHeight?: string | number
    maxHeight?: string | number
    showToolbar?: boolean
    toolbarItems?: ToolbarItem[]
    className?: string
    id?: string
    ariaLabel?: string
    /** Optional HTML sanitizer applied before rendering HTML into the editor (defaults to a built-in XSS sanitizer). */
    sanitize?: (html: string) => string
}

const TOOLBAR_COMMANDS: Record<
    Exclude<ToolbarItem, 'link' | 'image' | 'clear'>,
    readonly [string, string?]
> = {
    bold: ['bold'],
    italic: ['italic'],
    underline: ['underline'],
    strikethrough: ['strikeThrough'],
    h1: ['formatBlock', '<h1>'],
    h2: ['formatBlock', '<h2>'],
    h3: ['formatBlock', '<h3>'],
    paragraph: ['formatBlock', '<p>'],
    orderedList: ['insertOrderedList'],
    unorderedList: ['insertUnorderedList'],
    blockquote: ['formatBlock', '<blockquote>'],
    code: ['formatBlock', '<pre>'],
    codeBlock: ['formatBlock', '<pre>'],
    horizontalRule: ['insertHorizontalRule'],
    undo: ['undo'],
    redo: ['redo'],
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
    value,
    defaultValue = '',
    onChange,
    placeholder = 'Start typing...',
    disabled = false,
    readOnly = false,
    autoFocus = false,
    minHeight = '200px',
    maxHeight,
    showToolbar = true,
    toolbarItems = DEFAULT_TOOLBAR_ITEMS,
    className = '',
    id,
    ariaLabel = 'Rich text editor',
    sanitize = defaultSanitizeHtml,
}) => {
    const editorRef = useRef<HTMLDivElement>(null)
    const [isFocused, setIsFocused] = useState(false)
    const isControlled = value !== undefined

    useEffect(() => {
        if (editorRef.current && !isControlled) {
            editorRef.current.innerHTML = sanitize(defaultValue)
        }
    }, [defaultValue, isControlled, sanitize])

    useEffect(() => {
        if (editorRef.current && isControlled && value !== undefined) {
            const sanitizedValue = sanitize(value)
            if (editorRef.current.innerHTML !== sanitizedValue) {
                editorRef.current.innerHTML = sanitizedValue
            }
        }
    }, [value, isControlled, sanitize])

    useEffect(() => {
        if (autoFocus && editorRef.current) {
            editorRef.current.focus()
        }
    }, [autoFocus])

    const handleInput = useCallback(() => {
        if (editorRef.current && onChange) {
            onChange(editorRef.current.innerHTML)
        }
    }, [onChange])

    const handleFocus = useCallback(() => {
        setIsFocused(true)
    }, [])

    const handleBlur = useCallback(() => {
        setIsFocused(false)
    }, [])

    const execCommand = useCallback(
        (command: string, commandValue?: string) => {
            if (disabled || readOnly) return

            document.execCommand(command, false, commandValue)
            editorRef.current?.focus()
            handleInput()
        },
        [disabled, readOnly, handleInput]
    )

    const handleToolbarAction = useCallback(
        (item: ToolbarItem) => {
            if (item === 'link') {
                const url = window.prompt('Enter URL:')
                if (url) execCommand('createLink', url)
                return
            }
            if (item === 'image') {
                const imageUrl = window.prompt('Enter image URL:')
                if (imageUrl) execCommand('insertImage', imageUrl)
                return
            }
            if (item === 'clear') {
                if (editorRef.current) {
                    editorRef.current.innerHTML = ''
                    handleInput()
                }
                return
            }

            const [command, commandValue] = TOOLBAR_COMMANDS[item]
            execCommand(command, commandValue)
        },
        [execCommand, handleInput]
    )

    const editorClasses = [
        'rich-text-editor',
        className,
        isFocused && 'rich-text-editor--focused',
        disabled && 'rich-text-editor--disabled',
        readOnly && 'rich-text-editor--readonly',
    ]
        .filter(Boolean)
        .join(' ')

    const editorStyle: React.CSSProperties = {
        minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight,
        maxHeight: maxHeight
            ? typeof maxHeight === 'number'
                ? `${maxHeight}px`
                : maxHeight
            : undefined,
    }

    return (
        <div className={editorClasses}>
            {showToolbar && !readOnly && (
                <RichTextToolbar
                    items={toolbarItems}
                    disabled={disabled}
                    onAction={handleToolbarAction}
                />
            )}
            <div
                ref={editorRef}
                className="rich-text-editor__content"
                contentEditable={!disabled && !readOnly}
                onInput={handleInput}
                onFocus={handleFocus}
                onBlur={handleBlur}
                style={editorStyle}
                role="textbox"
                aria-label={ariaLabel}
                aria-multiline="true"
                aria-readonly={readOnly}
                aria-disabled={disabled}
                id={id}
                data-placeholder={placeholder}
            />
        </div>
    )
}

export default RichTextEditor
