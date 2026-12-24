import React, { useEffect, useSyncExternalStore } from 'react'
import { ConfigProvider, theme } from 'antd'

function subscribe (listener: () => void): () => void {
  document.addEventListener('themechange', listener)
  return () => document.removeEventListener('themechange', listener)
}

export default function ThemeProvider ({ children }: React.PropsWithChildren): React.JSX.Element {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme !== 'light')
  const config = React.useMemo(() => ({
    algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      fontFamily: 'var(--font-sans)',
      borderRadius: 8,
      controlHeight: 36,
      colorPrimary: dark ? '#bcfa52' : '#39750d',
      colorBgBase: dark ? '#090c0b' : '#ffffff',
      colorTextLightSolid: dark ? '#101506' : '#ffffff'
    }
  }), [dark])

  // Standalone Ant Design dialogs and messages render outside the app root.
  useEffect(() => { ConfigProvider.config({ theme: config }) }, [config])
  return <ConfigProvider theme={config}>{children}</ConfigProvider>
}
