import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../utils/theme';

function ShimmerBlock({ style }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.85] });

  return <Animated.View style={[styles.block, style, { opacity }]} />;
}

export function SearchLoadingSkeleton() {
  return (
    <View style={styles.wrap}>
      <ShimmerBlock style={styles.title} />
      <ShimmerBlock style={styles.phonetic} />
      <ShimmerBlock style={styles.card} />
      <ShimmerBlock style={styles.cardShort} />
    </View>
  );
}

export function HistoryLoadingSkeleton() {
  return (
    <View style={styles.listWrap}>
      {[0, 1, 2, 3].map((i) => (
        <ShimmerBlock key={i} style={styles.listItem} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: Spacing.containerMargin,
    paddingTop: 16,
    gap: 12,
  },
  block: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: BorderRadius.DEFAULT,
  },
  title: { height: 40, width: '65%' },
  phonetic: { height: 22, width: '45%' },
  card: { height: 140, width: '100%', borderRadius: BorderRadius.lg },
  cardShort: { height: 80, width: '100%', borderRadius: BorderRadius.lg },
  listWrap: {
    paddingHorizontal: Spacing.containerMargin,
    gap: 10,
  },
  listItem: {
    height: 52,
    borderRadius: BorderRadius.lg,
  },
});
