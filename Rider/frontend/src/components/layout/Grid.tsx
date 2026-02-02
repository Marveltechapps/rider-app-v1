/**
 * Responsive Grid component
 * Creates flexible grid layouts that adapt to screen size
 */

import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { spacing } from '../../theme';

interface GridProps {
  children: React.ReactNode;
  columns?: number | { phone?: number; tablet?: number; desktop?: number };
  gap?: keyof typeof spacing;
  style?: ViewStyle;
}

export const Grid: React.FC<GridProps> = ({
  children,
  columns = 2,
  gap: gapKey = 'md',
  style,
}) => {
  const { gridColumns, getValue } = useResponsive();
  const gap = spacing[gapKey];

  // Determine number of columns
  const numColumns =
    typeof columns === 'number'
      ? columns
      : getValue({
          phone: columns.phone || 2,
          tablet: columns.tablet || 3,
          desktop: columns.desktop || 4,
        }) || gridColumns;

  return (
    <View
      style={[
        styles.grid,
        {
          gap,
          flexDirection: 'row',
          flexWrap: 'wrap',
        },
        style,
      ]}
    >
      {React.Children.map(children, (child, index) => (
        <View
          key={index}
          style={[
            styles.gridItem,
            {
              width: `${100 / numColumns}%`,
              paddingRight: index % numColumns !== numColumns - 1 ? gap / 2 : 0,
              paddingLeft: index % numColumns !== 0 ? gap / 2 : 0,
            },
          ]}
        >
          {child}
        </View>
      ))}
    </View>
  );
};

interface GridItemProps {
  children: React.ReactNode;
  span?: number; // Number of columns to span
  style?: ViewStyle;
}

export const GridItem: React.FC<GridItemProps> = ({
  children,
  span = 1,
  style,
}) => {
  return <View style={[style]}>{children}</View>;
};

const styles = StyleSheet.create({
  grid: {
    width: '100%',
  },
  gridItem: {
    // Width is set dynamically
  },
});

