const STREAM_HOST = 'stream1.ioc.pattaya.go.th';

/**
 * Convert stream URL to proxied URL for CORS bypass (dev mode only)
 * In production (Tauri), returns original URL as Tauri handles CORS differently
 */
export function getProxiedStreamUrl(streamUrl: string): string {
  // Only proxy in dev mode
  if (!import.meta.env.DEV) {
    return streamUrl;
  }

  // Replace stream host - proxy handles /live/* paths
  if (streamUrl.includes(STREAM_HOST)) {
    return streamUrl.replace(`https://${STREAM_HOST}`, '');
  }

  return streamUrl;
}

/**
 * Check if we're in an environment where proxy is available
 */
export function isProxyAvailable(): boolean {
  return import.meta.env.DEV;
}
