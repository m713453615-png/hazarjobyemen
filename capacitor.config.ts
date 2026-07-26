import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hazar.job',
  appName: 'Hazar.Job',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
