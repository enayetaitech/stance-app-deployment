import React, { useRef } from 'react';
import { TextInput, View, StyleSheet, TouchableWithoutFeedback } from 'react-native';
import { BodyText, SmallText } from './Typography';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';
/**
 * TextInputField - Standard text input field
 */
export const TextInputField = ({ 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  style, 
  inputStyle,
  error,
  ...props 
}) => {
  return (
    <View style={[styles.inputContainer, style]}>
      {label && <BodyText style={styles.inputLabel}>{label}</BodyText>}
      <TextInput
        style={[
          styles.input, 
          error && styles.inputError,
          inputStyle
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.text.tertiary}
        {...props}
      />
      {error && <SmallText style={styles.errorText}>{error}</SmallText>}
    </View>
  );
};

/**
 * OTPInput - Input for one-time password digits
 */
export const OTPInput = React.forwardRef(({ 
  codeLength = 6, 
  value = '', 
  onChangeText,
  ...props 
}, ref) => {
  // Create a ref for the TextInput
  const inputRef = useRef(null);
  
  // Forward the ref while maintaining internal ref functionality
  React.useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus();
    },
  }));
  
  // Split the value into an array of characters
  const codeArray = value.split('').concat(Array(codeLength - value.length).fill(''));
  
  // Function to focus the input
  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };
  
  return (
    <TouchableWithoutFeedback onPress={focusInput}>
      <View style={styles.otpContainer}>
        {codeArray.map((digit, index) => (
          <View 
            key={index} 
            style={[
              styles.otpDigitContainer,
              digit ? styles.otpDigitFilled : {}
            ]}
          >
            <SmallText style={styles.otpDigit}>{digit}</SmallText>
          </View>
        ))}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          value={value}
          onChangeText={(text) => {
            // Only allow digits and limit to codeLength
            const cleanedText = text.replace(/[^0-9]/g, '').slice(0, codeLength);
            onChangeText(cleanedText);
          }}
          keyboardType="number-pad"
          maxLength={codeLength}
          {...props}
        />
      </View>
    </TouchableWithoutFeedback>
  );
});

/**
 * DateInput - Input field for date selection
 */
export const DateInput = ({ 
  label, 
  value, 
  onChangeText, 
  placeholder = 'DD-MM-YYYY',
  style,
  inputStyle,
  error,
  ...props 
}) => {
  return (
    <View style={[styles.inputContainer, style]}>
      {label && <SmallText style={styles.label}>{label}</SmallText>}
      <TextInput
        style={[
          styles.input, 
          error && styles.inputError,
          inputStyle
        ]}
        value={value}
        onChangeText={(text) => {
          // Format as DD-MM-YYYY
          const cleaned = text.replace(/[^0-9]/g, '');
          let formatted = '';
          
          if (cleaned.length > 0) {
            formatted = cleaned.slice(0, 2);
            if (cleaned.length > 2) {
              formatted += '-' + cleaned.slice(2, 4);
              if (cleaned.length > 4) {
                formatted += '-' + cleaned.slice(4, 8);
              }
            }
          }
          
          onChangeText(formatted);
        }}
        placeholder={placeholder}
        placeholderTextColor="#9E9E9E"
        keyboardType="number-pad"
        maxLength={10} // DD-MM-YYYY = 10 chars
        {...props}
      />
      {error && <SmallText style={styles.errorText}>{error}</SmallText>}
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    marginBottom: 16,
    width: '100%',
  },
  inputLabel: {
    fontFamily: fonts.dmSans.bold,
    fontSize: 13,
    color: colors.text.primary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    borderRadius: 12,
    padding: 16,
    fontSize: 13,
    color: colors.text.primary,
    fontFamily: fonts.dmSans.regular,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    color: '#FF3B30',
    marginTop: 4,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    position: 'relative',
  },
  otpDigitContainer: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  otpDigitFilled: {
    borderColor: 'rgba(19, 38, 68, 1)',
    backgroundColor: 'rgba(173, 220, 236, 0.16)',
  },
  otpDigit: {
    fontSize: 20,
    lineHeight: 24,
    color: colors.text.primary,
    fontFamily: fonts.dmSans.medium,
  },
  hiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
}); 