import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { fonts } from '../../theme/fonts';
import { twStyles } from '../../theme/utils';
import { PROFILE_IMAGE } from '../../utils/constants';
import { colors } from '../../theme/colors';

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
            {action.icon && <Ionicons name={action.icon} size={20} color={colors.primary} />}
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
    paddingTop: 28,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 20,
    fontFamily: fonts.unbounded.regular,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: 0,
    lineHeight: 24,
    letterSpacing: 0,
  },
  subtitle: {
    color: colors.tertiary,
    fontSize: 16,
    marginBottom: 0,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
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
    borderColor: colors.borderGradient.start,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.borderGradient.start,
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