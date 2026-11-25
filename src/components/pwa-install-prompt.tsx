'use client'

import { useServiceWorker } from '@/lib/use-service-worker'
import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  prompt: () => Promise<void>
}

const DISMISS_STORAGE_KEY = 'atsmaker_pwa_dismissed_at'
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

export function PWAInstallPrompt() {
  const { isReady, hasUpdate, update } = useServiceWorker()
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissedUpdate, setDismissedUpdate] = useState(false)

  useEffect(() => {
    const isRecentlyDismissed = () => {
      try {
        const raw = localStorage.getItem(DISMISS_STORAGE_KEY)
        if (!raw) return false
        const elapsed = Date.now() - Number(raw)
        return Number.isFinite(elapsed) && elapsed < DISMISS_DURATION_MS
      } catch {
        return false
      }
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      if (isRecentlyDismissed()) return
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstallPrompt(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    await deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
    setShowInstallPrompt(false)
  }

  const handleDismissInstall = () => {
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()))
    } catch {
      // Ignore storage errors
    }
    setShowInstallPrompt(false)
  }

  const handleUpdateClick = () => {
    update()
    setDismissedUpdate(true)
  }

  if (!isReady) return null

  const showUpdateBanner = hasUpdate && !dismissedUpdate

  return (
    <>
      {showInstallPrompt && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50 animate-slide-up">
          <div className="popover-surface rounded-xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#14171F]">Install ATS Maker</p>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Use offline anytime as a desktop or mobile app.
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="btn btn-primary btn-sm"
                >
                  Install
                </button>
                <button
                  type="button"
                  onClick={handleDismissInstall}
                  className="btn btn-ghost btn-sm"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showUpdateBanner && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50 animate-slide-up">
          <div className="bg-[#ECFDF3] rounded-xl p-4 border border-[#B7E4C7] shadow-[0_12px_28px_rgba(15,23,42,0.12)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#157347]">Update available</p>
                <p className="text-xs text-[#157347] mt-0.5">Refresh to load the latest version.</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleUpdateClick}
                  className="btn btn-success btn-sm"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedUpdate(true)}
                  className="btn btn-ghost btn-sm"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
