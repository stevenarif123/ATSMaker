'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const emptySubscribe = () => () => {}

export function useServiceWorker() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [hasUpdate, setHasUpdate] = useState(false)
  const refreshingRef = useRef(false)
  const userRequestedUpdateRef = useRef(false)

  const isSupported = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== 'undefined' && 'serviceWorker' in navigator,
    () => false
  )

  useEffect(() => {
    const isDev = process.env.NODE_ENV === 'development'

    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      const timer = setTimeout(() => setIsReady(true), 0)
      return () => clearTimeout(timer)
    }

    if (isDev) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          registrations.forEach((reg) => reg.unregister())
        })
        .finally(() => {
          setIsReady(true)
        })
      return
    }

    let activeReg: ServiceWorkerRegistration | null = null

    const handleControllerChange = () => {
      if (userRequestedUpdateRef.current && !refreshingRef.current) {
        refreshingRef.current = true
        window.location.reload()
      }
    }

    const handleUpdateFound = () => {
      const installing = activeReg?.installing
      if (!installing) return

      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          setHasUpdate(true)
        }
      })
    }

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)

    navigator.serviceWorker
      .register('/apps/atsmaker/sw.js')
      .then((reg) => {
        activeReg = reg
        setRegistration(reg)
        if (reg.waiting) {
          setHasUpdate(true)
        }
        reg.addEventListener('updatefound', handleUpdateFound)
        setIsReady(true)
      })
      .catch(() => {
        setIsReady(true)
      })

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      activeReg?.removeEventListener('updatefound', handleUpdateFound)
    }
  }, [])

  const update = () => {
    if (registration?.waiting) {
      userRequestedUpdateRef.current = true
      registration.waiting.postMessage({ type: 'SKIP_WAITING' })
      setHasUpdate(false)
    }
  }

  return {
    isSupported,
    isReady,
    hasUpdate,
    registration,
    update,
  }
}
