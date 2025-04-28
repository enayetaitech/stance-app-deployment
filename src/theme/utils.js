import { StyleSheet } from "react-native";
import { colors } from "./colors";
import { fonts } from "./fonts";

export const twStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    textAlignVertical: 'center',
  },
  "basis-1/2": {
    flexBasis: '50%',
  },
  "basis-1/3": {
    flexBasis: '33.33%',
  },
  "basis-2/3": {
    flexBasis: '66.66%',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  "space-between": {
    justifyContent: 'space-between',
  },
  "flex-1": {
    flex: 1,
  },
  "flex-wrap": {
    flexWrap: 'wrap',
  },
  "text-center": {
    textAlign: 'center',
  },

  // Grid styles
  "grid-2": {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    rowGap: 16,
  },

  // Margins
  "ml-4": {
    marginLeft: 4,
  },
  "ml-8": {
    marginLeft: 8,
  },
  "ml-12": {
    marginLeft: 12,
  },
  "ml-16": {
    marginLeft: 16,
  },
  "mr-12": {
    marginRight: 12,
  },
  "mr-16": {
    marginRight: 16,
  },
  "mr-60": {
    marginRight: 60,
  },

  "mt-4": {
    marginTop: 4,
  },
  "mt-10": {
    marginTop: 10,
  },
  "mt-12": {
    marginTop: 12,
  },
  "mt-16": {
    marginTop: 16,
  },
  "mt-20": {
    marginTop: 20,
  },
  "mt-32": {
    marginTop: 32,
  },
  "mt-40": {
    marginTop: 40,
  },
  "mt-75": {
    marginTop: 75,
  },
  "mt-100": {
    marginTop: 100,
  },
  "mb-4": {
    marginBottom: 4,
  },
  "mb-8": {
    marginBottom: 8,
  },
  "mb-10": {
    marginBottom: 10,
  },
  "mb-12": {
    marginBottom: 12,
  },
  "mb-16": {
    marginBottom: 16,
  },
  "mb-20": {
    marginBottom: 20,
  },
  "mb-32": {
    marginBottom: 32,
  },
  "mb-40": {
    marginBottom: 40,
  },
  "m-12": {
    margin: 12,
  },
  "m-16": {
    margin: 16,
  },
  "m-20": {
    margin: 20,
  },

  // Paddings
  "p-12": {
    padding: 12,
  },
  "p-16": {
    padding: 16,
  },
  "p-20": {
    padding: 20,
  },
  "p-24": {
    padding: 24,
  },
  "px-12": {
    paddingHorizontal: 12,
  },
  "px-16": {
    paddingHorizontal: 16,
  },
  "px-20": {
    paddingHorizontal: 20,
  },
  "px-48": {
    paddingHorizontal: 48,
  },
  "py-8": {
    paddingVertical: 8,
  },
  "py-12": {
    paddingVertical: 12,
  },
  "py-16": {
    paddingVertical: 16,
  },
  "my-12": {
    marginVertical: 12,
  },
  "my-16": {
    marginVertical: 16,
  },

  "w-10": {
    width: 10,
  },
  "w-full": {
    width: '100%',
  },
  "h-10": {
    height: 10,
  },
  "h-full": {
    height: '100%',
  },

  "scrollContent": {
    flexGrow: 1,
    marginTop: 4,
    paddingHorizontal: 24,
  },

  "rounded-full": {
    borderRadius: 100,
  },

  "text-danger": {
    color: colors.danger,
  },
  "text-success": {
    color: colors.success,
  },

  "text-right": {
    textAlign: 'right',
  },

  "gap-6": {
    gap: 6,
  },
});