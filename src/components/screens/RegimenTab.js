import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const RegimenTab = ({ navigation }) => {
  return (
    <GradientLayout>
      <View style={twStyles.container}>
        <TabScreenHeader
          title="Your"
          subtitle="Regimen List"
          onProfilePress={() => navigation.navigate('Profile')}
        />

        <View style={styles.content}>
          <ContentContainer style={styles.contentContainer}>
            <View style={styles.comingSoonContainer}>
              <H2Text style={styles.comingSoonText}>Coming Soon</H2Text>
              <BodyText style={styles.comingSoonDescription}>
                We're working on bringing you personalized regimen lists. Check back soon!
              </BodyText>
            </View>
          </ContentContainer>
        </View>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comingSoonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  comingSoonText: {
    color: colors.primary,
    fontFamily: fonts.dmSans.medium,
    marginBottom: 16,
    textAlign: 'center',
  },
  comingSoonDescription: {
    color: colors.tertiary,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: 20,
  },
});

export default RegimenTab;
