import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { BodyText } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';

const RazorLoader = ({ message = 'Initiating your payment...' }) => {
  return (
    <View style={[twStyles.center, { minHeight: 150 }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <BodyText
        style={{
          textAlign: 'center',
          color: colors.primary,
          fontSize: 16,
          fontWeight: '500',
          marginTop: 16,
        }}
      >
        {message}
      </BodyText>
    </View>
  );
};

export default RazorLoader;
