/** Only a path on this site may be followed after login; anything else becomes the fallback. */
export const nextPath = (value: string | undefined, fallback = "home") => (value && /^\/(?![/\\])[^\\\s]*$/.test(value) ? value : fallback);
