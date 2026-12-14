# liquid-glass-react (not built yet)

This folder is waiting for a contributor. The goal is a `<LiquidGlass>` component around [`liquid-glass-renderer`](../liquid-glass/).

```jsx
// The API we are aiming for
<LiquidGlass className="glass" background={imgOrCanvas} shapes={(w, h) => [{ x: w / 2, y: h / 2, w: 320, h: 96, shape: 'pill' }]} params={{ dispersion: 6 }} />
```

To take it, comment on the issue "React wrapper". `package.json` is set to `private` until the component works.
