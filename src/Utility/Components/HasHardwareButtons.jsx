import { Dimensions, StatusBar, Platform } from 'react-native';
 
const HasHardwareButtons = () => {
  if (Platform.OS !== 'android') return false;
 
  const screenHeight = Dimensions.get('screen').height;
  const windowHeight = Dimensions.get('window').height;
  const statusbarHeight = StatusBar.currentHeight || 0;
 
  // If the difference is 0 (or just the status bar), there is no soft nav bar
  return screenHeight - (windowHeight + statusbarHeight) <= 0;
};

export default HasHardwareButtons