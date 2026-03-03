/**
 * Utility functions for VALD Exercise Card UI
 * Adapted from stance-dashboard-frontend valdCardUtils.ts
 */

// VALD app colors
export const VALD_COLORS = {
  left: '#00a2ff',  // Blue
  right: '#ff7a00', // Orange
};

/**
 * Metric Label Map
 */
export const METRIC_LABEL_MAP = {
  // ForceFrame
  graphMaxForce: 'Max Force',
  graphAvgForce: 'Avg Force',
  graphMaxForceAsymmetry: 'Max Force Asymmetry',
  graphAvgForceAsymmetry: 'Avg Force Asymmetry',
  abGraphJson: 'Abduction Force',
  adGraphJson: 'Adduction Force',
  irGraphJson: 'Internal Rotation',
  erGraphJson: 'External Rotation',
  // ForceDeck - CMJ
  maxRsiGraph: 'Max RSI',
  maxPeakPowerByBmGraph: 'Peak Power (W/kg)',
  maxEccentricMeanForceAsymGraph: 'Eccentric Mean Force Asym',
  maxConcentricMeanForceAsymGraph: 'Concentric Mean Force Asym',
  // ForceDeck - Drop Jump
  jumpHeightFlightTimeGraph: 'Jump Height (Flight Time)',
  max_jump_height_flight_time_graph: 'Jump Height (Flight Time)',
  peak_power_bm_graph: 'Peak Power (W/kg)',
  max_peak_power_bm_graph: 'Peak Power (W/kg)',
  peak_landing_force_graph: 'Peak Landing Force Asym',
  max_peak_landing_force_graph: 'Peak Landing Force Asym',
  peak_impact_force_graph: 'Peak Impact Force Asym',
  max_peak_impact_force_graph: 'Peak Impact Force Asym',
  // ForceDeck - Push Up
  maxPeakForceGraph: 'Max Peak Force',
  maxConcentricPeakForceAsymGraph: 'Concentric Peak Force Asym',
  maxEccentricPeakPowerGraph: 'Eccentric Peak Power',
  // ForceDeck - Land and Hop
  maxTimeToStabilisationBilateralTotalGraph: 'Time to Stabilisation',
  max_time_to_stabilisation_bilateral_total_graph: 'Time to Stabilisation',
  maxPeakDropLandingForceAsymGraph: 'Peak Drop Landing Force Asym',
  max_peak_drop_landing_force_asym_graph: 'Peak Drop Landing Force Asym',
  maxTimeToStabilisationAsymGraph: 'Time to Stabilisation Asym',
  max_time_to_stabilisation_asym_graph: 'Time to Stabilisation Asym',
  // ForceDeck - Squat Assessment
  graphMaxConcentricMeanPowerByBw: 'Concentric Mean Power (W/kg)',
  graphMaxEccentricPeakPower: 'Eccentric Peak Power',
  graphMeanAsymmetry: 'Mean Asymmetry',
  // ForceDeck - SL Land & Hold
  graphTimeToStabilisation: 'Time to Stabilisation',
  graphPeakDropForce: 'Peak Drop Force',
  // ForceDeck - SL Range of Stability
  copRangeAntpostGraph: 'COP Range Anterior-Posterior',
  copRangeMedlatGraph: 'COP Range Medial-Lateral',
  copEllipseAreaGraph: 'COP Ellipse Area',
  // Dynamo
  graphMaxForceRightAndLeft: 'Max Force (L vs R)',
  graphMaxAsymmetry: 'Max Force Asymmetry',
  graphAsymmetryMaxForce: 'Max Force Asymmetry',
  graphMaxRfd: 'Max RFD',
  graphMaxRfdRightAndLeft: 'Max RFD (L vs R)',
};

/**
 * Scans exercise data for keys whose values have a `graph_type` property.
 * Handles ForceFrame (graph object), ForceDeck (data object), and Dynamo (data object)
 */
export function getAvailableMetrics(exerciseData) {
  if (!exerciseData || typeof exerciseData !== 'object') return [];

  const metrics = [];
  const seen = new Set();

  // ForceFrame: Check graph object
  if (exerciseData.graph && typeof exerciseData.graph === 'object') {
    for (const key of Object.keys(exerciseData.graph)) {
      const item = exerciseData.graph[key];
      if (item && typeof item === 'object' && item.graph_type && !seen.has(key)) {
        seen.add(key);
        metrics.push({
          key,
          label: formatMetricLabel(key),
          data: item,
        });
      }
    }
  }

  // ForceDeck/Dynamo: Check data object
  if (exerciseData.data && typeof exerciseData.data === 'object') {
    for (const key of Object.keys(exerciseData.data)) {
      const metric = exerciseData.data[key];
      if (metric && (metric.left || metric.right || metric.trial) && !seen.has(key)) {
        seen.add(key);
        // Convert to graph-like structure
        const sessionDates = exerciseData.sessionDates || [];
        metrics.push({
          key,
          label: formatMetricLabel(key),
          data: {
            graph_type: 'line',
            x_axis_entities: sessionDates,
            y_axis_entities_left: metric.left?.values || [],
            y_axis_entities_right: metric.right?.values || [],
            y_axis_entities_asym: metric.asym?.values || [],
            unit: '',
            y_axis_label: key.replace(/([A-Z])/g, ' $1').trim(),
          },
        });
      }
    }
  }

  // Dynamo: Check for gripSqueeze structure
  if (exerciseData.gripSqueeze && typeof exerciseData.gripSqueeze === 'object') {
    const gripData = exerciseData.gripSqueeze;
    for (const key of Object.keys(gripData)) {
      const item = gripData[key];
      if (item && typeof item === 'object' && item.graph_type && !seen.has(key)) {
        seen.add(key);
        metrics.push({
          key,
          label: formatMetricLabel(key),
          data: item,
        });
      }
    }
  }

  // Legacy: Check direct properties
  for (const key of Object.keys(exerciseData)) {
    const item = exerciseData[key];
    if (item && typeof item === 'object' && item.graph_type && !seen.has(key)) {
      seen.add(key);
      metrics.push({
        key,
        label: formatMetricLabel(key),
        data: item,
      });
    }
  }

  return metrics;
}

/**
 * Format metric key to readable label
 */
export function formatMetricLabel(key) {
  return METRIC_LABEL_MAP[key] || key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim();
}

/**
 * Extracts left/right values, percentage changes, asymmetry, and unit
 * from exercise data based on the selected metric key.
 * Handles ForceFrame (data + graph), ForceDeck (data), and Dynamo (data)
 */
export function extractExerciseValues(exerciseData, metricKey) {
  if (!exerciseData || typeof exerciseData !== 'object') {
    return { unit: '', isSingleValue: false };
  }

  // Determine unit from graph data
  let unit = '';
  let graphData = null;
  
  // ForceFrame: graph object
  if (exerciseData.graph && exerciseData.graph[metricKey]) {
    graphData = exerciseData.graph[metricKey];
    unit = graphData.unit || graphData.y_axis_label || '';
  }
  
  // ForceDeck/Dynamo or legacy: direct property
  if (!graphData && exerciseData[metricKey]) {
    graphData = exerciseData[metricKey];
    unit = graphData.unit || graphData.y_axis_label || '';
  }

  // Extract values from data object (ForceFrame, ForceDeck, Dynamo)
  if (exerciseData.data && exerciseData.data[metricKey]) {
    const metricData = exerciseData.data[metricKey];
    
    // Check if it has left/right structure
    if (metricData.left && metricData.right) {
      const leftValue = metricData.left.max;
      const rightValue = metricData.right.max;
      const asymValue = metricData.asym?.max;
      
      // Calculate percent change using graph historical data (more reliable)
      let leftPercentChange = null;
      let rightPercentChange = null;
      
      // Try to get historical values from graph first (ForceFrame)
      if (graphData) {
        const leftHistorical = graphData.y_axis_entities_left || graphData.y_axis_entity_left || graphData.x_axis_entity_left;
        const rightHistorical = graphData.y_axis_entities_right || graphData.y_axis_entity_right || graphData.x_axis_entity_right;
        
        if (leftHistorical && leftHistorical.length >= 2) {
          const leftCurrent = leftHistorical[leftHistorical.length - 1];
          const leftPrevious = leftHistorical[leftHistorical.length - 2];
          if (leftPrevious !== 0 && leftPrevious !== null && leftPrevious !== undefined) {
            leftPercentChange = (((leftCurrent - leftPrevious) / Math.abs(leftPrevious)) * 100).toFixed(1);
          }
        }
        
        if (rightHistorical && rightHistorical.length >= 2) {
          const rightCurrent = rightHistorical[rightHistorical.length - 1];
          const rightPrevious = rightHistorical[rightHistorical.length - 2];
          if (rightPrevious !== 0 && rightPrevious !== null && rightPrevious !== undefined) {
            rightPercentChange = (((rightCurrent - rightPrevious) / Math.abs(rightPrevious)) * 100).toFixed(1);
          }
        }
      }
      
      // Fallback: try data.values array (ForceDeck/Dynamo)
      if (leftPercentChange === null && metricData.left.values && metricData.left.values.length >= 2) {
        const leftValues = metricData.left.values;
        const leftCurrent = leftValues[leftValues.length - 1];
        const leftPrevious = leftValues[leftValues.length - 2];
        if (leftPrevious !== 0 && leftPrevious !== null && leftPrevious !== undefined) {
          leftPercentChange = (((leftCurrent - leftPrevious) / Math.abs(leftPrevious)) * 100).toFixed(1);
        }
      }
      
      if (rightPercentChange === null && metricData.right.values && metricData.right.values.length >= 2) {
        const rightValues = metricData.right.values;
        const rightCurrent = rightValues[rightValues.length - 1];
        const rightPrevious = rightValues[rightValues.length - 2];
        if (rightPrevious !== 0 && rightPrevious !== null && rightPrevious !== undefined) {
          rightPercentChange = (((rightCurrent - rightPrevious) / Math.abs(rightPrevious)) * 100).toFixed(1);
        }
      }
      
      console.log(`📊 extractExerciseValues for ${metricKey}:`, {
        leftValue,
        rightValue,
        leftPercentChange,
        rightPercentChange,
        asymValue,
        hasGraphLeftValues: graphData?.y_axis_entities_left?.length || graphData?.y_axis_entity_left?.length || graphData?.x_axis_entity_left?.length,
        hasGraphRightValues: graphData?.y_axis_entities_right?.length || graphData?.y_axis_entity_right?.length || graphData?.x_axis_entity_right?.length,
        hasDataLeftValues: metricData.left.values?.length,
        hasDataRightValues: metricData.right.values?.length,
      });
      
      return {
        leftValue,
        rightValue,
        leftPercentChange,
        rightPercentChange,
        asymmetry: asymValue !== undefined && asymValue !== null ? { value: asymValue } : undefined,
        unit: unit || 'N',
        isSingleValue: false,
      };
    }
    
    // Check if it has trial structure (ForceDeck single value metrics)
    if (metricData.trial) {
      return {
        singleValue: metricData.trial.max,
        unit: unit || '',
        isSingleValue: true,
      };
    }
  }

  // Dynamo: Check for gripSqueeze structure
  if (exerciseData.gripSqueeze && typeof exerciseData.gripSqueeze === 'object') {
    const gripData = exerciseData.gripSqueeze;
    
    console.log('🔍 Dynamo gripSqueeze found, keys:', Object.keys(gripData));
    
    // Dynamo has maxForceLeft/maxForceRight arrays (not graph objects with y_axis_entities)
    if (gripData.maxForceLeft && gripData.maxForceRight && 
        Array.isArray(gripData.maxForceLeft) && Array.isArray(gripData.maxForceRight)) {
      
      const leftValues = gripData.maxForceLeft;
      const rightValues = gripData.maxForceRight;
      
      // Get the most recent values (last in array)
      const leftValue = leftValues[leftValues.length - 1];
      const rightValue = rightValues[rightValues.length - 1];
      
      // Calculate percentage changes if we have historical data
      let leftPercentChange = null;
      let rightPercentChange = null;
      
      if (leftValues.length >= 2) {
        const leftCurrent = leftValues[leftValues.length - 1];
        const leftPrevious = leftValues[leftValues.length - 2];
        if (leftPrevious !== 0 && leftPrevious !== null && leftPrevious !== undefined) {
          leftPercentChange = (((leftCurrent - leftPrevious) / Math.abs(leftPrevious)) * 100).toFixed(1);
        }
      }
      
      if (rightValues.length >= 2) {
        const rightCurrent = rightValues[rightValues.length - 1];
        const rightPrevious = rightValues[rightValues.length - 2];
        if (rightPrevious !== 0 && rightPrevious !== null && rightPrevious !== undefined) {
          rightPercentChange = (((rightCurrent - rightPrevious) / Math.abs(rightPrevious)) * 100).toFixed(1);
        }
      }
      
      console.log(`✅ Dynamo gripSqueeze extracted:`, {
        leftValue,
        rightValue,
        leftPercentChange,
        rightPercentChange,
        unit: 'N',
      });
      
      return {
        leftValue,
        rightValue,
        leftPercentChange,
        rightPercentChange,
        unit: 'N',
        isSingleValue: false,
      };
    }
    
    // If we reach here, gripSqueeze exists but no valid data found
    console.log('⚠️ gripSqueeze found but no maxForceLeft/maxForceRight arrays');
  }

  // Legacy fallback for old data structures
  // Check for any graph-like property at the top level
  const topLevelKeys = Object.keys(exerciseData);
  for (const key of topLevelKeys) {
    const value = exerciseData[key];
    if (value && typeof value === 'object' && value.graph_type) {
      // Found a graph property - extract from it
      const graphData = value;
      
      // Check for single value structure (ForceDeck: x_axis_entity is the value, y_axis_entity is the date)
      if (graphData.x_axis_entity !== undefined && graphData.y_axis_entity !== undefined) {
        console.log(`📊 ForceDeck single value: ${key} = ${graphData.x_axis_entity}`);
        
        // Extract metric label from y_axis_label or key
        let metricLabel = graphData.y_axis_label || '';
        
        // If y_axis_label is just "Value (unit)", use the key name instead
        if (!metricLabel || metricLabel.match(/^Value\s*\(/i)) {
          // Convert key from snake_case or camelCase to readable format
          metricLabel = formatMetricLabel(key);
        } else {
          // Remove "Value (unit)" pattern and just keep the metric name
          metricLabel = metricLabel.replace(/\s*\(.*?\)\s*$/, '').replace(/^Value\s*/i, '').trim();
        }
        
        console.log(`📊 ForceDeck metricLabel: "${metricLabel}" from key: "${key}", y_axis_label: "${graphData.y_axis_label}"`);
        
        return {
          singleValue: graphData.x_axis_entity,
          unit: graphData.unit || '',
          metricLabel: metricLabel,
          isSingleValue: true,
        };
      }
      
      // Check if it has left/right data
      const leftData = graphData.y_axis_entity_left || graphData.x_axis_entity_left || [];
      const rightData = graphData.y_axis_entity_right || graphData.x_axis_entity_right || [];
      
      if (leftData.length > 0 && rightData.length > 0) {
        const leftValue = leftData[leftData.length - 1];
        const rightValue = rightData[rightData.length - 1];
        
        let leftPercentChange = null;
        let rightPercentChange = null;
        
        if (leftData.length >= 2) {
          const leftCurrent = leftData[leftData.length - 1];
          const leftPrevious = leftData[leftData.length - 2];
          if (leftPrevious !== 0 && leftPrevious !== null && leftPrevious !== undefined) {
            leftPercentChange = (((leftCurrent - leftPrevious) / Math.abs(leftPrevious)) * 100).toFixed(1);
          }
        }
        
        if (rightData.length >= 2) {
          const rightCurrent = rightData[rightData.length - 1];
          const rightPrevious = rightData[rightData.length - 2];
          if (rightPrevious !== 0 && rightPrevious !== null && rightPrevious !== undefined) {
            rightPercentChange = (((rightCurrent - rightPrevious) / Math.abs(rightPrevious)) * 100).toFixed(1);
          }
        }
        
        return {
          leftValue,
          rightValue,
          leftPercentChange,
          rightPercentChange,
          unit: graphData.unit || graphData.y_axis_label || '',
          isSingleValue: false,
        };
      }
      
      // Check if it has single value data
      const singleData = graphData.y_axis_entities || graphData.y_vals || [];
      if (singleData.length > 0) {
        return {
          singleValue: singleData[singleData.length - 1],
          unit: graphData.unit || graphData.y_axis_label || '',
          isSingleValue: true,
        };
      }
    }
  }
  
  // ForceFrame: Knee Extension / Hip Flexion (maxOuterLeftForce / maxOuterRightForce)
  if (exerciseData.maxOuterLeftForce !== undefined || exerciseData.avgOuterLeftForce !== undefined) {
    const isMax = metricKey.toLowerCase().includes('max');
    const isAsymmetry = metricKey.toLowerCase().includes('asymmetry');

    if (isAsymmetry) {
      const asymData = exerciseData.maxAsymmetry;
      return {
        asymmetry: asymData ? { side: asymData.asymmetry_side, value: asymData.asymmetry_val } : undefined,
        unit: '%',
        isSingleValue: true,
      };
    }

    const leftVal = isMax ? exerciseData.maxOuterLeftForce : exerciseData.avgOuterLeftForce;
    const rightVal = isMax ? exerciseData.maxOuterRightForce : exerciseData.avgOuterRightForce;
    const asymData = exerciseData.maxAsymmetry;

    return {
      leftValue: leftVal,
      rightValue: rightVal,
      leftPercentChange: exerciseData.leftPercentChange,
      rightPercentChange: exerciseData.rightPercentChange,
      asymmetry: asymData ? { side: asymData.asymmetry_side, value: asymData.asymmetry_val } : undefined,
      unit: unit || 'N',
      isSingleValue: false,
    };
  }

  // ForceFrame: Hip Ad/Ab
  if (exerciseData.maxAbLeftForce !== undefined || exerciseData.maxAdLeftForce !== undefined) {
    const isAb = metricKey.toLowerCase().includes('ab');
    const leftVal = isAb ? exerciseData.maxAbLeftForce : exerciseData.maxAdLeftForce;
    const rightVal = isAb ? exerciseData.maxAbRightForce : exerciseData.maxAdRightForce;
    const asymData = isAb ? exerciseData.asymmetryMaxAb : exerciseData.asymmetryMaxAd;

    return {
      leftValue: leftVal,
      rightValue: rightVal,
      leftPercentChange: isAb ? exerciseData.abLeftPercentChange : exerciseData.adLeftPercentChange,
      rightPercentChange: isAb ? exerciseData.abRightPercentChange : exerciseData.adRightPercentChange,
      asymmetry: asymData ? { side: asymData.asymmetry_side, value: asymData.asymmetry_val } : undefined,
      unit: unit || 'N',
      isSingleValue: false,
    };
  }

  // ForceFrame: Shoulder IR/ER
  if (exerciseData.irGraphJson !== undefined || exerciseData.erGraphJson !== undefined) {
    const isIr = metricKey.toLowerCase().includes('ir');
    const leftVal = isIr ? exerciseData.maxInnerLeftForce : exerciseData.maxOuterLeftForce;
    const rightVal = isIr ? exerciseData.maxInnerRightForce : exerciseData.maxOuterRightForce;
    const asymData = isIr ? exerciseData.asymmetryMaxInner : exerciseData.asymmetryMaxOuter;

    return {
      leftValue: leftVal,
      rightValue: rightVal,
      asymmetry: asymData ? { side: asymData.asymmetry_side, value: asymData.asymmetry_val } : undefined,
      unit: unit || 'N',
      isSingleValue: false,
    };
  }

  // Fallback
  return { unit: unit || '', isSingleValue: false };
}

/**
 * Normalize graph data to handle different field name conventions
 */
export function normalizeGraphData(graphData) {
  if (!graphData) return null;
  const normalized = { ...graphData };

  if (graphData.x_vals && !graphData.x_axis_entities) {
    normalized.x_axis_entities = graphData.x_vals;
  }

  if (
    graphData.x_axis_entity !== undefined &&
    graphData.y_axis_entity !== undefined &&
    !graphData.x_axis_entities &&
    !graphData.y_axis_entities
  ) {
    normalized.x_axis_entities = [String(graphData.y_axis_entity)];
    normalized.y_axis_entities = [Number(graphData.x_axis_entity)];
  }

  if (!graphData.y_axis_entities && !graphData.y_axis_entity_left && !graphData.y_axis_entity_right) {
    if (graphData.y_vals) normalized.y_axis_entities = graphData.y_vals;
    else if (graphData.values) normalized.y_axis_entities = graphData.values;
  }

  return normalized;
}

/**
 * Find the first available graph in exercise data
 * Handles ForceFrame (graph object), ForceDeck (data object), and Dynamo (data object)
 */
export function findFirstGraph(exerciseData) {
  if (!exerciseData || typeof exerciseData !== 'object') return null;
  
  // ForceFrame: Check for graph object with sub-objects
  if (exerciseData.graph && typeof exerciseData.graph === 'object') {
    const graphPriority = ['impulse', 'maxForce', 'avgForce', 'repetitions'];
    
    for (const key of graphPriority) {
      const value = exerciseData.graph[key];
      if (value && typeof value === 'object' && value.graph_type) {
        console.log(`📊 Found ForceFrame graph: graph.${key}`);
        return value;
      }
    }
    
    // Fallback: find any graph with graph_type in graph object
    for (const [key, value] of Object.entries(exerciseData.graph)) {
      if (value && typeof value === 'object' && value.graph_type) {
        console.log(`📊 Found ForceFrame graph: graph.${key}`);
        return value;
      }
    }
  }
  
  // ForceDeck/Dynamo: Check for data object with metrics
  if (exerciseData.data && typeof exerciseData.data === 'object') {
    const metricPriority = [
      'concentricMeanPowerBm',
      'jumpHeightImpDis',
      'concentricMeanForce',
      'peakPowerBm',
      'flightTime',
      'concentricPeakVelocity',
      'concentricImpulse',
      'meanVelocityAnteriorPosterior',
      'copRangeAnteriorPosterior'
    ];
    
    for (const key of metricPriority) {
      const metric = exerciseData.data[key];
      if (metric && (metric.left || metric.right || metric.trial)) {
        // Convert ForceDeck data structure to graph-like structure
        const sessionDates = exerciseData.sessionDates || [];
        console.log(`📊 Found ForceDeck/Dynamo metric: data.${key}`);
        return {
          graph_type: 'line',
          x_axis_entities: sessionDates,
          y_axis_entities_left: metric.left?.values || [],
          y_axis_entities_right: metric.right?.values || [],
          y_axis_entities_asym: metric.asym?.values || [],
          unit: '',
          y_axis_label: key.replace(/([A-Z])/g, ' $1').trim(),
        };
      }
    }
  }
  
  // Dynamo: Check for gripSqueeze structure
  if (exerciseData.gripSqueeze && typeof exerciseData.gripSqueeze === 'object') {
    const gripData = exerciseData.gripSqueeze;
    
    // Priority: graphMaxForceRightAndLeft first
    if (gripData.graphMaxForceRightAndLeft && gripData.graphMaxForceRightAndLeft.graph_type) {
      console.log(`📊 Found Dynamo graph: gripSqueeze.graphMaxForceRightAndLeft`);
      return gripData.graphMaxForceRightAndLeft;
    }
    
    // Fallback: any graph in gripSqueeze
    for (const [key, value] of Object.entries(gripData)) {
      if (value && typeof value === 'object' && value.graph_type) {
        console.log(`📊 Found Dynamo graph: gripSqueeze.${key}`);
        return value;
      }
    }
  }
  
  // Legacy fallback: direct properties with graph_type (old structure)
  const graphPriority = [
    'graphMaxForce', 
    'graphAvgForce',
    'graphMaxForceAsymmetry',
    'graphAvgForceAsymmetry',
    'abGraphJson',
    'adGraphJson',
    'irGraphJson',
    'erGraphJson'
  ];
  
  for (const key of graphPriority) {
    const value = exerciseData[key];
    if (value && typeof value === 'object' && value.graph_type) {
      console.log(`📊 Found legacy graph: ${key}`);
      return value;
    }
  }
  
  // Final fallback: scan all keys for any graph
  for (const [key, value] of Object.entries(exerciseData)) {
    if (value && typeof value === 'object' && value.graph_type) {
      console.log(`📊 Found graph: ${key}`);
      return value;
    }
  }
  
  return null;
}

/**
 * Extract chart data from graph object and map to BodyMetricCard format
 */
export function extractChartData(graphData) {
  if (!graphData) return null;
  
  const normalized = normalizeGraphData(graphData);
  const chartType = normalized.graph_type === 'line' ? 'line' : 'bar';
  
  // Check for left/right data structure
  if (normalized.y_axis_entity_left || normalized.y_axis_entity_right) {
    return {
      type: chartType,
      leftData: normalized.y_axis_entity_left || [],
      rightData: normalized.y_axis_entity_right || [],
      labels: normalized.x_axis_entities || [],
      unit: normalized.unit || normalized.y_axis_label || '',
    };
  }
  
  // Check for single dataset
  if (normalized.y_axis_entities) {
    return {
      type: chartType,
      data: normalized.y_axis_entities,
      labels: normalized.x_axis_entities || [],
      unit: normalized.unit || normalized.y_axis_label || '',
    };
  }
  
  return null;
}

/**
 * Format date labels for x-axis
 */
export function formatDateLabel(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return dateStr;
  
  let clean = dateStr;
  if (clean.includes('T')) clean = clean.split('T')[0];
  else if (clean.includes(' ')) clean = clean.split(' ')[0];
  
  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  
  return dateStr;
}
