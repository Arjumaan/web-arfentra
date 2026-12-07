# Arfentra website

Open `dist/index.html` to view the packaged website on your computer. Keep the entire `dist` folder together so the pages can find their videos, images and styles.

## Build from source

```sh
npm ci
npm run typecheck
npm run build
npm run preview
```

Open `http://127.0.0.1:4173` for a local preview. Upload the contents of `dist` to a static web host that serves `index.html` for directory URLs. Each page has its own HTML entry, including the individual service and product pages.

## Booking and billing

The included build creates a populated email draft for `arfentra@gmail.com`. The visitor reviews and sends it from their email app. Booking times are preferences in India Standard Time. The team confirms availability by email. Billing handles enquiries and invoice requests.

The booking calendar offers one preferred date from the next five business days in India Standard Time, with the current and next month available when those days cross a month boundary. Its charcoal woven surface and opening motion draw inspiration from the public [Scrolltide Selvedge preview](https://www.scrolltide.co/#c-selvedge).

For direct delivery, set `ARFENTRA_REQUEST_ENDPOINT` to your HTTPS intake endpoint before running `npm run build`. The browser sends a JSON POST with `kind` (`consultation` or `billing`) and `data` (the labeled form fields). The endpoint must accept requests from the deployed origin, validate submitted fields and return a 2xx response only when the request is accepted for delivery. Failed delivery offers an email draft. An accepted booking request still requires confirmation from the team.

## Media

- `src/intro.mjs` and `src/logo-points.json` contain the supplied second HTML’s opening particle animation, adapted to the black-and-white theme.
- The seven-second logo animation runs when Home is opened or refreshed. The **Play logo intro** button on Home starts it on demand. Home section links, browser back or forward navigation, and reduced-motion settings skip autoplay.
- `components/ui/siri-wave.tsx` implements the supplied `wave` and `fluid-dots` WebGL shaders without an external graphics library. Home uses `wave` in a black hero with a silver waveform, a pause control and a CSS gradient fallback. The waveform is generated over time and requires no data, audio input, image assets, icons, or context provider.
- The three local product WebPs are illustrative stock photographs under the [Unsplash License](https://unsplash.com/license). Sources are [CT by Vitaly Gariev](https://unsplash.com/photos/diverse-group-of-students-gathered-around-a-laptop-8gAbl776pc0), [Book Your Food plated meal](https://images.unsplash.com/photo-1504674900247-0877df9cc836), and [Dine Mate by Jason Leung](https://unsplash.com/photos/photo-of-pub-set-in-room-during-daytime-poI7DelFiVA).
- The footer uses the Arfentra mark and supplied MCA and MSME wordmark crops as links to their portals. The company identifiers are from the primary HTML.

## Design references

The site uses its own CSS glass treatment and scroll effects. The visual research drew on [Codrops’ lens refraction study](https://tympanus.net/codrops/2023/10/10/progressively-enhanced-webgl-lens-refraction/) and its [Reflection Scroll demonstration](https://github.com/codrops/ReflectionScroll). The scroll implementation follows [Chrome’s guide to scroll entry effects](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scroll-entry-exit-effects?hl=en). Content is readable with or without animations, and the effects respect reduced-motion preferences.

The navigation uses the [W3C disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/).

## Component setup

The original pages were plain JSX and `src/style.css` remains the site stylesheet. TypeScript and Tailwind are now configured for reusable components. The shadcn component path is `components/ui`. Keeping it in sync with the `ui` alias in `components.json` puts generated and manually added UI components at the same import path, `@/components/ui/…`.

Tailwind utilities are compiled from `src/tailwind.css`. The `@/` alias is declared in `tsconfig.json`, and `lib/utils.ts` provides `cn`. The supplied demo lives at `components/demo.tsx`. `SiriWave` accepts the supplied `variant`, `size`, `renderScale`, class, and canvas attributes, plus an optional `paused` prop. It renders a static frame for reduced motion and pauses drawing when hidden or outside the viewport.

`components/ui/liquid-metal-button.tsx` applies the supplied [Paper Liquid Metal shader](https://shaders.paper.design/liquid-metal) to buttons and button-style links. It supports native button and link props, text and icon modes, and light and dark treatments. It runs the shader on interaction and uses a CSS metallic rim when WebGL is unavailable or reduced motion is enabled. Its demo is in `components/liquid-metal-demo.tsx`, the styles are in `src/style.css`, and license notices are in `notices` and the production build’s `licenses` directory.

`components/ui/spotlight-card.tsx` provides the pointer-following edge light on the service, product, pricing, and supporting content cards. One pointer listener tracks the active card and writes its coordinates to CSS custom properties. Touch and reduced-motion modes use the static surface, with a fixed highlight for keyboard focus. Design reference [Hossain Jahed’s Spotlight Card](https://docs.21st.dev/@jahed/components/spotlight-card).

The project already includes its shadcn configuration. On another React project, install TypeScript and the React types, install Tailwind with its PostCSS plugin, set the stylesheet and `@/` alias, then run `npx shadcn@latest init` and choose TypeScript. For this project, use `npx shadcn@latest add <component>` to add components to the configured folder. [shadcn configuration](https://ui.shadcn.com/docs/components-json) · [Tailwind PostCSS setup](https://tailwindcss.com/docs/installation/using-postcss)
