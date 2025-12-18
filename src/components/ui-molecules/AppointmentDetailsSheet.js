import React from 'react';
import { View } from 'react-native';
import { twStyles } from '../../theme/utils';
import DashedDivider from '../ui-atoms/Divider';
import {
  AppointmentHeader,
  AppointmentDetails,
  AppointmentExercises,
  RPEScale,
} from './TimelineComponents';

const AppointmentDetailsSheet = ({ event, onClose, searchTerm = '' }) => {
  const { appointment } = event;
  const STATUS_COLORS = {
    BOOKED: '#DEF1F7',
    TOKEN_PAID: '#DEF1F7',
    INVOICE_GENERATED: '#DEF1F7',
    CANCELLED: '#F7E6DE',
    PAID: '#FFFFFF',
    VISITED: '#FFFFFF',
  };

  return (
    <View style={[twStyles['p-20']]}>
      <AppointmentHeader appointment={appointment} event={event} searchTerm={searchTerm} />

      <DashedDivider style={[twStyles['mb-8'], twStyles['mt-12']]} />

      <RPEScale value={appointment?.rpe ?? 4} />

      <DashedDivider />

      <AppointmentDetails appointment={appointment} searchTerm={searchTerm} />

      <DashedDivider style={[twStyles['mb-12']]} />

      <AppointmentExercises searchTerm={searchTerm} />
    </View>
  );
};

export default AppointmentDetailsSheet;
