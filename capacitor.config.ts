import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.curio.learninguniverse',
  appName: 'Curio',
  webDir: 'dist',
  // Matches the app background so no white flash shows around the web view
  backgroundColor: '#f6f7fb',
  ios: {
    // The page draws edge-to-edge (viewport-fit=cover) and pads itself with
    // env(safe-area-inset-*), so iOS must not add its own scroll insets.
    contentInset: 'never',
  },
  plugins: {
    // Send API calls through Android's native HTTP stack so the bundled app
    // can reach the Curio server without browser CORS / mixed-content limits.
    CapacitorHttp: { enabled: true },
    // Keep the web view below the status bar and above the navigation bar.
    SystemBars: { insetsHandling: 'native' },
  },
};

export default config;
