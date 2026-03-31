import { useAuth, useSignIn } from '@clerk/expo'
import { Link, useRouter } from 'expo-router'
import React from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

export default function Page() {
  const { signIn, errors, fetchStatus } = useSignIn()
  const { isLoaded } = useAuth()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState('')

  const handleSubmit = async () => {
    if (!isLoaded || isSubmitting) {
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const { error } = await signIn.password({
        emailAddress,
        password,
      })

      if (error) {
        return
      }

      if (signIn.status === 'complete') {
        await signIn.finalize()
        router.replace('/(home)')
      } else {
        setErrorMessage('Sign-in needs additional verification. Please complete the next step.')
      }
    } catch (err: unknown) {
      const fallback = 'Unable to sign in. Please check your credentials and try again.'
      if (err && typeof err === 'object' && 'errors' in err && Array.isArray(err.errors)) {
        const firstError = err.errors[0]
        if (
          firstError &&
          typeof firstError === 'object' &&
          'longMessage' in firstError &&
          typeof firstError.longMessage === 'string'
        ) {
          setErrorMessage(firstError.longMessage)
        } else {
          setErrorMessage(fallback)
        }
      } else {
        setErrorMessage(fallback)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Sign in
      </Text>

      <Text style={styles.label}>Email address</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        value={emailAddress}
        placeholder="Enter email"
        placeholderTextColor="#666666"
        onChangeText={(emailAddress) => setEmailAddress(emailAddress)}
        keyboardType="email-address"
      />
      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        value={password}
        placeholder="Enter password"
        placeholderTextColor="#666666"
        secureTextEntry={true}
        onChangeText={(password) => setPassword(password)}
      />
      {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
      <Pressable
        style={({ pressed }) => [
          styles.button,
          (!isLoaded || !emailAddress || !password || isSubmitting || fetchStatus === 'fetching') &&
            styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
        onPress={handleSubmit}
        disabled={!isLoaded || !emailAddress || !password || isSubmitting || fetchStatus === 'fetching'}
      >
        <Text style={styles.buttonText}>{isSubmitting ? 'Signing in...' : 'Continue'}</Text>
      </Pressable>

      {!!errors?.fields?.identifier && (
        <Text style={styles.error}>{errors.fields.identifier.message}</Text>
      )}
      {!!errors?.fields?.password && <Text style={styles.error}>{errors.fields.password.message}</Text>}

      <View style={styles.linkContainer}>
        <Text>Don't have an account? </Text>
        <Link href="/(auth)/sign-up">
          <Text style={styles.linkText}>Sign up</Text>
        </Link>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  title: {
    marginBottom: 8,
    fontSize: 28,
    fontWeight: '700',
  },
  label: {
    fontWeight: '600',
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#0a7ea4',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  linkContainer: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 12,
    alignItems: 'center',
  },
  error: {
    color: '#d32f2f',
    fontSize: 13,
  },
  linkText: {
    color: '#0a7ea4',
    textDecorationLine: 'underline',
  },
})