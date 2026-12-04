export const useLocale = () => useState<string>('locale', () => useDefaultLocale().value)

export const useDefaultLocale = (fallback = 'en-US') => {
  const locale = ref(fallback)
  if (import.meta.server) {
    // SSR: リクエストの Accept-Language の先頭2文字
    const reqLocale = useRequestHeaders(['accept-language'])['accept-language']?.split(',')[0]
    if (reqLocale) {
      locale.value = reqLocale.slice(0, 2)
    }
  } else if (import.meta.client) {
    const navLang = navigator.language
    if (navLang) {
      locale.value = navLang.slice(0, 2)
    }
  }

  return locale
}
