/* eslint-disable prettier/prettier */
import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { TextInputField } from '../ui-atoms/Inputs';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import BottomSheet from '../ui-molecules/BottomSheet';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFiles, uploadFile } from '../../utils/network';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

const UploadsScreen = ({ navigation }) => {
  // State management
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [userId, setUserId] = useState(null);

  // Upload form state
  const [showUploadSheet, setShowUploadSheet] = useState(false);
  const [documentName, setDocumentName] = useState('');
  const [documentDetails, setDocumentDetails] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [showFileOptions, setShowFileOptions] = useState(false);

  // Helper function to get MIME type from file extension
  const getMimeType = (uri) => {
    const extension = uri.split('.').pop().toLowerCase();
    const mimeTypes = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      txt: 'text/plain',
    };
    return mimeTypes[extension] || 'application/octet-stream';
  };

  // Load user data and documents on mount
  useEffect(() => {
    loadUserDataAndDocuments();
  }, []);

  const loadUserDataAndDocuments = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        const patientId = data.user._id;
        setUserId(patientId);
        await loadDocuments(patientId);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert('Error', 'Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async (patientId) => {
    try {
      const response = await getFiles(patientId, 'USER', 'PATIENT_UPLOAD');
      const files = response?.files || [];
      setDocuments(files);
    } catch (error) {
      console.error('Error loading documents:', error);
      Alert.alert('Error', 'Failed to load documents');
    }
  };

  // File selection handlers
  const handleTakePhoto = async () => {
    setShowFileOptions(false);

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Camera permission is needed to take photos');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setSelectedFile({
        uri: asset.uri,
        type: 'image/jpeg',
        name: `photo_${Date.now()}.jpg`,
      });
      setShowUploadSheet(true);
    }
  };

  const handleChooseFromGallery = async () => {
    setShowFileOptions(false);

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Photo library permission is needed');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const fileName = asset.uri.split('/').pop() || `image_${Date.now()}.jpg`;
      const mimeType = getMimeType(asset.uri);
      setSelectedFile({
        uri: asset.uri,
        type: mimeType,
        name: fileName,
      });
      setShowUploadSheet(true);
    }
  };

  const handleSelectDocument = async () => {
    setShowFileOptions(false);

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mimeType = asset.mimeType || getMimeType(asset.uri);
        setSelectedFile({
          uri: asset.uri,
          type: mimeType,
          name: asset.name,
        });
        setShowUploadSheet(true);
      }
    } catch (error) {
      console.error('Error selecting document:', error);
      Alert.alert('Error', 'Failed to select document');
    }
  };

  // Upload handler
  const handleUpload = async () => {
    if (!documentName.trim()) {
      Alert.alert('Validation Error', 'Please enter a document name');
      return;
    }

    if (!selectedFile) {
      Alert.alert('Validation Error', 'Please select a file');
      return;
    }

    try {
      setUploading(true);

      await uploadFile({
        file: selectedFile,
        name: documentName,
        details: documentDetails,
        ownerId: userId,
        ownerType: 'USER',
        documentType: 'PATIENT_UPLOAD',
      });

      Alert.alert('Success', 'Document uploaded successfully');

      // Reset form
      setDocumentName('');
      setDocumentDetails('');
      setSelectedFile(null);
      setShowUploadSheet(false);

      // Reload documents
      await loadDocuments(userId);
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Upload Failed', error.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  // Download handler
  const handleDownload = async (document) => {
    try {
      if (!document.url) {
        Alert.alert('Error', 'Document URL not available');
        return;
      }

      // Open in browser
      const supported = await Linking.canOpenURL(document.url);
      if (supported) {
        await Linking.openURL(document.url);
      } else {
        Alert.alert('Error', 'Cannot open document URL');
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', 'Failed to open document');
    }
  };

  // Format date
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Transform documents to card items
  const documentItems = documents.map((doc) => ({
    title: doc.name || doc.filename,
    description: `${formatDate(doc.createdAt)}${doc.details ? ` • ${doc.details}` : ''}`,
    leftElement: <Ionicons name="document-text" size={20} color={colors.primary} />,
    rightElement: (
      <TouchableOpacity onPress={() => handleDownload(doc)}>
        <Ionicons name="download-outline" size={20} color={colors.primary} />
      </TouchableOpacity>
    ),
  }));

  // File options for BottomSheet
  const fileOptions = [
    {
      title: 'Take Photo',
      leftElement: <Ionicons name="camera-outline" size={20} color={colors.primary} />,
      onPress: handleTakePhoto,
    },
    {
      title: 'Choose from Gallery',
      leftElement: <Ionicons name="images-outline" size={20} color={colors.primary} />,
      onPress: handleChooseFromGallery,
    },
    {
      title: 'Select File',
      leftElement: <Ionicons name="folder-open-outline" size={20} color={colors.primary} />,
      onPress: handleSelectDocument,
    },
  ];

  return (
    <GradientLayout>
      <ScreenHeader title="Clinical Documents" />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Upload Button */}
            <View style={styles.section}>
              <PrimaryButton
                title="Upload New Document"
                icon="add-circle-outline"
                onPress={() => setShowFileOptions(true)}
              />
            </View>

            {/* Documents List */}
            <View style={styles.section}>
              <H3Text style={styles.sectionTitle}>Uploaded Documents</H3Text>
              {documentItems.length > 0 ? (
                <MultipleInfoCard items={documentItems} />
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons
                    name="document-text-outline"
                    size={48}
                    color={colors.borderGradient?.start || '#ccc'}
                  />
                  <BodyText style={styles.emptyText}>No documents uploaded yet</BodyText>
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </View>

      {/* File Selection Options BottomSheet */}
      <BottomSheet
        isVisible={showFileOptions}
        onClose={() => setShowFileOptions(false)}
        title="Choose Upload Option"
      >
        <MultipleInfoCard items={fileOptions} touchable={true} />
      </BottomSheet>

      {/* Upload Form BottomSheet */}
      <BottomSheet
        isVisible={showUploadSheet}
        onClose={() => {
          if (!uploading) {
            setShowUploadSheet(false);
            setDocumentName('');
            setDocumentDetails('');
            setSelectedFile(null);
          }
        }}
        title="Upload Document"
        isFullExpanded={true}
      >
        <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
          <TextInputField
            label="Document Name*"
            value={documentName}
            onChangeText={setDocumentName}
            placeholder="Enter document name"
            editable={!uploading}
          />

          <TextInputField
            label="Details (optional)"
            value={documentDetails}
            onChangeText={setDocumentDetails}
            placeholder="Enter document details"
            multiline
            numberOfLines={3}
            editable={!uploading}
            style={{ height: 80 }}
          />

          {selectedFile && (
            <View style={styles.filePreview}>
              <Ionicons name="document" size={20} color={colors.primary} />
              <BodyText style={styles.fileName}>{selectedFile.name}</BodyText>
            </View>
          )}

          <View style={styles.buttonContainer}>
            <PrimaryButton
              title={uploading ? 'Uploading...' : 'Upload'}
              onPress={handleUpload}
              disabled={uploading || !documentName.trim() || !selectedFile}
            />
          </View>
        </ScrollView>
      </BottomSheet>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 16,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 16,
    color: colors.tertiary,
    fontSize: 16,
    textAlign: 'center',
  },
  formContainer: {
    padding: 20,
  },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F5F7F0',
    borderRadius: 8,
    marginBottom: 16,
  },
  fileName: {
    marginLeft: 8,
    color: colors.primary,
    flex: 1,
  },
  buttonContainer: {
    marginTop: 16,
  },
});

export default UploadsScreen;
