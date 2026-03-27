import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  BackHandler,
  Alert,
  Platform,
  StatusBar,
  Dimensions,
  Text,
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { WebView as WebViewType } from 'react-native-webview';

const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebViewType | null>(null);
  const canGoBack = useRef<boolean>(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  const hasHardwareButtons = () => {
    if (Platform.OS !== 'android') return false;

    const screenHeight = Dimensions.get('screen').height;
    const windowHeight = Dimensions.get('window').height;
    const statusbarHeight = StatusBar.currentHeight || 0;

    // If the difference is 0 (or just the status bar), there is no soft nav bar
    return screenHeight - (windowHeight + statusbarHeight) <= 0;
  };

  useEffect(() => {
    const onBackPress = () => {
      if (canGoBack.current && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }

      if (alertVisible) {
        return true;
      }

      setAlertVisible(true);
      Alert.alert(
        'Exit App',
        'Do you want to close the app?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => setAlertVisible(false)
          },
          {
            text: 'Yes',
            onPress: () => BackHandler.exitApp()
          },
        ],
        { cancelable: false }
      );

      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    return () => backHandler.remove();
  }, [alertVisible]);

  const handleWebViewError = () => {
    setIsOffline(true);
  };

  const handleWebViewLoad = () => {
    setIsOffline(false);
  };

  // Check connectivity on mount and periodically
  useEffect(() => {
    const checkConnectivity = async () => {
      try {
        const response = await fetch('https://www.google.com', { method: 'HEAD' });
        setIsOffline(false);
      } catch (error) {
        setIsOffline(true);
      }
    };

    checkConnectivity();
    const interval = setInterval(checkConnectivity, 5000);

    return () => clearInterval(interval);
  }, []);

  if (isOffline) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }, styles.offlineContainer]}>
        <Image
          source={require('../Utility/assets/img/no-internet.png')}
          style={styles.offlineIcon}
        />
        <Text style={styles.offlineText}>No Internet Connection</Text>
        <Text style={styles.offlineSubText}>Please check your connection and try again</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }, {marginBottom: hasHardwareButtons()?50:0}]}>
      <WebView
        ref={webViewRef}
        source={{ uri: 'https://bskart.com/' }}
        style={styles.webview}
        pullToRefreshEnabled
        startInLoadingState
        onNavigationStateChange={navState => {
          canGoBack.current = navState.canGoBack;
        }}
        onError={handleWebViewError}
        onLoad={handleWebViewLoad}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  offlineContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  offlineIcon: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  offlineText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  offlineSubText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});

export default HomeScreen;
