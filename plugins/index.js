
export default defineNuxtPlugin((nuxtApp) => {
  return {
    provide: {
      localizedDate: (dateString) => {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        const date = new Date(dateString)
        const locale = useLocale()
        const month = locale.value == "ja" ? (date.getMonth() + 1) + "月" : months[date.getMonth()]
        const year = locale.value == "ja" ? date.getFullYear() + "年" : date.getFullYear()
        // 表（ledger）用の数字表記。言語に依らず「2024.07」で桁をそろえる
        const numeric = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}`
        const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        return {
          month,
          year,
          numeric,
          iso,
          yearNumber: String(date.getFullYear()),
          monthNumber: String(date.getMonth() + 1).padStart(2, '0'),
          full: locale.value == "ja" ? `${year} ${month}` : `${month} ${year}`
        }
      },
      // 約物を整える。CMS 本文に紛れた半角の引用符を、和文は「…」、欧文は “…” と ’ に置き換える。
      // HTML のタグや属性には触れず、テキスト部分だけを処理する
      typeset: (html) => {
        if (!html) return html
        const ja = useLocale().value === 'ja'
        return html.replace(/(^|>)([^<]+)/g, (_, head, text) => {
          const t = ja
            ? text.replace(/"([^"\n]+?)"/g, '「$1」')
            : text
                .replace(/"([^"\n]+?)"/g, '\u201c$1\u201d')
                .replace(/(\w)'(\w)/g, '$1\u2019$2')
          return head + t
        })
      },
      localize: (ja, en) => {
        return useLocale().value == "ja" ? ja : en
      }
    }
  }
})
