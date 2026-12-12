import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { theme } from '../constants/theme';

export default function ShelfCard({
  title,
  count,
  color,
  icon,
  onPress,
}) {
  // 01 02 03
  const formattedCount = String(count).padStart(2, '0');

  return (
    <Pressable
      style={({ pressed }) => [
        styles.rowTile,
        { backgroundColor: color },
        pressed && styles.rowTilePressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.topHighlight} />

      <View style={styles.leftColumn}>
        <Feather name={icon} size={17} color="#1E1A1D" />
        <Text style={styles.title} numberOfLines={1}>
          {title.toUpperCase()}
        </Text>
      </View>

      <View style={styles.rightCountBox}>
        <Text style={styles.bigCount}>{formattedCount}</Text>
        <Feather name="chevron-right" size={16} color="rgba(30, 26, 29, 0.7)" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  rowTile: {
    width: '100%',
    height: 70,


    flexDirection: 'row',
    alignItems: 'center',

    justifyContent: 'space-between',
    overflow: 'hidden',

    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 2.5,


    borderRightWidth: 2.5,
    // light light dark dark
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.78)',
    borderBottomColor: 'rgba(25, 15, 22, 0.28)',
    borderRightColor: 'rgba(25, 15, 22, 0.24)',
  },

  rowTilePressed: {
    opacity: 0.88,
  },

  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,


    height: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },

  leftColumn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',

    gap: 10,
    paddingHorizontal: 14,
  },

  title: {
    fontFamily: theme.fonts.bold,

    fontSize: 14,
    letterSpacing: 0.6,

    color: '#1E1A1D',
    textShadowColor: 'rgba(255, 255, 255, 0.65)',


    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 0,
  },

  rightCountBox: {
    width: 76,
    height: '100%',
    
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(30, 26, 29, 0.25)',


    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },

  bigCount: {
    fontFamily: theme.fonts.bold,
    fontSize:30,


    color: 'rgba(30, 26, 29, 0.85)',

  },
});
