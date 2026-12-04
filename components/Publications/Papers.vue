<template>
  <div>
    <indent-article>
      <template v-slot:title>
        <span class="hairline-heading inline-block">{{ $localize('研究成果', 'Papers') }}</span>
      </template>
      <template v-slot:content>
        <p class="papers-legend">
          <font-awesome-icon icon="circle-check" aria-hidden="true" />
          {{ $localize('査読あり', 'Peer-reviewed') }}
        </p>
        <ol class="papers">
          <li v-for="item in papers" :key="item._id" v-reveal class="papers__item">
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

const papers = computed(() => {
  return [..._papers].reverse()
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
.papers-legend {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 0.4em;
  margin: -0.5rem 0 0.75rem;
  text-indent: 0;
  font-size: 0.8125rem;
  color: color-mix(in srgb, currentColor 64%, transparent);
}
.papers {
  margin: 0;
  padding: 0;
  list-style: none;
}
.papers__item {
  margin: 0;
  padding-block: 1.125rem;
  border-top: 1px solid color-mix(in srgb, currentColor 14%, transparent);
}
.papers__item:last-child {
  border-bottom: 1px solid color-mix(in srgb, currentColor 14%, transparent);
}
</style>
