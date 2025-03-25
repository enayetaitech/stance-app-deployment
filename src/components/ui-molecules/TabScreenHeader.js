import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { H2Text, BodyText } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';

const TabScreenHeader = ({ 
  title, 
  subtitle, 
  rightActions = [], 
  onProfilePress,
  profileImage,
  containerStyle
}) => {
  return (
    <View style={[styles.header, containerStyle]}>
      <View>
        <H2Text style={styles.greeting}>
          {title}
          {subtitle && (
            <>
              {'\n'}
              <BodyText style={styles.subtitle}>{subtitle}</BodyText>
            </>
          )}
        </H2Text>
      </View>
      <View style={styles.headerIcons}>
        {rightActions.map((action, index) => (
          <TouchableOpacity 
            key={index}
            style={styles.iconButton}
            onPress={action.onPress}
          >
            <Ionicons name={action.icon} size={20} color="#1E2A47" />
          </TouchableOpacity>
        ))}
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={onProfilePress}
        >
          <Image 
            source={{ uri: profileImage }} 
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
    marginBottom: 24,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'regular',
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