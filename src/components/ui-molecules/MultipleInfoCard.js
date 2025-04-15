import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { H2Text, BodyText } from '../ui-atoms/Typography';
import DashedDivider from '../ui-atoms/Divider';
import { fonts } from '../../theme/fonts';
const MultipleInfoCard = ({ title, items, touchable = false }) => {
  const ItemContainer = touchable ? TouchableOpacity : View;

  return (
    <View style={styles.section}>
      {title && <H2Text style={styles.sectionTitle}>{title}</H2Text>}
      <View style={styles.detailsCard}>
        {items.map((item, index) => (
          <React.Fragment key={index}>
            <ItemContainer 
              style={styles.itemContainer}
              onPress={item.onPress}
              disabled={!item.onPress}
            >
              <View style={styles.contentContainer}>
                {item.leftElement && (
                  <View style={styles.leftElementContainer}>
                    {item.leftElement}
                  </View>
                )}
                <View style={styles.textContainer}>
                  {item.title && (
                    <BodyText style={styles.itemTitle}>{item.title}</BodyText>
                  )}
                  {item.description && (
                    <BodyText style={styles.itemDescription}>
                      {item.description}
                    </BodyText>
                  )}
                </View>
                {touchable && (
                  <View style={styles.chevronRight} />
                )}
                {item.rightElement && (
                  <View style={styles.rightElementContainer}>
                    {item.rightElement}
                  </View>
                )}
              </View>
            </ItemContainer>
            {index < items.length - 1 && <DashedDivider />}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#1E2A47',
    marginBottom: 16,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  itemContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftElementContainer: {
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  rightElementContainer: {
    marginLeft: 16,
  },
  itemTitle: {
    color: '#6B6B6B',
    marginBottom: 0,
    fontSize: 12,
    lineHeight: 18,
  },
  itemDescription: {
    color: '#1E2A47',
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 0,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: fonts.dmSans,
    fontWeight: '500',
  },
  chevronRight: {
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#1E2A47',
    transform: [{ rotate: '45deg' }],
    marginLeft: 8,
  },
});

export default MultipleInfoCard;
