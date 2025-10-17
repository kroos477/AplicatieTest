import React from 'react';
import { ScrollView, ScrollViewProps } from 'react-native';

interface ParallaxScrollViewProps extends ScrollViewProps {}

export function ParallaxScrollView(props: ParallaxScrollViewProps) {
  return (
    <ScrollView 
      showsVerticalScrollIndicator={false}
      bounces={true}
      overScrollMode="never"
      {...props}
    />
  );
}