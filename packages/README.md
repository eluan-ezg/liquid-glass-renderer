# Packages

| Folder | npm name | State |
|---|---|---|
| `liquid-glass/` | `liquid-glass-renderer` | Ready: ES module, CommonJS, script, types |
| `liquid-glass-react/` | `liquid-glass-react` (planned) | Help wanted: see the issue "React wrapper" |
| `liquid-glass-vue/` | `liquid-glass-vue` (planned) | Help wanted: see the issue "Vue 3 wrapper" |
| `liquid-glass-svelte/` | `liquid-glass-svelte` (planned) | Help wanted: see the issue "Svelte action" |

A wrapper stays thin. It does four things:

1. It renders a `<canvas>`.
2. It calls `mount()` when the component appears.
3. It forwards changed `params`, `shapes` and `background` to `update()`.
4. It calls `destroy()` when the component goes away.

It has no dependencies besides the framework, which is a peer dependency. Every wrapper ships with its own README, which has one example.
