/**
 * VALD Exercise Mapper Utility
 * Maps raw exercise keys to display names and metric details from vald-exercise-details collection
 */

// Cache for exercise metadata to avoid repeated API calls
let exerciseMetadataCache = null;

/**
 * Get display name for an exercise key
 * @param {string} exerciseKey - Exercise key (can be raw key or display name)
 * @param {Array} metadata - Exercise metadata array from API
 * @returns {string} Display name or original key if not found
 */
export const getExerciseDisplayName = (exerciseKey, metadata) => {
  console.log(`🔍 getExerciseDisplayName called with key: "${exerciseKey}"`);
  console.log(`🔍 Metadata array length: ${metadata?.length || 0}`);
  
  if (!metadata || !Array.isArray(metadata)) {
    console.warn('⚠️ No metadata provided for exercise mapping');
    return exerciseKey;
  }

  if (metadata.length === 0) {
    console.warn('⚠️ Metadata array is empty');
    return exerciseKey;
  }

  // Try to find by key field (could be raw key or display name)
  let exercise = metadata.find((ex) => ex.key === exerciseKey);
  
  // If not found, try to find by displayName field
  if (!exercise) {
    exercise = metadata.find((ex) => ex.displayName === exerciseKey);
  }
  
  // If still not found, try case-insensitive match
  if (!exercise) {
    const lowerKey = exerciseKey.toLowerCase();
    exercise = metadata.find((ex) => 
      ex.key?.toLowerCase() === lowerKey || 
      ex.displayName?.toLowerCase() === lowerKey
    );
  }
  
  if (exercise) {
    const displayName = exercise.displayName || exercise.key;
    console.log(`✅ Mapped "${exerciseKey}" → "${displayName}"`);
    return displayName;
  }

  console.warn(`⚠️ No mapping found for exercise: ${exerciseKey}`);
  console.log(`🔍 Available keys in metadata:`, metadata.slice(0, 5).map(e => `${e.key} / ${e.displayName}`));
  return exerciseKey;
};

/**
 * Get metric details for an exercise
 * @param {string} exerciseKey - Raw exercise key
 * @param {Array} metadata - Exercise metadata array from API
 * @returns {Array} Array of metric objects with name, description, unit, etc.
 */
export const getExerciseMetrics = (exerciseKey, metadata) => {
  if (!metadata || !Array.isArray(metadata)) {
    return [];
  }

  const exercise = metadata.find((ex) => ex.key === exerciseKey);
  return exercise?.metrics || [];
};

/**
 * Get full exercise details
 * @param {string} exerciseKey - Raw exercise key
 * @param {Array} metadata - Exercise metadata array from API
 * @returns {Object|null} Exercise object with all details or null if not found
 */
export const getExerciseDetails = (exerciseKey, metadata) => {
  if (!metadata || !Array.isArray(metadata)) {
    return null;
  }

  return metadata.find((ex) => ex.key === exerciseKey) || null;
};

/**
 * Set metadata cache
 * @param {Array} metadata - Exercise metadata array from API
 */
export const setMetadataCache = (metadata) => {
  exerciseMetadataCache = metadata;
  console.log(`📦 Cached ${metadata?.length || 0} exercise metadata entries`);
};

/**
 * Get metadata cache
 * @returns {Array|null} Cached metadata or null
 */
export const getMetadataCache = () => {
  return exerciseMetadataCache;
};

/**
 * Clear metadata cache
 */
export const clearMetadataCache = () => {
  exerciseMetadataCache = null;
  console.log('🗑️ Cleared exercise metadata cache');
};
