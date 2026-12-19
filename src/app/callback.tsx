import { useEffect, useRef } from 'react'
import { Redirect } from 'expo-router'
import { useAuth } from '../auth/authContext'
import { Loading } from '../ui/components'

/** Where the Identity Server sends the browser back after sign-in (web). */
export default function CallbackScreen() {
  const auth = useAuth()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    void auth.completeSignIn()
  }, [auth])

  if (auth.status === 'signedIn') return <Redirect href="/" />
  if (auth.status === 'signedOut') return <Redirect href="/sign-in" />
  return <Loading />
}
