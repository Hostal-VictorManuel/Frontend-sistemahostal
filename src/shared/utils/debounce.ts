export function debounce<T extends (...args: any[]) => void>(fn: T, delayMs = 400): T {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    return ((...args: Parameters<T>) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delayMs);
    }) as T;
}