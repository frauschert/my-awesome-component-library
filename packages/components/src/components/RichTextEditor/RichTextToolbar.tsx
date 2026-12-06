import React from 'react'

export type ToolbarItem =
    | 'bold'
    | 'italic'
    | 'underline'
    | 'strikethrough'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'paragraph'
    | 'orderedList'
    | 'unorderedList'
    | 'blockquote'
    | 'link'
    | 'image'
    | 'code'
    | 'codeBlock'
    | 'horizontalRule'
    | 'undo'
    | 'redo'
    | 'clear'

export const DEFAULT_TOOLBAR_ITEMS: ToolbarItem[] = [
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'h1',
    'h2',
    'h3',
    'paragraph',
    'orderedList',
    'unorderedList',
    'blockquote',
    'link',
    'code',
    'horizontalRule',
    'undo',
    'redo',
    'clear',
]

const TOOLBAR_ICONS: Record<ToolbarItem, string> = {
    bold: '𝐁',
    italic: '𝐼',
    underline: 'U̲',
    strikethrough: 'S̶',
    h1: 'H1',
    h2: 'H2',
    h3: 'H3',
    paragraph: '¶',
    orderedList: '1.',
    unorderedList: '•',
    blockquote: '❝',
    link: '🔗',
    image: '🖼',
    code: '</>',
    codeBlock: '{}',
    horizontalRule: '─',
    undo: '↶',
    redo: '↷',
    clear: '✕',
}

const TOOLBAR_LABELS: Record<ToolbarItem, string> = {
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    strikethrough: 'Strikethrough',
    h1: 'Heading 1',
    h2: 'Heading 2',
    h3: 'Heading 3',
    paragraph: 'Paragraph',
    orderedList: 'Ordered List',
    unorderedList: 'Unordered List',
    blockquote: 'Quote',
    link: 'Insert Link',
    image: 'Insert Image',
    code: 'Code',
    codeBlock: 'Code Block',
    horizontalRule: 'Horizontal Rule',
    undo: 'Undo',
    redo: 'Redo',
    clear: 'Clear Formatting',
}

export interface RichTextToolbarProps {
    items: ToolbarItem[]
    disabled: boolean
    onAction: (item: ToolbarItem) => void
}

export const RichTextToolbar: React.FC<RichTextToolbarProps> = ({
    items,
    disabled,
    onAction,
}) => (
    <div
        className="rich-text-editor__toolbar"
        role="toolbar"
        aria-label="Text formatting"
    >
        {items.map((item, index) => {
            const label = TOOLBAR_LABELS[item]
            return (
                <button
                    key={`${item}-${index}`}
                    type="button"
                    className="rich-text-editor__toolbar-button"
                    onClick={() => onAction(item)}
                    disabled={disabled}
                    title={label}
                    aria-label={label}
                >
                    {TOOLBAR_ICONS[item]}
                </button>
            )
        })}
    </div>
)
