import { useRouter } from 'expo-router'; // Import useRouter
import { StyleSheet, Pressable } from 'react-native';
import { ThemedText } from '../components/themed-text';
import { ThemedView } from '../components/themed-view';

export default function ModalScreen() {
  const router = useRouter(); // Initialize the router

  const handleClose = () => {
    // This dismisses the modal and ensures you are at the root
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">This is a modal</ThemedText>
      
      {/* Replace Link with Pressable */}
      <Pressable onPress={handleClose} style={styles.link}>
        <ThemedText type="link">Go to home screen</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});