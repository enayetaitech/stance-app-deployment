import { useState, useEffect, useCallback } from 'react';
import { executeQuery } from '../utils/network';
import { GET_CONSULTANT_TIME_SLOTS } from '../utils/queries';

/**
 * Hook to fetch available time slots for consultants at a center.
 * Uses the dedicated backend API for efficient slot calculation.
 *
 * @param {Object} options
 * @param {string} options.centerId - The center ID to fetch availability for
 * @param {Date} options.date - The date to fetch slots for
 * @param {number} options.serviceDurationInMinutes - Service duration in minutes (default: 75)
 * @param {string|null} options.consultantId - Optional: Filter to a specific consultant
 * @param {string} options.deliveryMode - Delivery mode: 'IN_PERSON' or 'ONLINE' (default: 'IN_PERSON')
 * @returns {Object} { availableSlots, loading, error, refetch, clearCache }
 */
export const useAvailableSlots = ({
  centerId,
  date,
  serviceDurationInMinutes = 75,
  consultantId = null,
  deliveryMode = 'IN_PERSON',
}) => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cache, setCache] = useState(new Map());

  const fetchAvailableSlots = useCallback(async () => {
    if (!centerId || !date) return;

    // Create cache key
    const cacheKey = `${centerId}-${date.toDateString()}-${consultantId || 'all'}-${serviceDurationInMinutes}-${deliveryMode}`;

    // Check cache first
    if (cache.has(cacheKey)) {
      console.log('💾 Using cached slot data for:', cacheKey);
      setAvailableSlots(cache.get(cacheKey));
      return;
    }

    console.log('🔄 Fetching slots from API:', {
      centerId,
      date: date.toDateString(),
      consultantId: consultantId || 'All',
      serviceDuration: serviceDurationInMinutes,
      deliveryMode,
    });

    setLoading(true);
    setError(null);

    try {
      // Calculate start of day timestamp
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      // Call the new dedicated backend API
      const result = await executeQuery(GET_CONSULTANT_TIME_SLOTS, {
        input: {
          centerId,
          date: startOfDay.getTime(),
          serviceDuration: serviceDurationInMinutes,
          consultantId: consultantId || undefined,
          deliveryMode,
        },
      });

      // Transform backend response to the slot format expected by UI
      const consultantAvailabilities = result.getConsultantTimeSlots || [];

      const slots = consultantAvailabilities.flatMap((consultant) =>
        consultant.availableSlots.map((slot) => ({
          startTime: slot.startTime,
          endTime: slot.endTime,
          consultantId: consultant.consultantId,
          consultantName: consultant.consultantName,
          consultantDesignation: consultant.consultantDesignation,
          consultantProfilePicture: consultant.consultantProfilePicture,
          centerId: slot.centerId,
          centerName: slot.centerName,
        }))
      );

      // Sort slots by start time
      slots.sort((a, b) => a.startTime - b.startTime);

      console.log('🎯 SLOT RESULTS:', {
        consultants: consultantAvailabilities.length,
        totalSlots: slots.length,
      });

      // Cache the results
      const newCache = new Map(cache);
      newCache.set(cacheKey, slots);
      setCache(newCache);

      setAvailableSlots(slots);
    } catch (err) {
      console.error('Error fetching available slots:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch available slots');
    } finally {
      setLoading(false);
    }
  }, [centerId, date, serviceDurationInMinutes, consultantId, deliveryMode, cache]);

  useEffect(() => {
    fetchAvailableSlots();
  }, [centerId, date, serviceDurationInMinutes, consultantId, deliveryMode]);

  const refetch = useCallback(() => {
    // Clear cache and fetch fresh data
    setCache(new Map());
    fetchAvailableSlots();
  }, [fetchAvailableSlots]);

  const clearCache = useCallback(() => {
    setCache(new Map());
  }, []);

  return {
    availableSlots,
    loading,
    error,
    refetch,
    clearCache,
  };
};
