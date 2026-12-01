import { Platform } from 'react-native';

// Production Live Backend API
export const PROD_API_URL = 'https://api.krisimarg.com/api';

// Local Testing API URL (Web uses localhost, Physical Phone on Wi-Fi uses LAN IP)
export const DEV_API_URL =
  Platform.OS === 'web'
    ? 'http://localhost:5000/api'
    : 'http://192.168.1.12:5000/api';

// Uses local backend during local testing (__DEV__) and live production API in release APK builds
export const API_BASE_URL = typeof __DEV__ !== 'undefined' && __DEV__ ? DEV_API_URL : PROD_API_URL;

export const HELPLINE_NUMBERS = [
  { label: 'Helpline 1', display: '+91 884 014 0844', raw: '918840140844' },
  { label: 'Helpline 2', display: '+91 721 915 9731', raw: '917219159731' },
  { label: 'Helpline 3', display: '+91 812 613 7013', raw: '918126137013' },
];
