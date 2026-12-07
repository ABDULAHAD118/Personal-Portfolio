'use client';
import dynamic from 'next/dynamic';

// The chat panel is not needed for first paint, so load its JS after hydration.
const Chatbot = dynamic(() => import('./Chatbot'), { ssr: false });

export default function ChatbotLoader() {
    return <Chatbot />;
}
