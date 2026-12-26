import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '@/theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
  padded?: boolean;
  safeArea?: boolean;
  backgroundColor?: string;
};

export const ScreenContainer: React.FC<Props> = ({
  children,
  style,
  padded = true,
  safeArea = true,
  backgroundColor = Colors.background,
}) => {
  const Container = safeArea ? SafeAreaView : View;
  return (
    <Container style={[styles.container, { backgroundColor }, style]}>
      <View style={[styles.inner, padded && styles.padded]}>{children}</View>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1 },
  padded: { paddingHorizontal: Spacing.base },
});
