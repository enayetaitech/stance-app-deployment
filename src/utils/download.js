import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, Platform } from 'react-native';

// Track if a permission request is in progress to prevent concurrent requests
let isPermissionRequestInProgress = false;

/**
 * Downloads a PDF report from a URL and saves it directly to Downloads folder (Android) or share (iOS)
 * @param {string} pdfUrl - The URL of the PDF to download
 * @param {string} fileName - Optional custom filename (defaults to report-{timestamp}.pdf)
 * @returns {Promise<void>}
 */
export const downloadReportPDF = async (pdfUrl, fileName = null) => {
  try {
    if (!pdfUrl) {
      Alert.alert('Error', 'PDF URL is not available');
      return;
    }

    // Create filename
    const timestamp = new Date().getTime();
    const filename = fileName || `report-${timestamp}.pdf`;
    const tempFileUri = `${FileSystem.documentDirectory}${filename}`;

    // Download the PDF file to temporary location first
    const downloadResult = await FileSystem.downloadAsync(pdfUrl, tempFileUri);

    if (downloadResult.status !== 200) {
      throw new Error(`Download failed with status: ${downloadResult.status}`);
    }

    // Verify the file was downloaded
    const fileInfo = await FileSystem.getInfoAsync(tempFileUri);
    if (!fileInfo.exists || fileInfo.size === 0) {
      throw new Error('File was not downloaded successfully');
    }

    if (Platform.OS === 'android') {
      // On Android, use Storage Access Framework to save directly to Downloads
      try {
        // Check if a permission request is already in progress
        if (isPermissionRequestInProgress) {
          // If permission request is in progress, fall back to share dialog
          const isAvailable = await Sharing.isAvailableAsync();
          if (isAvailable) {
            await Sharing.shareAsync(downloadResult.uri, {
              mimeType: 'application/pdf',
              dialogTitle: 'Save Report PDF',
            });
          } else {
            Alert.alert(
              'Download Complete',
              `Report PDF has been saved to: ${downloadResult.uri}`,
              [{ text: 'OK' }]
            );
          }
          return;
        }

        // Set flag to prevent concurrent requests
        isPermissionRequestInProgress = true;
        
        // Request permission to access Downloads folder
        const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        
        // Reset flag after permission request completes
        isPermissionRequestInProgress = false;
        
        if (permissions.granted) {
          // Read the file as base64
          const base64 = await FileSystem.readAsStringAsync(downloadResult.uri, {
            encoding: FileSystem.EncodingType.Base64,
          });

          // Create the file in Downloads folder
          const fileUri = await FileSystem.StorageAccessFramework.createFileAsync(
            permissions.directoryUri,
            filename,
            'application/pdf'
          );

          // Write the file content
          await FileSystem.writeAsStringAsync(fileUri, base64, {
            encoding: FileSystem.EncodingType.Base64,
          });

          // Show success message
          Alert.alert(
            'Download Complete',
            `Report PDF has been saved to Downloads folder.`,
            [{ text: 'OK' }]
          );
        } else {
          // If permission denied, fall back to share dialog
          const isAvailable = await Sharing.isAvailableAsync();
          if (isAvailable) {
            await Sharing.shareAsync(downloadResult.uri, {
              mimeType: 'application/pdf',
              dialogTitle: 'Save Report PDF',
            });
          } else {
            Alert.alert(
              'Download Complete',
              `Report PDF has been saved to: ${downloadResult.uri}`,
              [{ text: 'OK' }]
            );
          }
        }
      } catch (storageError) {
        // Reset flag on error
        isPermissionRequestInProgress = false;
        
        console.error('Storage Access Framework error:', storageError);
        
        // Check if error is due to unfinished permission request
        const errorMessage = storageError?.message || '';
        if (errorMessage.includes('unfinished permission request')) {
          // If there's an unfinished request, just use share dialog
          const isAvailable = await Sharing.isAvailableAsync();
          if (isAvailable) {
            await Sharing.shareAsync(downloadResult.uri, {
              mimeType: 'application/pdf',
              dialogTitle: 'Save Report PDF',
            });
          } else {
            Alert.alert(
              'Download Complete',
              `Report PDF has been saved to: ${downloadResult.uri}`,
              [{ text: 'OK' }]
            );
          }
          return;
        }
        
        // Fall back to share dialog if Storage Access Framework fails for other reasons
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(downloadResult.uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save Report PDF',
          });
        } else {
          Alert.alert(
            'Download Complete',
            `Report PDF has been saved to: ${downloadResult.uri}`,
            [{ text: 'OK' }]
          );
        }
      }
    } else {
      // On iOS, use share dialog (standard iOS behavior)
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(downloadResult.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save Report PDF',
        });
      } else {
        Alert.alert(
          'Download Complete',
          `Report PDF has been saved to: ${downloadResult.uri}`,
          [{ text: 'OK' }]
        );
      }
    }
  } catch (error) {
    console.error('Error downloading PDF:', error);
    Alert.alert(
      'Download Failed',
      error.message || 'Failed to download report PDF. Please try again.',
      [{ text: 'OK' }]
    );
  }
};


