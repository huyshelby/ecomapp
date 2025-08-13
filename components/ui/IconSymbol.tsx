// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolViewProps, SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, Platform, StyleProp, TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  // Navigation icons
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'arrow.left': 'arrow-back',
  'arrow.right': 'arrow-forward',
  'arrow.up': 'arrow-upward',
  'arrow.down': 'arrow-downward',
  
  // Common UI icons
  'magnifyingglass': 'search',
  'cart.fill': 'shopping-cart',
  'heart.fill': 'favorite',
  'heart': 'favorite-border',
  'star.fill': 'star',
  'star': 'star-border',
  'person.fill': 'person',
  'person.crop.circle.fill': 'account-circle',
  'checkmark': 'check',
  'xmark': 'close',
  'plus': 'add',
  'minus': 'remove',
  'trash.fill': 'delete',
  'pencil': 'edit',
  'gear': 'settings',
  'bell.fill': 'notifications',
  'bell': 'notifications-none',
  
  // Media icons
  'play.fill': 'play-arrow',
  'pause.fill': 'pause',
  'photo.fill': 'photo',
  'video.fill': 'videocam',
  'mic.fill': 'mic',
  'speaker.fill': 'volume-up',
  'speaker.slash.fill': 'volume-off',
  
  // Communication icons
  'envelope.fill': 'email',
  'phone.fill': 'phone',
  'message.fill': 'message',
  'bubble.left.fill': 'chat',
  
  // Device icons
  'iphone': 'smartphone',
  'desktopcomputer': 'desktop-mac',
  'wifi': 'wifi',
  'battery.100': 'battery-full',
  
  // Content icons
  'doc.fill': 'description',
  'folder.fill': 'folder',
  'calendar': 'calendar-today',
  'clock.fill': 'access-time',
  'mappin': 'location-on',
  'tag.fill': 'local-offer',
  
  // Social icons
  'hand.thumbsup.fill': 'thumb-up',
  'hand.thumbsdown.fill': 'thumb-down',
  'shareplay': 'share',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = 'regular',
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  // Use platform-specific rendering
  if (Platform.OS === 'ios') {
    // On iOS, we would use SF Symbols directly
    // This is handled by the .ios.tsx file
    return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
  }
  
  // For Android and web, use Material Icons
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
