/**
 * Central API base URL configuration.
 * Set VITE_API_BASE in the root .env to point to your backend.
 * - Local dev:  http://localhost:3001
 * - Tunnel:     https://your-tunnel-url.trycloudflare.com (or ngrok, etc.)
 */
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';
