import React from 'react';
import { TouchableOpacity, View, Image, StyleSheet } from 'react-native';
import { BodyText } from './Typography';
import { fonts } from '../../theme/fonts';
/**
 * SelectionOption - Component for selectable options with image
 */
export const SelectionOption = ({ 
  title, 
  image, 
  selected, 
  onPress, 
  style, 
  ...props 
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.container,
        selected && styles.containerSelected,
        style
      ]}
      onPress={onPress}
      {...props}
    >
      {image && (
        <View style={styles.imageContainer}>
          <Image source={image} style={styles.image} />
        </View>
      )}
      <BodyText style={[styles.title, selected && styles.titleSelected]}>
        {title}
      </BodyText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: 'white',
  },
  containerSelected: {
    borderColor: '#132644',
    backgroundColor: '#F5F7FA',
  },
  imageContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    marginRight: 16,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  title: {
    color: '#4A4A4A',
    marginBottom: 0,
    fontFamily: fonts.dmSans.regular,
    fontWeight: '400',
  },
  titleSelected: {
    color: '#132644',
    fontWeight: '600',
    fontFamily: fonts.dmSans.semi,
  },
}); 