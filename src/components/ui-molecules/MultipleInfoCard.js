import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { H3Text, SmallText, BodyText } from '../ui-atoms/Typography';
import { Card, ContentContainer } from '../ui-atoms/Card';
import DashedDivider from '../ui-atoms/Divider';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';

const MultipleInfoCard = ({ title, items, inverted = false, touchable = false }) => {
  const ItemContainer = touchable ? TouchableOpacity : View;

  return (
    <View style={[twStyles["mb-40"]]}>
      {title && <H3Text style={{ marginBottom: 16 }}>{title}</H3Text>}
      <Card style={{ padding: 0 }}>
        {items.map((item, index) => (
          <React.Fragment key={index}>
            <ItemContainer 
              onPress={item.onPress}
              disabled={!item.onPress}
            >
              <ContentContainer style={{ padding: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {item.leftElement && (
                    <View style={{ marginRight: 8 }}>
                      {item.leftElement}
                    </View>
                  )}
                  <View style={{ flex: 1, flexDirection: inverted ? 'column-reverse' : 'column' }}>
                    {item.title && (
                      <H3Text style={{ fontSize: 14 }}>{item.title}</H3Text>
                    )}
                    {item.description && (
                      <SmallText style={{ marginTop: 2 }}>{item.description}</SmallText>
                    )}
                  </View>
                  {touchable && !item.leftElement && (
                    <View style={{ 
                      width: 8, 
                      height: 8, 
                      borderTopWidth: 2, 
                      borderRightWidth: 2, 
                      borderColor: colors.primary,
                      transform: [{ rotate: '45deg' }],
                      marginLeft: 8 
                    }} />
                  )}
                  {item.rightElement && (
                    <View style={{ marginLeft: 16 }}>
                      {item.rightElement}
                    </View>
                  )}
                </View>
              </ContentContainer>
            </ItemContainer>
            {index < items.length - 1 && <DashedDivider />}
          </React.Fragment>
        ))}
      </Card>
    </View>
  );
};

export default MultipleInfoCard;
