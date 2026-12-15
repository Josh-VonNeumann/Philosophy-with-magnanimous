// Shared helpers for showing user-supplied content without letting it run as code.

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Safe for element content and quoted attributes. Not for inline handlers such as onclick="...":
// the browser decodes the escapes before running them, so use addEventListener instead.
export function escapeHtml(text) {
    return String(text ?? '').replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
}

function defaultPhotoURL(name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=667eea&color=fff&size=200`;
}

// Profile photos can hold any text, so only accept https URLs
export function safePhotoURL(url, name) {
    try {
        if (new URL(url).protocol === 'https:') return url;
    } catch {
        // Not a URL: use the default below
    }
    return defaultPhotoURL(name);
}

export function avatarHTML(photoURL, name, className) {
    return `<img src="${escapeHtml(safePhotoURL(photoURL, name))}" alt="${escapeHtml(name)}" class="${className}">`;
}

// Show the initials avatar when a photo fails to load. Image errors don't bubble, hence the capture listener.
export function enableAvatarFallback() {
    document.addEventListener('error', (event) => {
        const img = event.target;
        if (!(img instanceof HTMLImageElement) || !img.matches('.user-avatar, .author-avatar, .comment-avatar')) return;

        const fallback = defaultPhotoURL(img.alt);
        if (img.getAttribute('src') !== fallback) img.src = fallback; // try only once
    }, true);
}
