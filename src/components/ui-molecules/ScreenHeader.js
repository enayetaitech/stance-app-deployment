import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { H1Text } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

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
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={[styles.header, style]}>
      {(onBack || navigation.canGoBack()) && (
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#1E2A47" />
        </TouchableOpacity>
      )}
      <H1Text style={[styles.headerTitle]}>{title}</H1Text>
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
    marginBottom: 16,
    marginTop: 20,
    paddingHorizontal: 20,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    lineHeight: 24,
    color: '#1E2A47',
    marginBottom: 0,
    flex: 1,
  },
  actionItems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
});

export default ScreenHeader; 