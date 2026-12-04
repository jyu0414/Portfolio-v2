<template>
  <!-- scroll-mt: 目次から飛んだとき見出しが画面の縁に貼り付かないように -->
  <article class="my-4 scroll-mt-6 md:scroll-mt-10">
    <h1 class="section-heading">
      <span><slot name="title" /></span>
    </h1>
    <div class="md:ml-[48px] lg:ml-[96px]">
      <slot name="content" />
    </div>
  </article>
</template>
