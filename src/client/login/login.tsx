// login page, only support login with github account

import React, { useEffect, useState, JSX } from 'react'
import SignIn from '../common/sign-in'
import fetch from '../common/fetch'
import Me from '../me/me'

export default function Login (): JSX.Element {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  async function getUser (): Promise<void> {
    setLoading(true)
    await fetch('/api/me', undefined, 'GET')
      .then(res => {
        setUser(res.user)
      })
      .catch(e => {
        console.log(e)
      })
    setLoading(false)
  }

  function handleLogin (): void {
    setLoading(true)
    window.fetch('/api/auth?fn=login-url')
      .then(async res => await res.json())
      .then(data => {
        window.location.href = data.loginUrl
      })
      .catch(e => {
        console.error(e)
        setLoading(false)
      })
  }

  function handleLogout (): void {
    fetch('/api/auth?fn=logout')
      .catch(e => {
        console.log(e)
      })
      .finally(() => {
        localStorage.removeItem('token')
        setUser(null)
      })
  }

  useEffect(() => {
    void getUser()
    document.getElementById('content-loading')?.remove()
  }, [])
  if (user !== null) {
    const meProps = {
      user,
      handleLogout
    }
    return (
      <Me {...meProps} />
    )
  }
  return (
    <SignIn loading={loading} onLogin={handleLogin} />
  )
}
