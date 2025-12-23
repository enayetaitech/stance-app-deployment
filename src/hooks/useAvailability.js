import { useState, useEffect, useMemo, useRef } from 'react';
import { executeQuery } from '../utils/network';
import { GET_ORGANIZATION_AVAILABILITY } from '../utils/queries';

/**
 * Hook to fetch organization-wide availability across multiple centers.
 * Matches book.stance.health implementation.
 */
export const useAvailability = ({
  organizationId,
  startDate,
  endDate,
  serviceDuration,
  designation,
  enabled = true,
}) => {
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cache, setCache] = useState(new Map());
  const abortControllerRef = useRef(null);

  const centers = useMemo(() => {
    const centerMap = new Map();
    
    consultants.forEach(consultant => {
      consultant.availableSlots.forEach(slot => {
        if (!centerMap.has(slot.centerId)) {
          centerMap.set(slot.centerId, slot.centerName);
        }
      });
    });

    return Array.from(centerMap.entries()).map(([id, name]) => ({ id, name }));
  }, [consultants]);

  const fetchAvailability = async () => {
    if (!enabled || !organizationId) return;

    const dateKey = startDate.toDateString();
    const cached = cache.get(dateKey);
    
    if (cached) {
      console.log('📦 Cache HIT for date:', dateKey);
      setConsultants(cached);
      return;
    }
    
    console.log('🔍 Cache MISS for date:', dateKey, '- Fetching from API');

    // Abort previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setError(null);

    try {
      const result = await executeQuery(GET_ORGANIZATION_AVAILABILITY, {
        input: {
          organizationId,
          startDate: Math.floor(startDate.getTime() / 1000),
          endDate: Math.floor(endDate.getTime() / 1000),
          serviceDuration,
          designation: designation || null,
        },
      });

      const data = result?.getOrganizationAvailability || [];
      setCache(prev => new Map(prev).set(dateKey, data));
      console.log('💾 Cached data for date:', dateKey, '- Total cached dates:', cache.size + 1);
      setConsultants(data);
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('Error fetching availability:', err);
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
  }, [organizationId, startDate.getTime(), endDate.getTime(), serviceDuration, designation || '', enabled]);

  return {
    consultants,
    centers,
    loading,
    error,
    refetch: fetchAvailability,
  };
};
