import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { H3Text, SmallText, BodyText } from '../ui-atoms/Typography';
import { Card, ContentContainer } from '../ui-atoms/Card';
import DashedDivider from '../ui-atoms/Divider';
import { twStyles } from '../../theme/utils';

const MultipleInfoCard = ({ title, items, touchable = false }) => {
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
              <ContentContainer>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {item.leftElement && (
                    <View style={{ marginRight: 16 }}>
                      {item.leftElement}
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    {item.title && (
                      <SmallText>{item.title}</SmallText>
                    )}
                    {item.description && (
                      <BodyText style={{ marginTop: 2 }}>{item.description}</BodyText>
                    )}
                  </View>
                  {touchable && !item.leftElement && (
                    <View style={{ 
                      width: 8, 
                      height: 8, 
                      borderTopWidth: 2, 
                      borderRightWidth: 2, 
                      borderColor: '#1E2A47',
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
