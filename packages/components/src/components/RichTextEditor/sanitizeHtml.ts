const DISALLOWED_TAGS = new Set([
    'SCRIPT',
    'IFRAME',
    'OBJECT',
    'EMBED',
    'STYLE',
    'LINK',
    'META',
    'BASE',
    'FORM',
])

const UNSAFE_URL_PATTERN = /^\s*(javascript|vbscript|data:text\/html):/i

export function defaultSanitizeHtml(html: string): string {
    if (!html || typeof DOMParser === 'undefined') {
        return html
    }

    const doc = new DOMParser().parseFromString(html, 'text/html')

    const walk = (node: Element) => {
        const children = Array.from(node.children)
        for (const child of children) {
            if (DISALLOWED_TAGS.has(child.tagName.toUpperCase())) {
                child.remove()
                continue
            }

            for (const attr of Array.from(child.attributes)) {
                const name = attr.name.toLowerCase()
                if (name.startsWith('on')) {
                    child.removeAttribute(attr.name)
                } else if (
                    (name === 'href' ||
                        name === 'src' ||
                        name === 'xlink:href') &&
                    UNSAFE_URL_PATTERN.test(attr.value)
                ) {
                    child.removeAttribute(attr.name)
                }
            }

            walk(child)
        }
    }

    walk(doc.body)
    return doc.body.innerHTML
}
