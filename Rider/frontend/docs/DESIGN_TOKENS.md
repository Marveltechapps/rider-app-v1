# Design Tokens

This document provides a comprehensive reference for all design tokens used in the Rider App.

## Colors

### Primary Colors
The primary brand color palette uses green tones for success actions and brand identity.

- `primary[50]` - Lightest tint (#ECFDF5)
- `primary[100]` - Very light tint (#D1FAE5)
- `primary[200]` - Light tint (#A7F3D0)
- `primary[300]` - Lighter tint (#6EE7B7)
- `primary[400]` - Light tint (#34D399)
- `primary[500]` - Base color (#10B981)
- `primary[600]` - Default primary (#059669) - **Most commonly used**
- `primary[700]` - Darker shade (#047857)
- `primary[800]` - Dark shade (#065F46)
- `primary[900]` - Darkest shade (#064E3B)

**Usage Guidelines:**
- Use `primary[600]` for primary buttons, links, and brand elements
- Use `primary[500]` for hover states
- Use `primary[100]` for backgrounds and highlights
- Use `primary[800]` for text on light backgrounds

### Secondary Colors
Blue tones for secondary actions and information.

- `secondary[50]` through `secondary[900]` - Blue scale
- `secondary[500]` - Base (#0EA5E9)
- `secondary[600]` - Default (#0284C7)

**Usage Guidelines:**
- Use for secondary buttons and informational elements
- Use `secondary[100]` for subtle backgrounds

### Gray Scale
Neutral colors for text, borders, and backgrounds.

- `gray[50]` - Lightest (#F9FAFB) - Backgrounds
- `gray[100]` - Very light (#F3F4F6) - Backgrounds
- `gray[200]` - Light (#E5E7EB) - Borders
- `gray[300]` - Lighter (#D1D5DB) - Disabled states
- `gray[400]` - Light (#9CA3AF) - Placeholder text
- `gray[500]` - Base (#6B7280) - Secondary text
- `gray[600]` - Darker (#4B5563) - Secondary text (dark mode)
- `gray[700]` - Dark (#374151) - Labels
- `gray[800]` - Darker (#1F2937) - Primary text (dark mode)
- `gray[900]` - Darkest (#111827) - Primary text

**Usage Guidelines:**
- `gray[50]` and `gray[100]` for light backgrounds
- `gray[200]` for borders and dividers
- `gray[500]` for secondary text
- `gray[900]` for primary text in light mode
- `gray[50]` for primary text in dark mode

### Semantic Colors

#### Success
- `success[50]` through `success[900]` - Green scale
- Use for success messages, completed states, positive indicators

#### Warning
- `warning[50]` through `warning[900]` - Yellow/Amber scale
- Use for warnings, pending states, caution indicators

#### Error
- `error[50]` through `error[900]` - Red scale
- Use for errors, destructive actions, danger indicators

#### Info
- `info[50]` through `info[900]` - Blue scale
- Use for informational messages, neutral actions

### Background Colors

- `background.primary` - Main content background (white in light, dark gray in dark)
- `background.secondary` - Secondary background (#F9FAFB in light, darker in dark)
- `background.tertiary` - Tertiary background (#F3F4F6 in light)

### Text Colors

- `text.primary` - Main text color (high contrast)
- `text.secondary` - Secondary text (medium contrast)
- `text.tertiary` - Tertiary text (low contrast, hints)
- `text.inverse` - Text on colored backgrounds (white)

### Border Colors

- `border.light` - Light borders (#E5E7EB in light)
- `border.medium` - Medium borders
- `border.dark` - Dark borders

### Surface Colors

- `surface.default` - Default surface
- `surface.muted` - Muted surface
- `surface.tinted` - Tinted surface
- `surface.elevated` - Elevated surface (cards, modals)

### Overlay Colors

- `overlay.black` - Black overlay for shadows
- `overlay.white` - White overlay

## Typography

### Font Families
Currently using system fonts:
- `regular` - System
- `medium` - System
- `semibold` - System
- `bold` - System

### Font Sizes

- `display1` - 48px, line-height: 56px - Hero text
- `h1` - 32px, line-height: 40px - Page titles
- `h2` - 24px, line-height: 32px - Section titles
- `h3` - 20px, line-height: 28px - Subsection titles
- `h4` - 18px, line-height: 24px - Card titles
- `body1` - 16px, line-height: 24px - Body text (default)
- `body2` - 14px, line-height: 20px - Secondary body text
- `caption` - 12px, line-height: 16px - Captions, hints
- `button` - 16px, line-height: 24px - Button text
- `label` - 14px, line-height: 20px - Form labels
- `overline` - 10px, line-height: 16px - Overline text

### Font Weights

- `regular` - 400
- `medium` - 500
- `semibold` - 600
- `bold` - 700
- `black` - 900

## Spacing

Based on 8pt grid system:

- `xs` - 4px
- `sm` - 8px
- `md` - 16px
- `lg` - 24px
- `xl` - 32px
- `xxl` - 48px
- `xxxl` - 64px

**Usage Guidelines:**
- Use `xs` for tight spacing (icon padding)
- Use `sm` for small gaps (between related elements)
- Use `md` for standard spacing (card padding, section gaps)
- Use `lg` for large spacing (between major sections)
- Use `xl` and above for hero spacing

## Border Radius

- `none` - 0
- `xs` - 2px
- `sm` - 4px
- `md` - 8px
- `lg` - 12px
- `xl` - 16px
- `xxl` - 24px
- `full` - 9999px (pill shape)

**Usage Guidelines:**
- `sm` for small elements (badges, tags)
- `md` for inputs, buttons
- `lg` for cards
- `xl` for modals, large cards
- `full` for pills, avatars

## Shadows

Elevation system with 4 levels:

- `sm` - Subtle shadow (elevation: 2)
- `md` - Medium shadow (elevation: 3)
- `lg` - Large shadow (elevation: 4)
- `xl` - Extra large shadow (elevation: 5)

**Usage Guidelines:**
- `sm` for cards, inputs
- `md` for elevated cards
- `lg` for modals, dropdowns
- `xl` for top-level modals

## Icon Sizes

Based on 8pt grid:

- `xs` - 12px - Small decorative icons
- `sm` - 16px - Inline icons, list items
- `md` - 20px - Default size, buttons
- `lg` - 24px - Section headers, prominent actions
- `xl` - 32px - Large feature icons
- `xxl` - 48px - Hero icons, empty states

**Usage Guidelines:**
- Use `md` (20px) as default
- Use `sm` for inline text icons
- Use `lg` for tab bar icons
- Use `xl` for feature highlights
- Use `xxl` for empty states and hero sections

## Animation Tokens

See `src/theme/animations.ts` for animation timing and easing functions.

## Dark Mode

All colors automatically adapt in dark mode. The theme system provides:
- Light theme (default)
- Dark theme (inverted grays, adjusted backgrounds)
- Auto mode (follows system preference)

## Usage Example

```typescript
import { useTheme } from '../theme/ThemeContext';
import { spacing, typography, borderRadius, iconSizes } from '../theme';

const MyComponent = () => {
  const { colors } = useTheme();
  
  return (
    <View style={{
      padding: spacing.md,
      backgroundColor: colors.background.primary,
      borderRadius: borderRadius.lg,
    }}>
      <Text style={{
        ...typography.h4,
        color: colors.text.primary,
        marginBottom: spacing.sm,
      }}>
        Title
      </Text>
      <Icon name="dashboard" size={iconSizes.lg} color={colors.primary[600]} />
    </View>
  );
};
```

## Best Practices

1. **Always use theme colors** - Never hardcode hex colors
2. **Use spacing scale** - Stick to the 8pt grid
3. **Respect dark mode** - Test all screens in both themes
4. **Use semantic colors** - Use success/error/warning for appropriate contexts
5. **Consistent icon sizes** - Use the icon size scale
6. **Accessibility** - Ensure sufficient color contrast (WCAG AA)

