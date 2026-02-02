# Component Style Guide

This guide provides usage patterns and examples for reusable UI components in the Rider App.

## Button Component

### Basic Usage

```typescript
import { Button } from '../components/Button';

<Button
  title="Submit"
  onPress={handleSubmit}
/>
```

### Variants

- `primary` (default) - Primary action button
- `secondary` - Secondary action
- `outline` - Outlined button
- `ghost` - Text-only button
- `danger` - Destructive action

### Sizes

- `sm` - Small (32px height)
- `md` (default) - Medium (44px height)
- `lg` - Large (52px height)

### Examples

```typescript
// Primary button
<Button
  title="Accept Order"
  onPress={handleAccept}
  variant="primary"
  size="lg"
/>

// Secondary button
<Button
  title="Cancel"
  onPress={handleCancel}
  variant="secondary"
/>

// Outline button
<Button
  title="View Details"
  onPress={handleView}
  variant="outline"
/>

// With loading state
<Button
  title="Save"
  onPress={handleSave}
  loading={saving}
  disabled={!isValid}
/>

// With icon
<Button
  title="Call Customer"
  onPress={handleCall}
  icon="phone"
  iconPosition="left"
/>
```

### Accessibility

Buttons automatically include:
- `accessibilityRole="button"`
- `accessibilityLabel` from title
- Minimum touch target (44x44px)

## Card Component

### Basic Usage

```typescript
import { Card } from '../components/Card';

<Card>
  <Text>Card content</Text>
</Card>
```

### Variants

- `default` (default) - Standard card
- `muted` - Muted background
- `tinted` - Tinted with primary color
- `outlined` - Outlined border only

### Elevation Levels

- `0` - No shadow
- `1` (default) - Subtle shadow
- `2` - Medium shadow
- `3` - Large shadow

### Padding Options

- `xs` - 8px
- `sm` - 12px
- `md` (default) - 16px
- `lg` - 24px

### Examples

```typescript
// Default card
<Card>
  <Text>Content</Text>
</Card>

// Muted card with large padding
<Card variant="muted" padding="lg">
  <Text>Content</Text>
</Card>

// Outlined card with high elevation
<Card variant="outlined" elevation={3}>
  <Text>Content</Text>
</Card>
```

### Accessibility

Cards automatically adapt to theme and provide proper contrast.

## Icon Component

### Basic Usage

```typescript
import { Icon } from '../components/Icon';

<Icon name="dashboard" />
```

### Size Options

Can use either:
- String size: `"xs" | "sm" | "md" | "lg" | "xl" | "xxl"`
- Number: Custom pixel size

### Examples

```typescript
// Default size (md = 20px)
<Icon name="dashboard" />

// Using size scale
<Icon name="orders" size="lg" />

// Custom size
<Icon name="earnings" size={28} />

// With color
<Icon name="profile" color={colors.primary[600]} />

// Animated icon (for active states)
<Icon name="dashboard" animated={isActive} />

// With accessibility
<Icon
  name="phone"
  accessibilityLabel="Call customer"
  accessibilityHint="Double tap to call"
/>
```

### Available Icons

See `src/theme/iconography.ts` for complete list of available icon symbols.

## Text Components

### Using Typography

```typescript
import { typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';

const { colors } = useTheme();

<Text style={[
  typography.h4,
  { color: colors.text.primary }
]}>
  Heading
</Text>
```

### Typography Styles

- `display1` - Hero text
- `h1`, `h2`, `h3`, `h4` - Headings
- `body1`, `body2` - Body text
- `caption` - Small text
- `button` - Button text
- `label` - Form labels
- `overline` - Overline text

## Layout Patterns

### Spacing Between Elements

```typescript
import { spacing } from '../theme';

<View style={{ gap: spacing.md }}>
  <Text>Item 1</Text>
  <Text>Item 2</Text>
</View>
```

### Card Layout

```typescript
<Card padding="md" elevation={1}>
  <Text style={typography.h4}>Title</Text>
  <Text style={typography.body1}>Content</Text>
</Card>
```

### Button Group

```typescript
<View style={{ flexDirection: 'row', gap: spacing.sm }}>
  <Button title="Cancel" variant="outline" style={{ flex: 1 }} />
  <Button title="Save" variant="primary" style={{ flex: 1 }} />
</View>
```

## Form Components

### Text Input

```typescript
import { useTheme } from '../theme/ThemeContext';

const { colors } = useTheme();

<TextInput
  style={{
    ...typography.body1,
    backgroundColor: colors.background.secondary,
    borderColor: colors.border.light,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    color: colors.text.primary,
  }}
  placeholder="Enter text"
  placeholderTextColor={colors.text.tertiary}
/>
```

## Accessibility Best Practices

1. **Always provide labels** - Use `accessibilityLabel` for icons and images
2. **Use semantic roles** - `button`, `link`, `heading`, etc.
3. **Minimum touch targets** - 44x44px for interactive elements
4. **Color contrast** - Ensure WCAG AA compliance
5. **Font scaling** - Support system font size preferences

## Theme Integration

All components automatically adapt to light/dark theme when using `useTheme()`:

```typescript
import { useTheme } from '../theme/ThemeContext';

const MyComponent = () => {
  const { colors, isDark } = useTheme();
  
  return (
    <View style={{
      backgroundColor: colors.background.primary,
      padding: spacing.md,
    }}>
      <Text style={{ color: colors.text.primary }}>
        This text adapts to theme
      </Text>
    </View>
  );
};
```

## Common Patterns

### Status Badge

```typescript
<View style={{
  backgroundColor: statusColor + '20',
  paddingHorizontal: spacing.sm,
  paddingVertical: spacing.xs,
  borderRadius: borderRadius.full,
}}>
  <Text style={{
    color: statusColor,
    ...typography.caption,
    fontWeight: '600',
  }}>
    {statusLabel}
  </Text>
</View>
```

### Loading State

```typescript
<View style={{
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: colors.background.tertiary,
}}>
  <ActivityIndicator size="large" color={colors.primary[600]} />
  <Text style={{
    marginTop: spacing.md,
    color: colors.text.secondary,
    ...typography.body2,
  }}>
    Loading...
  </Text>
</View>
```

### Empty State

```typescript
<View style={{
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  padding: spacing.xl,
}}>
  <Icon name="package" size="xxl" color={colors.text.tertiary} />
  <Text style={{
    marginTop: spacing.md,
    color: colors.text.secondary,
    ...typography.h4,
  }}>
    No orders
  </Text>
  <Text style={{
    marginTop: spacing.sm,
    color: colors.text.tertiary,
    ...typography.body2,
    textAlign: 'center',
  }}>
    New orders will appear here
  </Text>
</View>
```

## Do's and Don'ts

### ✅ Do

- Use theme colors via `useTheme()`
- Use spacing scale for consistent spacing
- Use typography scale for text sizes
- Provide accessibility labels
- Test in both light and dark mode
- Use semantic color names (success, error, warning)

### ❌ Don't

- Hardcode hex colors (#FFFFFF, #000000, etc.)
- Use arbitrary spacing values
- Use arbitrary font sizes
- Skip accessibility labels
- Assume light mode only
- Use primary color for error states

