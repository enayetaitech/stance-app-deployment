import { useState, useEffect, useRef } from 'react';
import { executeQuery } from '../utils/network';
import { GET_CENTER_AVAILABILITY } from '../utils/queries';

/**
 * Hook to fetch center-specific availability.
 * Matches book.stance.health implementation.
 */
export const useCenterAvailability = ({
  centerId,
  startDate,
  endDate,
  serviceDuration,
  consultantId,
  designation,
  deliveryMode = 'OFFLINE',
  enabled = true,
}) => {
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cache, setCache] = useState(new Map());
  const abortControllerRef = useRef(null);

  console.log('🎯 useCenterAvailability called with:', {
    centerId,
    startDate: startDate ? startDate.toISOString() : 'null',
    endDate: endDate ? endDate.toISOString() : 'null',
    serviceDuration,
    consultantId,
    deliveryMode,
    enabled,
  });

  const fetchAvailability = async () => {
    if (!enabled || !centerId) {
      console.log('⚠️ useCenterAvailability: Skipping fetch -', { enabled, centerId });
      return;
    }

    const dateKey = `${startDate.toDateString()}-${designation || 'all'}`;
    const cached = cache.get(dateKey);
    
    if (cached) {
      console.log('💾 useCenterAvailability: Using cached data for', dateKey);
      setConsultants(cached);
      return;
    }

    // Abort previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    console.log('🔄 useCenterAvailability: Fetching slots with params:', {
      centerId,
      startDate: startDate ? new Date(startDate).toISOString() : 'null',
      endDate: endDate ? new Date(endDate).toISOString() : 'null',
      startTimestamp: startDate ? Math.floor(startDate.getTime() / 1000) : 'null',
      endTimestamp: endDate ? Math.floor(endDate.getTime() / 1000) : 'null',
      serviceDuration,
      consultantId: consultantId || null,
      designation: designation || null,
      deliveryMode: deliveryMode || null,
    });

    try {
      const result = await executeQuery(GET_CENTER_AVAILABILITY, {
        input: {
          centerId,
          startDate: Math.floor(startDate.getTime() / 1000),
          endDate: Math.floor(endDate.getTime() / 1000),
          serviceDuration,
          consultantId: consultantId || null,
          designation: designation || null,
          deliveryMode: deliveryMode || null,
        },
      });

      const data = result?.getCenterAvailability || [];
      console.log('✅ useCenterAvailability: Received data:', {
        consultants: data.length,
        totalSlots: data.reduce((acc, c) => acc + c.availableSlots.length, 0),
      });
      setCache(prev => new Map(prev).set(dateKey, data));
      setConsultants(data);
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('❌ useCenterAvailability: Error fetching:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch availability');
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  useEffect(() => {
    fetchAvailability();
    
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [centerId, startDate?.getTime(), endDate?.getTime(), serviceDuration, consultantId || '', designation || '', deliveryMode, enabled]);

  return {
    consultants,
    loading,
    error,
    refetch: fetchAvailability,
  };
};
