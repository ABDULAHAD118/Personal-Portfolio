'use client';
import { useEffect } from 'react';

// Keep a fresh visit at the top without turning the whole home page into a client component.
export default function ScrollReset() {
    useEffect(() => {
        if (!window.location.hash) {
            if ('scrollRestoration' in window.history) {
                window.history.scrollRestoration = 'manual';
            }
            window.scrollTo(0, 0);
        }
    }, []);

    return null;
}
