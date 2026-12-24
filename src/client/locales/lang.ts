import { cn } from './cn'
import { en } from './en'

type Language = 'en' | 'zh'

export function getBrowserLanguage (): Language {
  return typeof window !== 'undefined' && window.navigator.language.startsWith('zh') ? 'zh' : 'en'
}

export function getLang (): Language {
  const saved = localStorage.getItem('lang')
  if (saved === 'zh' || saved === 'cn') return 'zh'
  return saved === 'en' ? 'en' : getBrowserLanguage()
}

export function t (key: string): string {
  const obj = getLang() === 'en' ? en : cn
  return obj[key] ?? key
}

// Carry the language from the localized landing page through sign-in.
export function initLanguage (): void {
  const url = new URL(window.location.href)
  const lang = url.searchParams.get('lang')
  if (lang === 'en' || lang === 'zh') {
    localStorage.setItem('lang', lang)
    url.searchParams.delete('lang')
    history.replaceState(history.state, '', url)
  }
  if (getLang() === 'zh') {
    document.documentElement.lang = 'zh-CN'
    document.querySelector('.brand')?.setAttribute('href', '/zh-cn')
    const theme = document.querySelector('.theme-toggle')
    theme?.setAttribute('aria-label', '深色主题')
    theme?.setAttribute('title', '深色主题')
  } else {
    document.documentElement.lang = 'en'
  }
}
