import React from 'react';
import { View } from 'react-native';
import { BodyText, H1Text, H3Text, SmallText } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import Svg, { Rect, Circle, Text } from 'react-native-svg';

const RPEScale = ({ value = 4 }) => {
  return (
    <View style={[twStyles["mb-8"]]}>
      <SmallText style={[twStyles["text-12"], { color: colors.disabledText }]}>R.P.E</SmallText>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <H3Text style={{ fontSize: 20, lineHeight: 24 }}>
          {value}
        </H3Text>
        <View style={{ flex: 1 }}>
          {/* SVG Bar Chart */}
          <Svg width="100%" height={32} viewBox="0 0 240 32">
            {/* Background bar */}
            <Rect x="0" y="14" width="240" height="4" rx="2" fill="#E6EEF2" />
            {/* Highlighted RPE bar */}
            <Rect x="0" y="14" width={value * 24} height="4" rx="2" fill={colors.primary} />
            {/* Dashed area for 5-7 */}
            <Rect x={5*24} y="14" width={2*24} height="4" rx="2" fill="#BFD8E6" fillOpacity="0.5" />
            {/* RPE value marker */}
            <Circle cx={value * 24} cy="16" r="8" fill="#fff" stroke={colors.primary} strokeWidth="2" />
            <Text x={value * 24} y="21" textAnchor="middle" fontSize="12" fontWeight="bold" fill={colors.primary}>
              {value}
            </Text>
            {/* Labels */}
            <Text x="0" y="30" fontSize="10" fill="#A0A0A0">0</Text>
            <Text x="120" y="30" fontSize="10" fill="#A0A0A0">5</Text>
            <Text x="168" y="30" fontSize="10" fill="#A0A0A0">7</Text>
            <Text x="240" y="30" fontSize="10" fill="#A0A0A0" textAnchor="end">10</Text>
          </Svg>
        </View>
      </View>
    </View>
  );
};

export default RPEScale; 