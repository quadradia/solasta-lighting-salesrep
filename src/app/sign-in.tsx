import { Redirect } from 'expo-router'
import { Image, StyleSheet, Text, View } from 'react-native'
import { useAuth } from '../auth/authContext'
import { Button, Loading } from '../ui/components'
import { colors, space } from '../ui/theme'

export default function SignInScreen() {
  const auth = useAuth()
  if (auth.status === 'signedIn') return <Redirect href="/" />

  return (
    <View style={local.page}>
      <Image source={require('../../assets/icon.png')} style={local.logo} accessibilityIgnoresInvertColors />
      <Text style={local.title}>Solasta Sales</Text>
      <Text style={local.subtitle}>Your leads, deals and commission.</Text>
      {auth.status === 'loading' ? <Loading /> : <Button title="Sign in" onPress={() => void auth.signIn()} />}
      {auth.error ? <Text style={local.error}>{auth.error}</Text> : null}
    </View>
  )
}

const local = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.navy, alignItems: 'stretch', justifyContent: 'center', padding: space.xl, gap: space.lg },
  logo: { width: 96, height: 96, borderRadius: 20, alignSelf: 'center' },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#C9D1DA', fontSize: 16, textAlign: 'center' },
  error: { color: '#FFB4AB', textAlign: 'center' },
})
