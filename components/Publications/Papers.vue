<template>
  <div>
    <indent-article>
      <template v-slot:title>
        {{ $localize('研究成果', 'Papers') }}
      </template>
      <template v-slot:content>
        <!--
          年でまとめた台帳（経歴と同じ組み方）。年は各年の最初の行にだけ出し、
          年の切れ目にだけ淡い罫を引く。同じ年の中は余白だけで区切る。
        -->
        <ol class="ledger ledger--compact papers">
          <li
            v-for="(item, i) in papers"
            :key="item._id"
            v-reveal
            class="ledger__row"
            :class="{ 'ledger__row--continued': i > 0 && papers[i - 1].year === item.year }"
          >
            <span
              class="ledger__date ledger__year"
              :class="{ 'ledger__year--repeat': i > 0 && papers[i - 1].year === item.year }"
            >{{ item.year }}</span>
            <paper-item :paper="item" @show="showCitation" />
          </li>
        </ol>
      </template>
    </indent-article>

    <!--MODAL-->
    <div
      v-if="showModal"
      class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden"
      @click="closeCitation"
    >
      <div
        class="relative mx-auto w-full max-w-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="citation-modal-title"
        @click.stop
      >
        <div class="rounded-lg bg-white p-5 text-primary">
          <div class="my-4 flex items-center justify-between">
            <h3 id="citation-modal-title">{{ $localize('引用情報', 'Export Citations') }}</h3>
            <button
              type="button"
              class="ml-4 transition-colors duration-150 hover:text-secondary"
              :aria-label="$localize('閉じる', 'Close')"
              @click="closeCitation"
            >
              &times;
            </button>
          </div>

          <div class="cite-fields">
            <div v-if="modalText" class="cite-field">
              <div class="cite-field__head">
                <span>{{ $localize('テキスト', 'Text') }}</span>
                <button type="button" class="cite-field__copy" @click="copy('text', modalText)">
                  {{ copied === 'text' ? $localize('コピーしました', 'Copied') : $localize('コピー', 'Copy') }}
                </button>
              </div>
              <textarea readonly rows="4" class="cite-field__body">{{ modalText }}</textarea>
            </div>
            <div v-if="modalBibTex" class="cite-field">
              <div class="cite-field__head">
                <span>BibTeX</span>
                <button type="button" class="cite-field__copy" @click="copy('bibtex', modalBibTex)">
                  {{ copied === 'bibtex' ? $localize('コピーしました', 'Copied') : $localize('コピー', 'Copy') }}
                </button>
              </div>
              <textarea readonly rows="6" class="cite-field__body cite-field__body--mono">{{ modalBibTex }}</textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showModal" class="fixed inset-0 z-40 bg-black opacity-10"></div>
  </div>
</template>

<script setup lang="ts">
const { items: _papers } = await fetchPapers()

const showModal = ref(false)
const modalText = ref('')
const modalBibTex = ref('')

// 新しい年から。同じ年の中は CMS の並び（の逆順）を保つ（sort は安定）
const papers = computed(() => {
  return [..._papers].reverse().sort((a, b) => Number(b.year) - Number(a.year))
})

const copied = ref('')
const copy = async (key: string, value: string) => {
  try {
    await navigator.clipboard.writeText(value)
    copied.value = key
    setTimeout(() => (copied.value = ''), 1600)
  } catch {
    // クリップボードが使えない環境では選択だけで済ませる
  }
}

const closeCitation = () => {
  showModal.value = false
}

const showCitation = (text: string, bibtex: string) => {
  modalText.value = text
  modalBibTex.value = bibtex
  showModal.value = true
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeCitation()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.cite-fields {
  display: grid;
  gap: 1.25rem;
}
.cite-field__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 0.375rem;
  font-size: 0.8125rem;
  letter-spacing: 0.04em;
}
.cite-field__copy {
  padding: 0.25rem 0.625rem;
  border: 1px solid currentColor;
  border-radius: 9999px;
  font-size: 0.75rem;
  transition: background-color 150ms ease, color 150ms ease;
}
.cite-field__copy:hover {
  background-color: #0c2340;
  color: #ffffff;
}
.cite-field__body {
  display: block;
  width: 100%;
  padding: 0.75rem;
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 0.5rem;
  font-size: 0.8125rem;
  line-height: 1.7;
  resize: vertical;
}
.cite-field__body--mono {
  font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace;
  font-size: 0.75rem;
}
/* 年の列は4桁が入る幅でよい */
.papers {
  --ledger-date: 3rem;
}
/* 論文は1件が2〜3行あるので、同じ年の中でも余白を広めに取る */
.papers .ledger__row--continued {
  padding-top: 0.75rem;
}
/* 狭い枠では年を列にせず、各年の頭に小さな見出しとして置く（本文の幅を優先） */
@container (max-width: 29.99rem) {
  .papers .ledger__row {
    grid-template-columns: minmax(0, 1fr);
  }
  .papers .ledger__date {
    grid-row: auto;
    margin-bottom: 0.25rem;
  }
  .papers .ledger__year--repeat {
    display: none;
  }
}
</style>
