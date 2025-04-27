import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '../../theme/fonts';
import { twStyles } from '../../theme/utils';
import { PROFILE_IMAGE } from '../../utils/constants';

const TabScreenHeader = ({ 
  title, 
  subtitle, 
  rightActions = [], 
  onProfilePress,
  containerStyle,
  titleStyle,
  subtitleStyle,
  titleComponent,
  useH1 = false
}) => {
  const TitleComponent = useH1 ? H1Text : H2Text;
  
  return (
    <View style={[styles.header, containerStyle]}>
      <View>
        {titleComponent ? (
          titleComponent
        ) : (
          <TitleComponent style={[styles.greeting, titleStyle]}>
            {title}
            {'\n'}
            {subtitle}
          </TitleComponent>
        )}
      </View>
      <View style={styles.headerIcons}>
        {rightActions.map((action, index) => (
          <TouchableOpacity 
            key={index}
            style={[styles.iconButton, action.style]}
            onPress={action.onPress}
          >
            {action.icon && <Ionicons name={action.icon} size={20} color="#1E2A47" />}
            {action.customComponent}
          </TouchableOpacity>
        ))}
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={onProfilePress}
        >
          <Image 
            source={{ uri: PROFILE_IMAGE }} 
            style={styles.profileImage}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 20,
    fontFamily: fonts.unbounded.medium,
    color: '#1E2A47',
    marginBottom: 0,
  },
  subtitle: {
    color: '#6B6B6B',
    fontSize: 16,
    marginBottom: 0,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    overflow: 'hidden',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});

export default TabScreenHeader; 