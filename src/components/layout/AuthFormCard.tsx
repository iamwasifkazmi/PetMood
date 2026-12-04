import React, { ReactNode, Ref, useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Theme } from '../../common/theme';
import { useTheme } from '../../hooks/useTheme';
import useKeyboard from '../../hooks/useKeyboard';
import LogoView from '../views/LogoView';
import ScreenSafeArea from './ScreenSafeArea';

type Props = {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  scrollRef?: Ref<KeyboardAwareScrollView>;
};

const LOGO_HEIGHT = 120;

/**
 * Auth screens keep the logo above a card. Logo collapses smoothly when the
 * keyboard opens (no sudden unmount jump). Title stays pinned above the scroll.
 */
const AuthFormCard = ({ title, subtitle, children, scrollRef }: Props) => {
  const { colors, fonts, spacing } = useTheme();
  const styles = useStyles(colors, fonts, spacing);
  const { isOpen: keyboardOpen } = useKeyboard();
  const logoAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(logoAnim, {
      toValue: keyboardOpen ? 0 : 1,
      duration: keyboardOpen ? 180 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [keyboardOpen, logoAnim]);

  const logoHeight = logoAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, LOGO_HEIGHT],
  });
  const logoOpacity = logoAnim;
  const logoMarginBottom = logoAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 8],
  });
  const cardMarginTop = logoAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 24],
  });

  return (
    <ScreenSafeArea style={{ backgroundColor: colors.primary }}>
      <View style={styles.screen}>
        <Animated.View
          style={{
            height: logoHeight,
            opacity: logoOpacity,
            marginBottom: logoMarginBottom,
            overflow: 'hidden',
          }}
          pointerEvents={keyboardOpen ? 'none' : 'auto'}
        >
          <LogoView />
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            {
              marginTop: cardMarginTop,
              borderTopLeftRadius: keyboardOpen ? 24 : 40,
              borderTopRightRadius: keyboardOpen ? 24 : 40,
            },
          ]}
        >
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <View style={styles.subtitle}>{subtitle}</View> : null}
          <KeyboardAwareScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            enableOnAndroid
            enableAutomaticScroll
            extraScrollHeight={48}
            extraHeight={36}
            keyboardOpeningTime={0}
            enableResetScrollToCoords={false}
            nestedScrollEnabled
          >
            {children}
          </KeyboardAwareScrollView>
        </Animated.View>
      </View>
    </ScreenSafeArea>
  );
};

export default AuthFormCard;

const useStyles = (
  colors: Theme['colors'],
  fonts: Theme['fonts'],
  spacing: Theme['spacing'],
) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      paddingTop: 16,
    },
    card: {
      backgroundColor: colors.card,
      flex: 1,
      overflow: 'hidden',
      paddingTop: 20,
    },
    title: {
      fontSize: 24,
      textAlign: 'center',
      color: colors.text,
      ...fonts.semiBold,
      marginBottom: 8,
      paddingHorizontal: spacing.padding,
    },
    subtitle: {
      paddingHorizontal: spacing.padding,
      marginBottom: 8,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.padding,
      paddingBottom: 48,
      flexGrow: 1,
    },
  });
