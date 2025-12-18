import { useState, useEffect, useMemo } from 'react';
import { executeQuery } from '../utils/network';
import { GET_CONSULTANTS, GET_AVAILABILITY_EVENTS, GET_APPOINTMENTS_SAFE } from '../utils/queries';

// Helper functions
function roundToNext15Minutes(timestamp) {
  const date = new Date(timestamp);
  const minutes = date.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 15) * 15;

  if (roundedMinutes >= 60) {
    date.setHours(date.getHours() + 1, 0, 0, 0);
  } else {
    date.setMinutes(roundedMinutes, 0, 0);
  }

  return date.getTime();
}

function roundTimeSlots(slots) {
  return slots
    .map((slot) => ({
      ...slot,
      startTime: roundToNext15Minutes(slot.startTime),
      endTime: roundToNext15Minutes(slot.endTime),
    }))
    .filter((slot) => slot.startTime < slot.endTime);
}

function hhmmToTimestamp(hhmm, baseDate) {
  const newDate = new Date(baseDate);
  const hours = Math.floor(hhmm / 100);
  const mins = hhmm % 100;

  if (hours < 0 || hours > 23 || mins < 0 || mins > 59) {
    console.error(`Invalid HHMM value: ${hhmm}`);
    return null;
  }

  newDate.setHours(hours, mins, 0, 0);
  return newDate.getTime();
}

function isDateInRecurrenceRule(date, recurrenceRule) {
  if (!recurrenceRule?.rrule) return false;

  try {
    const ruleActualStart = new Date(recurrenceRule.startDate);
    const ruleActualEnd = new Date(recurrenceRule.endDate);
    const queryDayStart = new Date(date);
    const queryDayEnd = new Date(date);
    queryDayEnd.setHours(23, 59, 59, 999);

    if (queryDayEnd < ruleActualStart || queryDayStart > ruleActualEnd) {
      return false;
    }

    // Simple recurrence check - for now just check if date is within range
    return true;
  } catch (error) {
    console.error('Error checking recurrence rule:', error);
    return false;
  }
}

function processAvailabilityEvents(events, date, targetStatusType) {
  return events
    .filter((event) => {
      const isActive = event.isActive;
      let hasTargetStatus;

      if (targetStatusType === 'POSITIVE') {
        hasTargetStatus = event.availabilityStatus === 'AVAILABLE' && event.isAvailable === true;
      } else {
        hasTargetStatus =
          ['UNAVAILABLE', 'HOLIDAY', 'MEETING', 'LEAVE', 'INTERVIEW'].includes(
            event.availabilityStatus,
          ) || event.isAvailable === false;
      }
      const matchesRecurrence = isDateInRecurrenceRule(date, event.recurrenceRule);

      return isActive && hasTargetStatus && matchesRecurrence;
    })
    .map((event) => {
      const slotEventStartTime = hhmmToTimestamp(event.startTime, date);
      const slotEventEndTime = hhmmToTimestamp(event.endTime, date);

      if (slotEventStartTime === null || slotEventEndTime === null) {
        return null;
      }

      if (slotEventStartTime >= slotEventEndTime) {
        return null;
      }

      return {
        startTime: slotEventStartTime,
        endTime: slotEventEndTime,
        consultantId: '',
      };
    })
    .filter(Boolean);
}

export const useAvailableSlots = ({
  centerId,
  date,
  serviceDurationInMinutes = 75,
  consultantId = null,
  isReturningUser = false,
}) => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cache, setCache] = useState(new Map());

  const startOfDayTime = useMemo(() => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    return start;
  }, [date]);

  const endOfDayTime = useMemo(() => {
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return end;
  }, [date]);

  const fetchAvailableSlots = async () => {
    if (!centerId || !date) return;

    console.log('🏥 SLOT ANALYSIS FOR', date.toDateString());
    console.log('📍 Center ID:', centerId);
    console.log('👨⚕️ Consultant ID:', consultantId || 'All consultants');
    console.log('⏰ Service Duration:', serviceDurationInMinutes, 'minutes');

    // Create cache key
    const cacheKey = `${centerId}-${date.toDateString()}-${consultantId || 'all'}-${serviceDurationInMinutes}`;

    // Check cache first
    if (cache.has(cacheKey)) {
      console.log('💾 Using cached slot data for:', cacheKey);
      setAvailableSlots(cache.get(cacheKey));
      return;
    }

    console.log('🔄 Fetching fresh slot data for:', cacheKey);
    setLoading(true);
    setError(null);

    try {
      // Fetch appointments - if consultant is selected, get consultant-specific appointments
      let appointmentsData;
      if (consultantId) {
        console.log('👨⚕️ Fetching appointments for specific consultant:', consultantId);
        appointmentsData = await executeQuery(GET_APPOINTMENTS_SAFE, {
          filter: {
            startDate: startOfDayTime.getTime(),
            endDate: endOfDayTime.getTime(),
            eventType: 'APPOINTMENT',
            host: consultantId,
            hostType: 'USER',
          },
          pagination: { limit: 1000, direction: 'FORWARD' },
        });
      } else {
        console.log('🏥 Fetching appointments for entire center:', centerId);
        appointmentsData = await executeQuery(GET_APPOINTMENTS_SAFE, {
          filter: {
            startDate: startOfDayTime.getTime(),
            endDate: endOfDayTime.getTime(),
            eventType: 'APPOINTMENT',
            host: centerId,
            hostType: 'CENTER',
          },
          pagination: { limit: 1000, direction: 'FORWARD' },
        });
      }

      // Fetch center availability
      const centerAvailabilityData = await executeQuery(GET_AVAILABILITY_EVENTS, {
        filter: {
          eventType: 'AVAILABILITY',
          host: centerId,
          hostType: 'CENTER',
        },
        pagination: { limit: 1000, direction: 'FORWARD' },
      });

      // Fetch consultants for the center
      const consultantsData = await executeQuery(GET_CONSULTANTS, {
        userType: 'CONSULTANT',
        centerId: [centerId],
        filter: {
          designation: 'Physiotherapist',
        },
        pagination: { limit: 100, direction: 'FORWARD' },
      });

      const allConsultants = consultantsData.users?.data || [];
      let centerConsultants = allConsultants.filter(
        (c) => c.isActive === true && c.profileData?.designation === 'Physiotherapist',
      );

      // If specific consultant is selected, filter to only that consultant
      if (consultantId) {
        centerConsultants = centerConsultants.filter((c) => c._id === consultantId);
        console.log(
          '🎯 SELECTED CONSULTANT:',
          centerConsultants.length ? centerConsultants[0].profileData?.firstName : 'Not found',
        );
      } else {
        console.log('👥 ALL PHYSIOTHERAPISTS:', centerConsultants.length);
      }

      // Process center availability
      const centerEvents = centerAvailabilityData.events?.data || [];

      const positiveCenterSlots = processAvailabilityEvents(
        centerEvents,
        startOfDayTime,
        'POSITIVE',
      );
      const negativeCenterSlots = processAvailabilityEvents(
        centerEvents,
        startOfDayTime,
        'NEGATIVE',
      );

      console.log('🟢 CENTER AVAILABLE TIMES:', positiveCenterSlots.length);
      console.log('🔴 CENTER BLOCKED TIMES:', negativeCenterSlots.length);

      // Generate available time slots
      const slots = [];
      const slotDurationMinutes = serviceDurationInMinutes;

      // Create 7 AM to 8 PM window
      const dayStart = new Date(startOfDayTime);
      dayStart.setHours(7, 0, 0, 0);
      const dayEnd = new Date(startOfDayTime);
      dayEnd.setHours(20, 0, 0, 0);

      if (!isReturningUser) {
        // For new users, generate slots for each consultant
        for (const consultant of centerConsultants) {
          const consultantName = `${consultant.profileData?.firstName} ${consultant.profileData?.lastName}`;

          // Get consultant-specific appointments
          const rawBookedEvents = appointmentsData.events?.data || [];
          let consultantAppointments;

          if (consultantId) {
            // If specific consultant selected, all appointments are for this consultant
            consultantAppointments = rawBookedEvents;
          } else {
            // If no specific consultant, filter appointments for this consultant
            consultantAppointments = rawBookedEvents.filter((event) => {
              const isAttendee = event.attendees?.some(
                (attendee) => attendee._id === consultant._id,
              );
              const isHost = event.host === consultant._id;
              return isAttendee || isHost;
            });
          }

          console.log(`📅 ${consultantName} appointments:`, consultantAppointments.length);

          const consultantBookedSlots = [];
          const uniqueConsultantSlotsMap = new Map();
          for (const event of consultantAppointments) {
            if (event && typeof event.startTime === 'number' && typeof event.endTime === 'number') {
              const key = `${event.startTime}-${event.endTime}`;
              if (!uniqueConsultantSlotsMap.has(key)) {
                const slot = {
                  startTime: event.startTime,
                  endTime: event.endTime,
                };
                uniqueConsultantSlotsMap.set(key, slot);
              }
            }
          }
          consultantBookedSlots.push(...Array.from(uniqueConsultantSlotsMap.values()));

          // Get consultant's individual availability
          const consultantAvailabilityData = await executeQuery(GET_AVAILABILITY_EVENTS, {
            filter: {
              eventType: 'AVAILABILITY',
              host: consultant._id,
              hostType: 'USER',
            },
            pagination: { limit: 1000, direction: 'FORWARD' },
          });

          const consultantEvents = consultantAvailabilityData.events?.data || [];
          const consultantPositiveSlots = processAvailabilityEvents(
            consultantEvents,
            startOfDayTime,
            'POSITIVE',
          );
          const consultantNegativeSlots = processAvailabilityEvents(
            consultantEvents,
            startOfDayTime,
            'NEGATIVE',
          );

          // Only generate slots if consultant has positive availability
          if (consultantPositiveSlots.length === 0) {
            console.log(`❌ SKIPPING ${consultantName} - No positive availability`);
            continue;
          }

          console.log(`✅ GENERATING SLOTS FOR ${consultantName}`);

          // Find overlapping availability windows between center and consultant
          for (const centerSlot of positiveCenterSlots) {
            for (const consultantSlot of consultantPositiveSlots) {
              const windowStart = Math.max(
                centerSlot.startTime,
                consultantSlot.startTime,
                dayStart.getTime(),
              );
              const windowEnd = Math.min(
                centerSlot.endTime,
                consultantSlot.endTime,
                dayEnd.getTime(),
              );

              if (windowStart < windowEnd) {
                let currentSlotStart = new Date(windowStart);
                const availabilityWindowEnd = new Date(windowEnd);

                while (currentSlotStart.getTime() < availabilityWindowEnd.getTime()) {
                  const slotCandidateStart = new Date(currentSlotStart);
                  const slotCandidateEnd = new Date(
                    slotCandidateStart.getTime() + slotDurationMinutes * 60 * 1000,
                  );

                  if (slotCandidateEnd.getTime() > availabilityWindowEnd.getTime()) {
                    break;
                  }

                  let isSkipped = false;
                  let maxOverlappingBlockEndTime = 0;

                  // Check overlaps with consultant-specific booked slots
                  for (const bookedSlot of consultantBookedSlots) {
                    if (
                      slotCandidateStart.getTime() < bookedSlot.endTime &&
                      slotCandidateEnd.getTime() > bookedSlot.startTime
                    ) {
                      isSkipped = true;
                      maxOverlappingBlockEndTime = Math.max(
                        maxOverlappingBlockEndTime,
                        bookedSlot.endTime,
                      );
                    }
                  }

                  // Check overlaps with negative center slots
                  for (const blockedSlot of negativeCenterSlots) {
                    if (
                      slotCandidateStart.getTime() < blockedSlot.endTime &&
                      slotCandidateEnd.getTime() > blockedSlot.startTime
                    ) {
                      isSkipped = true;
                      maxOverlappingBlockEndTime = Math.max(
                        maxOverlappingBlockEndTime,
                        blockedSlot.endTime,
                      );
                    }
                  }

                  // Check overlaps with consultant's negative slots
                  for (const blockedSlot of consultantNegativeSlots) {
                    if (
                      slotCandidateStart.getTime() < blockedSlot.endTime &&
                      slotCandidateEnd.getTime() > blockedSlot.startTime
                    ) {
                      isSkipped = true;
                      maxOverlappingBlockEndTime = Math.max(
                        maxOverlappingBlockEndTime,
                        blockedSlot.endTime,
                      );
                    }
                  }

                  // Check if slot is in the past
                  const currentTime = new Date();
                  const isPastSlot =
                    currentTime.toDateString() === date.toDateString() &&
                    currentTime.getTime() > slotCandidateStart.getTime();

                  if (!isSkipped && !isPastSlot) {
                    const newSlot = {
                      startTime: slotCandidateStart.getTime(),
                      endTime: slotCandidateEnd.getTime(),
                      consultantId: consultant._id,
                      consultantName: consultantName,
                    };
                    slots.push(newSlot);
                    currentSlotStart = new Date(slotCandidateEnd.getTime());
                  } else {
                    if (maxOverlappingBlockEndTime > currentSlotStart.getTime()) {
                      currentSlotStart = new Date(maxOverlappingBlockEndTime);
                    } else {
                      currentSlotStart = new Date(slotCandidateEnd.getTime());
                    }
                  }
                }
              }
            }
          }
        }
      }

      // Round slots to 15-minute intervals and remove duplicates
      const roundedSlots = roundTimeSlots(slots);
      const uniqueSlots = roundedSlots.filter(
        (slot, index, arr) =>
          arr.findIndex(
            (s) =>
              s.startTime === slot.startTime &&
              s.endTime === slot.endTime &&
              s.consultantId === slot.consultantId,
          ) === index,
      );

      console.log('🎯 FINAL SLOT RESULTS:', uniqueSlots.length);

      // Cache the results
      const newCache = new Map(cache);
      newCache.set(cacheKey, uniqueSlots);
      setCache(newCache);
      console.log('💾 Cached slot data for:', cacheKey);

      // Set results
      setAvailableSlots(uniqueSlots);
    } catch (err) {
      console.error('Error fetching available slots:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch available slots');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailableSlots();
  }, [centerId, date, serviceDurationInMinutes, consultantId, isReturningUser]);

  return {
    availableSlots,
    loading,
    error,
    refetch: () => {
      // Clear all cache and fetch fresh data
      setCache(new Map());
      fetchAvailableSlots();
    },
    clearCache: () => {
      setCache(new Map());
    },
  };
};
