<template>
  <article class="my-4">
    <h1>
      <slot name="title" />
    </h1>
    <div class="md:ml-[48px] lg:ml-[96px]">
      <slot name="content" />
    </div>
  </article>
</template>
