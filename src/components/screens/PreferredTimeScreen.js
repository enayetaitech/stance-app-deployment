/* eslint-disable prettier/prettier */
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { ContentContainer } from '../ui-atoms/Card';
import BottomSheet from '../ui-molecules/BottomSheet';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getPreferredTimings,
  createPreferredTiming,
  updatePreferredTiming,
  deletePreferredTiming,
  getCenters,
  getConsultantsByCenters,
} from '../../utils/network';

// --- Constants ---
const PRIORITIES = [
  { label: 'Low', value: 'LOW', color: '#9CA3AF' },
  { label: 'Medium', value: 'MEDIUM', color: '#F59E0B' },
  { label: 'High', value: 'HIGH', color: '#EF4444' },
];

const WEEK_DAYS = [
  { label: 'Mo', code: 'MO' },
  { label: 'Tu', code: 'TU' },
  { label: 'We', code: 'WE' },
  { label: 'Th', code: 'TH' },
  { label: 'Fr', code: 'FR' },
  { label: 'Sa', code: 'SA' },
  { label: 'Su', code: 'SU' },
];

const DESIGNATIONS = [
  { label: 'Any', value: '' },
  { label: 'Physiotherapist', value: 'Physiotherapist' },
  { label: 'S&C Coach', value: 'SNC_Coach' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();

const getEndOfDay = (date) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const isSameDay = (ts1, ts2) => {
  const d1 = new Date(ts1);
  const d2 = new Date(ts2);
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
};

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = [0, 15, 30, 45];
const PERIODS = ['AM', 'PM'];

// --- Helpers ---
const formatHHMM = (hhmm) => {
  if (hhmm === null || hhmm === undefined) return '--:--';
  const hours = Math.floor(hhmm / 100);
  const minutes = hhmm % 100;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

const buildHHMM = (hour, minute, period) => {
  let h = hour;
  if (period === 'AM' && h === 12) h = 0;
  if (period === 'PM' && h !== 12) h += 12;
  return h * 100 + minute;
};

const parseHHMM = (hhmm) => {
  const h24 = Math.floor(hhmm / 100);
  const m = hhmm % 100;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return { hour: h12, minute: m, period };
};

const getPriorityInfo = (p) => PRIORITIES.find((x) => x.value === p) || PRIORITIES[0];

const formatRRuleDate = (date) => {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const h = String(date.getUTCHours()).padStart(2, '0');
  const min = String(date.getUTCMinutes()).padStart(2, '0');
  const s = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${h}${min}${s}Z`;
};

const buildRRule = (days, startDate, endDate) => {
  const dtStart = formatRRuleDate(startDate);
  const until = formatRRuleDate(endDate);
  return `DTSTART:${dtStart}\nRRULE:FREQ=WEEKLY;UNTIL=${until};BYDAY=${days.join(',')}`;
};

const parseRRuleDays = (rrule) => {
  if (!rrule) return [];
  const m = rrule.match(/BYDAY=([A-Z,]+)/);
  return m ? m[1].split(',') : [];
};

const DAY_NAMES = {
  MO: 'Mon', TU: 'Tue', WE: 'Wed', TH: 'Thu', FR: 'Fri', SA: 'Sat', SU: 'Sun',
};

const formatRecurrenceDays = (rrule) => {
  const days = parseRRuleDays(rrule);
  if (days.length === 0) return 'Weekly';
  if (days.length === 7) return 'Every day';
  if (days.length === 5 && !days.includes('SA') && !days.includes('SU')) return 'Weekdays';
  return days.map((d) => DAY_NAMES[d] || d).join(', ');
};

const getExpiryInfo = (expiresAt) => {
  if (!expiresAt) return null;
  const diff = expiresAt - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days < 0) return { label: 'Expired', expired: true };
  const dateStr = new Date(expiresAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  return { label: `Expires ${dateStr}`, expired: false };
};

const getDesignationLabel = (d) => {
  if (!d) return null;
  const found = DESIGNATIONS.find((x) => x.value === d);
  return found ? found.label : d;
};

// --- TimePicker Component ---
const TimePicker = ({ label, value, onChange }) => {
  const parsed = parseHHMM(value);
  const [hour, setHour] = useState(parsed.hour);
  const [minute, setMinute] = useState(parsed.minute);
  const [period, setPeriod] = useState(parsed.period);

  useEffect(() => {
    const p = parseHHMM(value);
    setHour(p.hour);
    setMinute(p.minute);
    setPeriod(p.period);
  }, [value]);

  const update = (h, m, p) => {
    setHour(h);
    setMinute(m);
    setPeriod(p);
    onChange(buildHHMM(h, m, p));
  };

  return (
    <View style={styles.formField}>
      <SmallText style={styles.formLabel}>{label}</SmallText>
      <View style={styles.timePickerRow}>
        <View style={styles.timeColumn}>
          <SmallText style={styles.timeColumnLabel}>Hr</SmallText>
          <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {HOURS.map((h) => (
              <TouchableOpacity
                key={h}
                style={[styles.timeOption, hour === h && styles.timeOptionSelected]}
                onPress={() => update(h, minute, period)}
              >
                <BodyText style={[styles.timeOptionText, hour === h && styles.timeOptionTextSelected]}>
                  {h}
                </BodyText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.timeColumn}>
          <SmallText style={styles.timeColumnLabel}>Min</SmallText>
          <ScrollView style={styles.timeScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {MINUTES.map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.timeOption, minute === m && styles.timeOptionSelected]}
                onPress={() => update(hour, m, period)}
              >
                <BodyText style={[styles.timeOptionText, minute === m && styles.timeOptionTextSelected]}>
                  {m.toString().padStart(2, '0')}
                </BodyText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.timeColumn}>
          <SmallText style={styles.timeColumnLabel}>{' '}</SmallText>
          <View>
            {PERIODS.map((p) => (
              <TouchableOpacity
                key={p}
                style={[styles.timeOption, period === p && styles.timeOptionSelected]}
                onPress={() => update(hour, minute, p)}
              >
                <BodyText style={[styles.timeOptionText, period === p && styles.timeOptionTextSelected]}>
                  {p}
                </BodyText>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <BodyText style={styles.timePreview}>{formatHHMM(value)}</BodyText>
    </View>
  );
};

// --- DatePicker Component ---
const DATE_ITEM_HEIGHT = 32; // paddingVertical(6*2) + text(~18) + marginBottom(2)

const DatePicker = ({ label, value, onChange, minDate }) => {
  const [month, setMonth] = useState(value.getMonth());
  const [day, setDay] = useState(value.getDate());
  const [year, setYear] = useState(value.getFullYear());

  const monthRef = React.useRef(null);
  const dayRef = React.useRef(null);
  const yearRef = React.useRef(null);

  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear + 1, currentYear + 2];

  const scrollToSelected = (m, d, y) => {
    setTimeout(() => {
      monthRef.current?.scrollTo({ y: m * DATE_ITEM_HEIGHT, animated: true });
      dayRef.current?.scrollTo({ y: (d - 1) * DATE_ITEM_HEIGHT, animated: true });
      const yearIdx = years.indexOf(y);
      if (yearIdx >= 0) yearRef.current?.scrollTo({ y: yearIdx * DATE_ITEM_HEIGHT, animated: true });
    }, 50);
  };

  useEffect(() => {
    setMonth(value.getMonth());
    setDay(value.getDate());
    setYear(value.getFullYear());
    scrollToSelected(value.getMonth(), value.getDate(), value.getFullYear());
  }, [value]);

  const daysInMonth = getDaysInMonth(month, year);
  const daysList = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const update = (m, d, y) => {
    const maxDay = getDaysInMonth(m, y);
    const clampedDay = Math.min(d, maxDay);
    let newDate = new Date(y, m, clampedDay);
    if (minDate && newDate < minDate) {
      newDate = new Date(minDate);
    }
    setMonth(newDate.getMonth());
    setDay(newDate.getDate());
    setYear(newDate.getFullYear());
    onChange(newDate);
  };

  return (
    <View style={styles.formField}>
      <SmallText style={styles.formLabel}>{label}</SmallText>
      <View style={styles.timePickerRow}>
        <View style={styles.timeColumn}>
          <SmallText style={styles.timeColumnLabel}>Month</SmallText>
          <ScrollView ref={monthRef} style={styles.timeScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {MONTHS.map((m, idx) => (
              <TouchableOpacity
                key={m}
                style={[styles.timeOption, month === idx && styles.timeOptionSelected]}
                onPress={() => update(idx, day, year)}
              >
                <BodyText style={[styles.timeOptionText, month === idx && styles.timeOptionTextSelected]}>
                  {m}
                </BodyText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.timeColumn}>
          <SmallText style={styles.timeColumnLabel}>Day</SmallText>
          <ScrollView ref={dayRef} style={styles.timeScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {daysList.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.timeOption, day === d && styles.timeOptionSelected]}
                onPress={() => update(month, d, year)}
              >
                <BodyText style={[styles.timeOptionText, day === d && styles.timeOptionTextSelected]}>
                  {d}
                </BodyText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <View style={styles.timeColumn}>
          <SmallText style={styles.timeColumnLabel}>Year</SmallText>
          <ScrollView ref={yearRef} style={styles.timeScroll} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            {years.map((y) => (
              <TouchableOpacity
                key={y}
                style={[styles.timeOption, year === y && styles.timeOptionSelected]}
                onPress={() => update(month, day, y)}
              >
                <BodyText style={[styles.timeOptionText, year === y && styles.timeOptionTextSelected]}>
                  {y}
                </BodyText>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
      <BodyText style={styles.timePreview}>
        {MONTHS[month]} {day}, {year}
      </BodyText>
    </View>
  );
};

// --- TimingCard Component ---
const TimingCard = ({ timing, onDelete, onEdit }) => {
  const priorityInfo = getPriorityInfo(timing.priority);
  const consultantName = timing.consultant?.profileData
    ? `${timing.consultant.profileData.firstName || ''} ${timing.consultant.profileData.lastName || ''}`.trim()
    : null;
  const centerNames =
    timing.centers?.length > 0
      ? timing.centers.map((c) => c.name).filter(Boolean).join(', ')
      : null;
  const expiryInfo = getExpiryInfo(timing.expiresAt);
  const isExpired = expiryInfo?.expired;
  const designationLabel = getDesignationLabel(timing.designation);
  const recurrenceDays =
    timing.isRecurring && timing.recurrenceRule?.rrule
      ? formatRecurrenceDays(timing.recurrenceRule.rrule)
      : null;

  return (
    <ContentContainer style={[styles.timingCard, isExpired && styles.timingCardExpired]}>
      <View style={styles.timingHeader}>
        <View style={styles.timeRow}>
          <Ionicons name="time-outline" size={16} color={colors.primary} />
          <BodyText style={styles.timeText}>
            {formatHHMM(timing.startTime)} - {formatHHMM(timing.endTime)}
          </BodyText>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.priorityBadge, { backgroundColor: priorityInfo.color + '20' }]}>
            <SmallText style={[styles.priorityText, { color: priorityInfo.color }]}>
              {priorityInfo.label}
            </SmallText>
          </View>
          <TouchableOpacity
            onPress={() => onEdit(timing)}
            style={styles.actionButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            activeOpacity={0.5}
          >
            <Ionicons name="create-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete(timing._id)}
            style={styles.actionButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            activeOpacity={0.5}
          >
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.timingDetails}>
        {timing.isRecurring ? (
          <>
            <View style={styles.detailRow}>
              <Ionicons name="repeat-outline" size={14} color={colors.tertiary} />
              <SmallText style={styles.detailText}>
                {'Recurring \u00B7 '}{recurrenceDays}
              </SmallText>
            </View>
            {timing.recurrenceRule?.startDate && timing.recurrenceRule?.endDate && (
              <View style={styles.detailRow}>
                <Ionicons name="calendar-outline" size={14} color={colors.tertiary} />
                <SmallText style={styles.detailText}>
                  {new Date(timing.recurrenceRule.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  {' \u2013 '}
                  {new Date(timing.recurrenceRule.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </SmallText>
              </View>
            )}
          </>
        ) : timing.expiresAt && isSameDay(timing.expiresAt, Date.now()) ? (
          <View style={styles.detailRow}>
            <Ionicons name="today-outline" size={14} color={colors.tertiary} />
            <SmallText style={styles.detailText}>Just today</SmallText>
          </View>
        ) : expiryInfo ? (
          <View style={styles.detailRow}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={isExpired ? '#EF4444' : colors.tertiary}
            />
            <SmallText style={[styles.detailText, isExpired && { color: '#EF4444' }]}>
              {expiryInfo.label}
            </SmallText>
          </View>
        ) : (
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={14} color={colors.tertiary} />
            <SmallText style={styles.detailText}>One-time</SmallText>
          </View>
        )}

        {centerNames && (
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={14} color={colors.tertiary} />
            <SmallText style={styles.detailText}>{centerNames}</SmallText>
          </View>
        )}

        {designationLabel && (
          <View style={styles.detailRow}>
            <Ionicons name="briefcase-outline" size={14} color={colors.tertiary} />
            <SmallText style={styles.detailText}>{designationLabel}</SmallText>
          </View>
        )}

        {consultantName && (
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={14} color={colors.tertiary} />
            <SmallText style={styles.detailText}>{consultantName}</SmallText>
          </View>
        )}
      </View>
    </ContentContainer>
  );
};

// --- Main Screen ---
const PreferredTimeScreen = ({ navigation }) => {
  // Data state
  const [timings, setTimings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [organizationId, setOrganizationId] = useState(null);
  const [userCenterId, setUserCenterId] = useState(null);
  const [allCenters, setAllCenters] = useState([]);
  const [allConsultants, setAllConsultants] = useState([]);
  const [consultantsLoading, setConsultantsLoading] = useState(false);

  // Form state
  const [showFormSheet, setShowFormSheet] = useState(false);
  const [editingTiming, setEditingTiming] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [startTime, setStartTime] = useState(900);
  const [endTime, setEndTime] = useState(1000);
  const [priority, setPriority] = useState('LOW');
  const [scheduleType, setScheduleType] = useState('just-today');
  const [selectedDays, setSelectedDays] = useState([]);
  const [expiresAtConfirmed, setExpiresAtConfirmed] = useState(false);
  const [recurDatesConfirmed, setRecurDatesConfirmed] = useState(false);
  const [expiresAtDate, setExpiresAtDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 1); return d;
  });
  const [recurStartDate, setRecurStartDate] = useState(new Date());
  const [recurEndDate, setRecurEndDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 30); return d;
  });
  const [selectedCenterIds, setSelectedCenterIds] = useState([]);
  const [designation, setDesignation] = useState('');
  const [consultantId, setConsultantId] = useState('');

  // Filtered consultants by designation
  const filteredConsultants = useMemo(() => {
    if (!allConsultants.length) return [];
    if (!designation) return allConsultants;
    return allConsultants.filter((c) => c.profileData?.designation === designation);
  }, [allConsultants, designation]);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  // Fetch consultants when selected centers change
  useEffect(() => {
    if (selectedCenterIds.length > 0) {
      fetchConsultants(selectedCenterIds);
    } else {
      setAllConsultants([]);
      setConsultantId('');
    }
  }, [selectedCenterIds.join(',')]);

  // Clear consultant if no longer in filtered list
  useEffect(() => {
    if (consultantId && filteredConsultants.length > 0) {
      const exists = filteredConsultants.some((c) => c._id === consultantId);
      if (!exists) setConsultantId('');
    }
  }, [filteredConsultants, consultantId]);

  const loadData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      const storedOrgId = await AsyncStorage.getItem('organizationId');
      const storedCenterId = await AsyncStorage.getItem('centerId');

      if (userDataString) {
        const data = JSON.parse(userDataString);
        const uid = data?.user?._id;
        setUserId(uid);
        setOrganizationId(storedOrgId);
        setUserCenterId(storedCenterId);

        if (uid && storedOrgId) {
          await fetchTimings(uid, storedOrgId);
        }
      }

      // Fetch all centers
      const centersResult = await getCenters();
      setAllCenters(centersResult?.centers || []);
    } catch (error) {
      console.log('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimings = async (uid, orgId) => {
    try {
      const response = await getPreferredTimings(uid, orgId);
      const list = response?.preferredTimings || [];
      setTimings(list.filter((t) => t.isActive));
    } catch (error) {
      console.log('Error fetching preferred timings:', error);
    }
  };

  const fetchConsultants = async (centerIds) => {
    try {
      setConsultantsLoading(true);
      const result = await getConsultantsByCenters(centerIds);
      const consultants = result?.users?.data || [];
      // Deduplicate by _id
      const uniqueMap = {};
      consultants.forEach((c) => {
        uniqueMap[c._id] = c;
      });
      setAllConsultants(Object.values(uniqueMap));
    } catch (error) {
      console.log('Error fetching consultants:', error);
    } finally {
      setConsultantsLoading(false);
    }
  };

  const resetForm = () => {
    setStartTime(900);
    setEndTime(1000);
    setPriority('LOW');
    setScheduleType('just-today');
    setSelectedDays([]);
    setExpiresAtConfirmed(false);
    setRecurDatesConfirmed(false);
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    setExpiresAtDate(tomorrow);
    setRecurStartDate(new Date());
    const endDefault = new Date(); endDefault.setDate(endDefault.getDate() + 30);
    setRecurEndDate(endDefault);
    setSelectedCenterIds(userCenterId ? [userCenterId] : []);
    setDesignation('');
    setConsultantId('');
    setEditingTiming(null);
  };

  const openAddForm = () => {
    resetForm();
    setShowFormSheet(true);
  };

  const openEditForm = (timing) => {
    setStartTime(timing.startTime);
    setEndTime(timing.endTime);
    setPriority(timing.priority);

    if (timing.isRecurring) {
      setScheduleType('recurring');
      setSelectedDays(parseRRuleDays(timing.recurrenceRule?.rrule));
      if (timing.recurrenceRule?.startDate) {
        setRecurStartDate(new Date(timing.recurrenceRule.startDate));
      }
      if (timing.recurrenceRule?.endDate) {
        setRecurEndDate(new Date(timing.recurrenceRule.endDate));
      }
    } else if (timing.expiresAt && isSameDay(timing.expiresAt, Date.now())) {
      setScheduleType('just-today');
    } else {
      setScheduleType('one-time');
      if (timing.expiresAt) {
        setExpiresAtDate(new Date(timing.expiresAt));
      }
    }

    setSelectedCenterIds(timing.centers?.map((c) => c._id) || []);
    setDesignation(timing.designation || '');
    setConsultantId(timing.consultant?._id || '');
    setExpiresAtConfirmed(true);
    setRecurDatesConfirmed(true);
    setEditingTiming(timing);
    setShowFormSheet(true);
  };

  const handleSubmit = async () => {
    const normalizeCenterIds = (ids) => {
      if (!ids || ids.length === 0) return [];
      return [...ids].map(String).sort();
    };

    const isSameCenters = (existingCenters, newCenterIds) => {
      const existingIds = normalizeCenterIds(existingCenters?.map((c) => c._id));
      const newIds = normalizeCenterIds(newCenterIds);
      if (existingIds.length !== newIds.length) return false;
      for (let i = 0; i < existingIds.length; i += 1) {
        if (existingIds[i] !== newIds[i]) return false;
      }
      return true;
    };

    const computePlannedExpiry = () => {
      if (scheduleType === 'recurring') return undefined;
      if (scheduleType === 'just-today') {
        return getEndOfDay(new Date()).getTime();
      }
      return getEndOfDay(expiresAtDate).getTime();
    };

    if (startTime >= endTime) {
      Alert.alert('Invalid Time', 'Start time must be before end time.');
      return;
    }
    if (selectedCenterIds.length === 0) {
      Alert.alert('Required', 'Please select at least one center.');
      return;
    }
    if (scheduleType === 'recurring' && selectedDays.length === 0) {
      Alert.alert('Required', 'Please select at least one day for recurring schedule.');
      return;
    }
    if (scheduleType === 'one-time' && !expiresAtConfirmed) {
      Alert.alert('Required', 'Please select an expiry date.');
      return;
    }
    if (scheduleType === 'recurring' && !recurDatesConfirmed) {
      Alert.alert('Required', 'Please select start and end dates.');
      return;
    }

    try {
      setSubmitting(true);

      const plannedExpiry = computePlannedExpiry();
      const willBeRecurring = scheduleType === 'recurring';
      const plannedRecurrenceRule =
        willBeRecurring && selectedDays.length > 0
          ? buildRRule(selectedDays, recurStartDate, getEndOfDay(recurEndDate))
          : null;

      const hasDuplicate = timings.some((t) => {
        if (!t.isActive) return false;
        if (editingTiming && t._id === editingTiming._id) return false;
        if (t.startTime !== startTime || t.endTime !== endTime) return false;
        if (!isSameCenters(t.centers, selectedCenterIds)) return false;

        const tIsRecurring = !!t.isRecurring && !!t.recurrenceRule;
        if (willBeRecurring !== tIsRecurring) return false;

        if (willBeRecurring && t.recurrenceRule?.rrule && plannedRecurrenceRule) {
          if (t.recurrenceRule.rrule !== plannedRecurrenceRule) return false;
        }

        if (!willBeRecurring) {
          if (!t.expiresAt || !plannedExpiry) return false;
          if (t.expiresAt !== plannedExpiry) return false;
        }

        if ((t.designation || '') !== (designation || '')) return false;
        if ((t.consultant?._id || '') !== (consultantId || '')) return false;
        if ((t.priority || 'LOW') !== (priority || 'LOW')) return false;

        return true;
      });

      if (hasDuplicate) {
        setSubmitting(false);
        Alert.alert(
          'Duplicate Timing',
          'You already have the same preferred time for the selected centers.',
        );
        return;
      }

      const input = {
        startTime,
        endTime,
        priority,
        centers: selectedCenterIds,
      };

      if (designation) input.designation = designation;
      if (consultantId) input.consultant = consultantId;

      if (scheduleType === 'recurring') {
        if (recurEndDate <= recurStartDate) {
          Alert.alert('Invalid Dates', 'End date must be after start date.');
          setSubmitting(false);
          return;
        }
        const endOfDay = getEndOfDay(recurEndDate);
        input.recurrenceRule = {
          rrule: plannedRecurrenceRule || buildRRule(selectedDays, recurStartDate, endOfDay),
          startDate: recurStartDate.toISOString(),
          endDate: endOfDay.toISOString(),
        };
      } else if (scheduleType === 'just-today') {
        input.expiresAt = plannedExpiry;
      } else {
        input.expiresAt = plannedExpiry;
      }

      if (editingTiming) {
        await updatePreferredTiming(editingTiming._id, input);
      } else {
        await createPreferredTiming(userId, organizationId, input);
      }

      setShowFormSheet(false);
      resetForm();
      await fetchTimings(userId, organizationId);
    } catch (error) {
      console.log('Error saving preferred timing:', error);
      Alert.alert('Error', 'Failed to save timing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (timingId) => {
    console.log('Delete pressed for timing:', timingId);
    try {
      await deletePreferredTiming(timingId);
      await fetchTimings(userId, organizationId);
    } catch (error) {
      console.log('Error deleting preferred timing:', error);
      Alert.alert('Error', 'Failed to delete timing. Please try again.');
    }
  };

  const toggleDay = (code) => {
    setSelectedDays((prev) =>
      prev.includes(code) ? prev.filter((d) => d !== code) : [...prev, code],
    );
  };

  const toggleCenter = (id) => {
    setSelectedCenterIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Preferred Time" onBack={() => navigation.goBack()} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : timings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color={colors.tertiary} />
            <H3Text style={styles.emptyTitle}>No Preferred Timings</H3Text>
            <BodyText style={styles.emptyText}>
              Add your preferred appointment timings so we can schedule better for you.
            </BodyText>
          </View>
        ) : (
          timings.map((timing) => (
            <TimingCard
              key={timing._id}
              timing={timing}
              onDelete={handleDelete}
              onEdit={openEditForm}
            />
          ))
        )}

        <TouchableOpacity style={styles.addButton} onPress={openAddForm}>
          <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
          <BodyText style={styles.addButtonText}>Add Timing</BodyText>
        </TouchableOpacity>
      </ScrollView>

      <BottomSheet
        isVisible={showFormSheet}
        onClose={() => {
          setShowFormSheet(false);
          setEditingTiming(null);
        }}
        title={editingTiming ? 'Edit Preferred Timing' : 'Add Preferred Timing'}
      >
        <View style={styles.formWrapper}>
          <ScrollView
            style={styles.formContainer}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {/* Time Range */}
            <TimePicker label="Start Time" value={startTime} onChange={setStartTime} />
            <TimePicker label="End Time" value={endTime} onChange={setEndTime} />

            {/* Schedule Type */}
            <View style={styles.formField}>
              <SmallText style={styles.formLabel}>Schedule</SmallText>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[
                    styles.toggleOption,
                    scheduleType === 'just-today' && styles.toggleOptionActive,
                  ]}
                  onPress={() => setScheduleType('just-today')}
                >
                  <Ionicons
                    name="today-outline"
                    size={14}
                    color={scheduleType === 'just-today' ? colors.primary : colors.tertiary}
                    style={{ marginRight: 4 }}
                  />
                  <BodyText
                    style={[
                      styles.toggleText,
                      scheduleType === 'just-today' && styles.toggleTextActive,
                    ]}
                  >
                    Today
                  </BodyText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.toggleOption,
                    scheduleType === 'one-time' && styles.toggleOptionActive,
                  ]}
                  onPress={() => setScheduleType('one-time')}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={14}
                    color={scheduleType === 'one-time' ? colors.primary : colors.tertiary}
                    style={{ marginRight: 4 }}
                  />
                  <BodyText
                    style={[
                      styles.toggleText,
                      scheduleType === 'one-time' && styles.toggleTextActive,
                    ]}
                  >
                    One-time
                  </BodyText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.toggleOption,
                    scheduleType === 'recurring' && styles.toggleOptionActive,
                  ]}
                  onPress={() => setScheduleType('recurring')}
                >
                  <Ionicons
                    name="repeat-outline"
                    size={14}
                    color={scheduleType === 'recurring' ? colors.primary : colors.tertiary}
                    style={{ marginRight: 4 }}
                  />
                  <BodyText
                    style={[
                      styles.toggleText,
                      scheduleType === 'recurring' && styles.toggleTextActive,
                    ]}
                  >
                    Recurring
                  </BodyText>
                </TouchableOpacity>
              </View>
            </View>

            {/* Recurring: Day Selector */}
            {scheduleType === 'recurring' && (
              <View style={styles.formField}>
                <SmallText style={styles.formLabel}>Days</SmallText>
                <View style={styles.daysRow}>
                  {WEEK_DAYS.map((day) => {
                    const selected = selectedDays.includes(day.code);
                    return (
                      <TouchableOpacity
                        key={day.code}
                        style={[styles.dayChip, selected && styles.dayChipSelected]}
                        onPress={() => toggleDay(day.code)}
                      >
                        <SmallText
                          style={[styles.dayChipText, selected && styles.dayChipTextSelected]}
                        >
                          {day.label}
                        </SmallText>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Date controls based on schedule type */}
            {scheduleType === 'just-today' && (
              <View style={styles.formField}>
                <SmallText style={styles.formLabel}>Date</SmallText>
                <View style={styles.infoRow}>
                  <Ionicons name="today-outline" size={16} color={colors.primary} />
                  <BodyText style={styles.infoText}>
                    {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </BodyText>
                </View>
              </View>
            )}
            {scheduleType === 'one-time' && (
              <DatePicker
                label="Expires On *"
                value={expiresAtDate}
                onChange={(d) => { setExpiresAtDate(d); setExpiresAtConfirmed(true); }}
                minDate={new Date()}
              />
            )}
            {scheduleType === 'recurring' && (
              <>
                <DatePicker
                  label="Start Date *"
                  value={recurStartDate}
                  onChange={(newStart) => {
                    setRecurStartDate(newStart);
                    const newEnd = new Date(newStart);
                    newEnd.setDate(newEnd.getDate() + 30);
                    setRecurEndDate(newEnd);
                    setRecurDatesConfirmed(true);
                  }}
                />
                <DatePicker
                  label="End Date *"
                  value={recurEndDate}
                  onChange={(d) => { setRecurEndDate(d); setRecurDatesConfirmed(true); }}
                  minDate={recurStartDate}
                />
              </>
            )}

            {/* Centers */}
            <View style={styles.formField}>
              <SmallText style={styles.formLabel}>Centers *</SmallText>
              {allCenters.length === 0 ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <View style={styles.chipsWrap}>
                  {allCenters.map((center) => {
                    const selected = selectedCenterIds.includes(center._id);
                    return (
                      <TouchableOpacity
                        key={center._id}
                        style={[styles.chip, selected && styles.chipSelected]}
                        onPress={() => toggleCenter(center._id)}
                      >
                        <SmallText
                          style={[styles.chipText, selected && styles.chipTextSelected]}
                        >
                          {center.name}
                        </SmallText>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Designation */}
            <View style={styles.formField}>
              <SmallText style={styles.formLabel}>Designation</SmallText>
              <View style={styles.chipsWrap}>
                {DESIGNATIONS.map((d) => {
                  const selected = designation === d.value;
                  return (
                    <TouchableOpacity
                      key={d.value || 'any'}
                      style={[styles.chip, selected && styles.chipSelected]}
                      onPress={() => setDesignation(d.value)}
                    >
                      <SmallText style={[styles.chipText, selected && styles.chipTextSelected]}>
                        {d.label}
                      </SmallText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Consultant */}
            {selectedCenterIds.length > 0 && (
              <View style={styles.formField}>
                <SmallText style={styles.formLabel}>Consultant</SmallText>
                {consultantsLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.chipRow}>
                      <TouchableOpacity
                        style={[styles.chip, !consultantId && styles.chipSelected]}
                        onPress={() => setConsultantId('')}
                      >
                        <SmallText
                          style={[styles.chipText, !consultantId && styles.chipTextSelected]}
                        >
                          Any
                        </SmallText>
                      </TouchableOpacity>
                      {filteredConsultants.map((c) => {
                        const name = `${c.profileData?.firstName || ''} ${c.profileData?.lastName || ''}`.trim();
                        const selected = consultantId === c._id;
                        return (
                          <TouchableOpacity
                            key={c._id}
                            style={[styles.chip, selected && styles.chipSelected]}
                            onPress={() => setConsultantId(c._id)}
                          >
                            <SmallText
                              style={[styles.chipText, selected && styles.chipTextSelected]}
                            >
                              {name}
                            </SmallText>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>
                )}
              </View>
            )}

            {/* Priority */}
            <View style={styles.formField}>
              <SmallText style={styles.formLabel}>Priority</SmallText>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    style={[
                      styles.priorityOption,
                      priority === p.value && {
                        backgroundColor: p.color + '20',
                        borderColor: p.color,
                      },
                    ]}
                    onPress={() => setPriority(p.value)}
                  >
                    <View style={[styles.priorityDot, { backgroundColor: p.color }]} />
                    <BodyText
                      style={[
                        styles.priorityOptionText,
                        priority === p.value && { color: p.color, fontWeight: '600' },
                      ]}
                    >
                      {p.label}
                    </BodyText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <BodyText style={styles.submitButtonText}>
                  {editingTiming ? 'Update Timing' : 'Add Timing'}
                </BodyText>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </BottomSheet>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    marginTop: 16,
    color: colors.primary,
    fontSize: 16,
    fontFamily: fonts.dmSans.bold,
  },
  emptyText: {
    marginTop: 8,
    color: colors.tertiary,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 0,
  },
  // --- Card Styles ---
  timingCard: {
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  timingCardExpired: {
    opacity: 0.6,
  },
  timingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 0,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 0,
  },
  actionButton: {
    padding: 4,
  },
  timingDetails: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    marginLeft: 6,
    color: colors.tertiary,
    fontSize: 12,
    marginBottom: 0,
  },
  // --- Add Button ---
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  addButtonText: {
    marginLeft: 8,
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 0,
  },
  // --- Form Styles ---
  formWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 12,
    flex: 1,
  },
  formContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  formField: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F5F7F0',
    borderRadius: 8,
  },
  infoText: {
    color: colors.primary,
    fontSize: 14,
  },
  // --- Time Picker ---
  timePickerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  timeColumn: {
    flex: 1,
    alignItems: 'center',
  },
  timeColumnLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
  },
  timeScroll: {
    maxHeight: 100,
  },
  timeOption: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 2,
  },
  timeOptionSelected: {
    backgroundColor: 'rgba(19, 38, 68, 0.1)',
    borderRadius: 8,
  },
  timeOptionText: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 0,
  },
  timeOptionTextSelected: {
    color: '#132644',
    fontWeight: '700',
  },
  timePreview: {
    marginTop: 4,
    textAlign: 'center',
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 0,
  },
  // --- Schedule Toggle ---
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleOption: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleOptionActive: {
    backgroundColor: 'rgba(19, 38, 68, 0.1)',
    borderColor: colors.primary,
  },
  toggleText: {
    fontSize: 13,
    color: colors.tertiary,
    marginBottom: 0,
  },
  toggleTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  // --- Day Chips ---
  daysRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dayChip: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayChipText: {
    fontSize: 11,
    color: colors.tertiary,
    marginBottom: 0,
  },
  dayChipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  // --- Generic Chips ---
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  chipSelected: {
    backgroundColor: 'rgba(19, 38, 68, 0.1)',
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: colors.tertiary,
    marginBottom: 0,
  },
  chipTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  // --- Priority ---
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  priorityOptionText: {
    fontSize: 13,
    color: colors.tertiary,
    marginBottom: 0,
  },
  // --- Submit ---
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 0,
  },
});

export default PreferredTimeScreen;
