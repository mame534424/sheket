import { useAuth, useSignUp } from '@clerk/expo'
import { Link, useRouter } from 'expo-router'
import React from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

export default function Page() {
  const { signUp, errors, fetchStatus } = useSignUp()
  const { isSignedIn } = useAuth()
  const router = useRouter()

  const [emailAddress, setEmailAddress] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [code, setCode] = React.useState('')
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [pendingVerification, setPendingVerification] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState('')

  const handleSubmit = async () => {
    if (isSubmitting) {
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const { error } = await signUp.password({
        emailAddress,
        password,
      })

      if (error) {
        return
      }

      await signUp.verifications.sendEmailCode()

      setPendingVerification(true)
    } catch (err: unknown) {
      const fallback = 'Unable to sign up. Please review your details and try again.'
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

  const handleVerify = async () => {
    if (isSubmitting) {
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const { error } = await signUp.verifications.verifyEmailCode({
        code,
      })

      if (error) {
        return
      }

      if (signUp.status === 'complete') {
        await signUp.finalize()
        router.replace('/(home)')
      } else {
        setErrorMessage('Verification is not complete yet. Please try again.')
      }
    } catch (err: unknown) {
      const fallback = 'Unable to verify code. Please try again.'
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

  const handleResendCode = async () => {
    if (isSubmitting) {
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      await signUp.verifications.sendEmailCode()
    } catch {
      setErrorMessage('Unable to resend code right now. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSignedIn) {
    return null
  }

  if (pendingVerification) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          Verify your account
        </Text>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="Enter your verification code"
          placeholderTextColor="#666666"
          onChangeText={(code) => setCode(code)}
          keyboardType="numeric"
        />
        {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
        <Pressable
          style={({ pressed }) => [
            styles.button,
            (!code || isSubmitting) && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
          onPress={handleVerify}
          disabled={!code || isSubmitting}
        >
          <Text style={styles.buttonText}>{isSubmitting ? 'Verifying...' : 'Verify'}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          onPress={handleResendCode}
          disabled={isSubmitting}
        >
          <Text style={styles.secondaryButtonText}>I need a new code</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Sign up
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
          (!emailAddress || !password || isSubmitting || fetchStatus === 'fetching') &&
            styles.buttonDisabled,
          pressed && styles.buttonPressed,
        ]}
        onPress={handleSubmit}
        disabled={!emailAddress || !password || isSubmitting || fetchStatus === 'fetching'}
      >
        <Text style={styles.buttonText}>{isSubmitting ? 'Signing up...' : 'Sign up'}</Text>
      </Pressable>

      {!!errors?.fields?.emailAddress && (
        <Text style={styles.error}>{errors.fields.emailAddress.message}</Text>
      )}
      {!!errors?.fields?.password && <Text style={styles.error}>{errors.fields.password.message}</Text>}

      <View style={styles.linkContainer}>
        <Text>Already have an account? </Text>
        <Link href="/(auth)/sign-in">
          <Text style={styles.linkText}>Sign in</Text>
        </Link>
      </View>

      {/* Required for sign-up flows. Clerk's bot sign-up protection is enabled by default */}
      <View nativeID="clerk-captcha" />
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
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryButtonText: {
    color: '#0a7ea4',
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