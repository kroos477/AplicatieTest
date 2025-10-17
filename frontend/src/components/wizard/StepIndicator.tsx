import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  currentStep: number;
  totalSteps: number;
}

export default function StepIndicator({ currentStep, totalSteps }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.stepsWrapper}>
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          
          return (
            <React.Fragment key={index}>
              <View style={styles.stepContainer}>
                {isCompleted || isCurrent ? (
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    style={styles.stepCircle}
                  >
                    <Text style={styles.stepTextActive}>
                      {isCompleted ? '✓' : index + 1}
                    </Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.stepCircle, styles.stepCircleInactive]}>
                    <Text style={styles.stepTextInactive}>{index + 1}</Text>
                  </View>
                )}
              </View>
              
              {index < totalSteps - 1 && (
                <View style={styles.lineContainer}>
                  <View
                    style={[
                      styles.line,
                      isCompleted && styles.lineActive,
                    ]}
                  />
                </View>
              )}
            </React.Fragment>
          );
        })}
      </View>
      
      <View style={styles.info}>
        <Text style={styles.infoText}>
          Pasul {currentStep + 1} din {totalSteps}
        </Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${((currentStep + 1) / totalSteps) * 100}%` }
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  stepsWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  stepContainer: {
    alignItems: 'center',
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleInactive: {
    backgroundColor: '#E5E7EB',
  },
  stepTextActive: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  stepTextInactive: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  lineContainer: {
    flex: 1,
    height: 2,
    marginHorizontal: 8,
    maxWidth: 40,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: '#E5E7EB',
  },
  lineActive: {
    backgroundColor: '#10B981',
  },
  info: {
    alignItems: 'center',
  },
  infoText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  progressBar: {
    width: '60%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 2,
  },
});