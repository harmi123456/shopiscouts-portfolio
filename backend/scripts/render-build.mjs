/**
 * Render default Build Command is often `npm run build`.
 * This service has no compile step; verify the app module graph loads.
 */
import { createContactApp } from '../server/createApp.js'

createContactApp()
console.log('[render] Build check OK — no compile step required.')