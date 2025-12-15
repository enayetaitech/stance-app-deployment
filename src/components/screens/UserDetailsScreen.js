import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ContentContainer } from "../ui-atoms/Card";
import { LogoWithText } from "../ui-atoms/Logo";
import { H1Text, BodyText } from "../ui-atoms/Typography";
import { TextInputField, DateInput } from "../ui-atoms/Inputs";
import { PrimaryButton } from "../ui-atoms/Buttons";
import { SelectionOption } from "../ui-atoms/SelectionOption";
import GradientLayout from "../layouts/GradientLayout";
import { MALE_IMAGE, FEMALE_IMAGE } from "../../utils/constants";

const sanitizeName = (text) => {
  // Allow only alphabets with basic punctuation and limit length
  return text.replace(/[^A-Za-z .'-]/g, "").slice(0, 50);
};

const isValidName = (name) => {
  const trimmed = name.trim();
  if (!trimmed) return false;
  // Ensure name contains only allowed characters and at least one letter
  if (!/^[A-Za-z .'-]+$/.test(trimmed)) return false;
  return /[A-Za-z]/.test(trimmed);
};

const UserDetailsScreen = ({ onSubmit, navigation }) => {
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem("userData");
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        console.log("Loaded User Data:", userData);

        // Prefill the form with user data
        if (userData.user) {
          const { profileData, email: userEmail } = userData.user;
          if (profileData) {
            setFullName(
              `${profileData.firstName} ${profileData.lastName}`.trim()
            );
            setGender(profileData.gender.toLowerCase());
            // Convert timestamp to date string (DD-MM-YYYY)
            if (profileData.dob) {
              const date = new Date(profileData.dob * 1000);
              setDateOfBirth(
                date.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              );
            }
          }
          setEmail(userEmail || "");
        }
      }
    } catch (error) {
      console.log("Error loading user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!fullName.trim()) {
      newErrors.fullName = "Name is required";
    } else if (!isValidName(fullName)) {
      newErrors.fullName =
        "Name can contain only letters and basic punctuation";
    }
    if (!dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
    if (!gender) newErrors.gender = "Please select your gender";
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      try {
        setIsLoading(true);
        // Get the stored user data
        const userDataString = await AsyncStorage.getItem("userData");
        const userData = JSON.parse(userDataString);

        // Update the user data with new information
        const updatedUserData = {
          ...userData,
          user: {
            ...userData.user,
            email,
            profileData: {
              ...userData.user.profileData,
              firstName: fullName.split(" ")[0],
              lastName: fullName.split(" ").slice(1).join(" "),
              gender: gender.toUpperCase(),
              dob: Math.floor(
                new Date(dateOfBirth.split("-").reverse().join("-")).getTime() /
                  1000
              ),
            },
          },
        };

        // Store the updated data
        await AsyncStorage.setItem("userData", JSON.stringify(updatedUserData));
        console.log("Updated User Data:", updatedUserData);

        if (onSubmit) {
          onSubmit(updatedUserData);
        }
        navigation.navigate("MainTabs");
      } catch (error) {
        console.log("Error updating user data:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (isLoading) {
    return (
      <GradientLayout>
        <View style={styles.loadingContainer}>
          <BodyText>Loading...</BodyText>
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollView}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ContentContainer style={styles.container}>
            <View style={styles.logoContainer}>
              <LogoWithText />
            </View>

            <View style={styles.formContainer}>
              <H1Text>Provide your personal information</H1Text>
              <BodyText style={styles.description}>
                We'll send you a code. It helps keep your account secure.
              </BodyText>

              <TextInputField
                label="Full Name"
                value={fullName}
                onChangeText={(text) => setFullName(sanitizeName(text))}
                placeholder="Enter your full name"
                error={errors.fullName}
                style={styles.input}
                maxLength={80}
              />

              <DateInput
                label="Date of Birth"
                value={dateOfBirth}
                onChangeText={setDateOfBirth}
                placeholder="DD-MM-YYYY"
                error={errors.dateOfBirth}
                style={styles.input}
              />

              <View style={styles.genderSection}>
                <BodyText style={styles.label}>Gender</BodyText>
                <View style={styles.genderOptions}>
                  <SelectionOption
                    title="Male"
                    image={MALE_IMAGE}
                    selected={gender === "male"}
                    onPress={() => setGender("male")}
                    style={styles.genderOption}
                  />
                  <SelectionOption
                    title="Female"
                    image={FEMALE_IMAGE}
                    selected={gender === "female"}
                    onPress={() => setGender("female")}
                    style={styles.genderOption}
                  />
                </View>
                {errors.gender && (
                  <BodyText style={styles.errorText}>{errors.gender}</BodyText>
                )}
              </View>

              <TextInputField
                label="Email ID"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email address here"
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
                style={styles.input}
              />
            </View>
          </ContentContainer>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title={isLoading ? "Updating..." : "Proceed to Home"}
            onPress={handleSubmit}
            disabled={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
    paddingBottom: 90, // Add padding to account for fixed footer
  },
  container: {
    flex: 1,
    padding: 20,
  },
  logoContainer: {
    alignItems: "flex-start", // Left align the logo
    marginVertical: 40,
  },
  formContainer: {
    flex: 1,
  },
  description: {
    marginTop: 8,
    marginBottom: 24,
    opacity: 0.8,
  },
  input: {
    marginBottom: 20,
  },
  genderSection: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 12,
    color: "#132644",
  },
  genderOptions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  genderOption: {
    flex: 0.48,
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 12,
    marginTop: 4,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === "ios" ? 34 : 24,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    elevation: 8, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default UserDetailsScreen;
