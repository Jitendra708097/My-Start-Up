/**
 * Geolocation Utility with Caching
 * Caches location for 5 minutes to prevent permission spam
 * Includes fallback to manual coordinates entry
 */

import logger from './logger';

const LOCATION_CACHE_KEY = 'user_geolocation_cache';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Get current location from browser
 * Returns cached location if available and fresh
 * 
 * @param {number} timeout - Geolocation timeout in ms (default 10s)
 * @returns {Promise} Resolves with {lat, lng, accuracy, timestamp}
 */
export const getCurrentLocation = (timeout = 10000) => {
  return new Promise((resolve, reject) => {
    // Check cache first
    const cached = getLocationFromCache();
    if (cached) {
      logger.info('Using cached location', cached);
      return resolve(cached);
    }

    // Check if geolocation is available
    if (!navigator.geolocation) {
      const error = new Error('Geolocation is not supported by your browser');
      logger.error('Geolocation not supported', error);
      return reject(error);
    }

    // Request location from browser
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().getTime()
        };

        // Cache the location
        saveLocationToCache(location);
        logger.success('Location obtained', location);
        resolve(location);
      },
      (error) => {
        logger.error('Geolocation error', error.message);
        reject(new Error(`Failed to get location: ${error.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: timeout,
        maximumAge: 0
      }
    );
  });
};

/**
 * Get location with fallback to manual input
 * @returns {Promise} Resolves with location object
 */
export const getLocationWithFallback = async () => {
  try {
    return await getCurrentLocation();
  } catch (error) {
    logger.warn('Could not get automatic location, falling back to manual input', error);
    return null;
  }
};

/**
 * Validate coordinates
 * @param {number} lat - Latitude (-90 to 90)
 * @param {number} lng - Longitude (-180 to 180)
 * @returns {object} {isValid, message}
 */
export const validateCoordinates = (lat, lng) => {
  if (lat === null || lat === undefined || lng === null || lng === undefined) {
    return { isValid: false, message: 'Coordinates are required' };
  }

  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  if (isNaN(latNum) || isNaN(lngNum)) {
    return { isValid: false, message: 'Coordinates must be numbers' };
  }

  if (latNum < -90 || latNum > 90) {
    return { isValid: false, message: 'Latitude must be between -90 and 90' };
  }

  if (lngNum < -180 || lngNum > 180) {
    return { isValid: false, message: 'Longitude must be between -180 and 180' };
  }

  return { isValid: true, message: '' };
};

/**
 * Calculate distance between two coordinates (in km)
 * Using Haversine formula
 */
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimals
};

/**
 * Convert degrees to radians
 */
const toRad = (degrees) => {
  return (degrees * Math.PI) / 180;
};

/**
 * Save location to localStorage
 */
const saveLocationToCache = (location) => {
  try {
    const cacheData = {
      ...location,
      timestamp: new Date().getTime()
    };
    localStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    logger.warn('Could not cache location', error);
  }
};

/**
 * Get location from localStorage cache
 */
const getLocationFromCache = () => {
  try {
    const cached = localStorage.getItem(LOCATION_CACHE_KEY);
    if (!cached) return null;

    const location = JSON.parse(cached);
    const now = new Date().getTime();
    const age = now - location.timestamp;

    // Check if cache is still fresh (5 minutes)
    if (age > CACHE_DURATION) {
      logger.info('Location cache expired, clearing');
      localStorage.removeItem(LOCATION_CACHE_KEY);
      return null;
    }

    return location;
  } catch (error) {
    logger.error('Error reading location cache', error);
    return null;
  }
};

/**
 * Clear location cache
 */
export const clearLocationCache = () => {
  try {
    localStorage.removeItem(LOCATION_CACHE_KEY);
    logger.success('Location cache cleared', null);
  } catch (error) {
    logger.error('Error clearing location cache', error);
  }
};

/**
 * USAGE EXAMPLE:
 * 
 * import { getCurrentLocation, validateCoordinates, calculateDistance } from './utils/geoLocation';
 * 
 * // Get current location (cached for 5 min)
 * const location = await getCurrentLocation();
 * console.log(`${location.lat}, ${location.lng}`);
 * 
 * // Validate coordinates
 * const validation = validateCoordinates(28.7041, 77.1025);
 * 
 * // Calculate distance
 * const distance = calculateDistance(28.7041, 77.1025, 28.5355, 77.3910);
 * console.log(`Distance: ${distance} km`);
 * 
 * // Clear cache (force refresh next time)
 * clearLocationCache();
 */
