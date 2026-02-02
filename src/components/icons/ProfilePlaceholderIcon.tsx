/**
 * Profile Placeholder Icon Component
 * User silhouette icon for profile photo placeholder
 * Downloaded from Figma node-id: 13456:506
 */

import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';
import { ViewStyle } from 'react-native';

interface ProfilePlaceholderIconProps {
  size?: number;
  color?: string;
  style?: ViewStyle;
}

export default function ProfilePlaceholderIcon({
  size = 112,
  color = 'rgba(255, 255, 255, 0.2)',
  style,
}: ProfilePlaceholderIconProps) {
  // Scale the viewBox to match the size prop (maintain aspect ratio)
  const aspectRatio = 280 / 374;
  const height = size / aspectRatio;
  
  return (
    <Svg
      width={size}
      height={height}
      viewBox="0 0 280 374"
      style={style}
    >
      <Path
        d="M172.667 228.664V219.331C172.667 214.38 170.7 209.632 167.199 206.131C163.699 202.631 158.951 200.664 154 200.664H126C121.049 200.664 116.301 202.631 112.801 206.131C109.3 209.632 107.333 214.38 107.333 219.331V228.664"
        stroke={color}
        strokeWidth="9.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle
        cx="140"
        cy="163.331"
        r="18.333"
        stroke={color}
        strokeWidth="9.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

