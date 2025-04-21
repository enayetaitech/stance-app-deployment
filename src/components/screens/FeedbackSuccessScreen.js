import { View, Image, ScrollView } from 'react-native';
import { H3Text, BodyText, H2Text, JumboText, SmallText } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import GradientLayout from '../layouts/GradientLayout';
import { ContentContainer } from '../ui-atoms/Card';
import { useEffect, useState, useRef } from 'react';

const FeedbackSuccessScreen = ({ route }) => {
    const navigation = useNavigation();
    const [timer, setTimer] = useState(5);
    const intervalRef = useRef(null);

    useEffect(() => {
        // Clear any existing interval
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        // Reset timer
        setTimer(5);

        // Set up new interval
        intervalRef.current = setInterval(() => {
            setTimer((prevTimer) => {
                if (prevTimer <= 1) {
                    clearInterval(intervalRef.current);
                    return 0;
                }
                return prevTimer - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (timer === 0) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
            navigation.navigate('MainTabs');
        }
    }, [timer, navigation]);

    return (
        <GradientLayout>
            <ScrollView 
                contentContainerStyle={[twStyles["flex-1"], twStyles.center]}
                showsVerticalScrollIndicator={false}
            >
                <ContentContainer style={[twStyles.center, twStyles["flex-1"]]}>
                    <View style={[twStyles.center]}>
                        <Image 
                            source={require('../../../assets/images/icon_feedback.png')}
                            style={{ width: 100, height: 100 }}
                            resizeMode="contain"
                        />
                        <JumboText style={[twStyles["mt-40"]]}>Thank you for sharing</JumboText>
                        <BodyText style={[twStyles["mt-10"], twStyles["px-48"], twStyles["text-center"]]}>We eagerly await your appointment. Have a great day.</BodyText>
                    </View>
                    <SmallText style={[twStyles["mt-40"]]}>
                        Redirecting to home in {timer} seconds...
                    </SmallText>
                </ContentContainer>
            </ScrollView>
        </GradientLayout>
    );
}

export default FeedbackSuccessScreen; 