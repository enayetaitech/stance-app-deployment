import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { H1Text, H2Text } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { fonts } from '../../theme/fonts';
import { PrimaryButton } from '../ui-atoms/Buttons';

const ScreenHeader = ({ 
  title, 
  onBack, 
  actionItems,
  style,
}) => {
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
      {(onBack || navigation.canGoBack()) && (
        <View style={styles.backButton}>
          <PrimaryButton icon="chevron-back" fullWidth={false} onPress={handleBack}/>
        </View>
      )}
      <H2Text>{title}</H2Text>
      {actionItems && (
        <View style={styles.actionItems}>
          {actionItems}
        </View>
      )}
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
  },
  backButton: {
    marginRight: 16,
  },
  actionItems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
});

export default ScreenHeader; 