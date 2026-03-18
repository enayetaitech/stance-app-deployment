import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { H1Text, H2Text } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { fonts } from '../../theme/fonts';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { twStyles } from '../../theme/utils';

const ScreenHeader = ({ title, onBack, actionItems, style }) => {
  const navigation = useNavigation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={[styles.header, style]}>
      <View style={[twStyles.row, { flex: 1, alignItems: 'center' }]}>
        {(onBack || navigation.canGoBack()) && (
          <View style={styles.backButton}>
            <PrimaryButton icon="chevron-back" fullWidth={false} onPress={handleBack} />
          </View>
        )}
        <H2Text
          style={{ lineHeight: 24, letterSpacing: -0.5, paddingRight: 20, marginRight: 20, flex: 1 }}
          numberOfLines={2}
          ellipsizeMode="tail"
          maxFontSizeMultiplier={1.1}
        >
          {title}
        </H2Text>
      </View>
      {actionItems && <View style={styles.actionItems}>{actionItems}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 20,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  backButton: {
    marginRight: 16,
  },
  actionItems: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default ScreenHeader;
