# EGA Mentorship Website

A modern React + Vite + Tailwind project for the EGA Mentorship website.

This repository contains a small single-page app built with:

- React 19
- Vite 7
- Tailwind CSS 4
- TypeScript
- `vite-plugin-singlefile` for simplified static output

## Getting started

From the project root:

```bash
npm install
npm run dev
```

Then open the local URL shown in your terminal.

## Build

```bash
npm run build
```

The production-ready files will land in `dist/`.

## Deploying to Vercel

This project already includes a `vercel.json` file so Vercel will:

- use the root `package.json`
- build the app with `@vercel/static-build`
- rewrite all routes to `index.html` for client-side routing

If Vercel still shows a 404, make sure the project root is set to this folder and not a nested directory.

## Notes

- `src/main.tsx` is the app entry point.
- `index.html` is the single HTML shell.
- `src/` holds the React app source.

If you want, I can also add a project logo, deployment badge, or a quick guide for editing the homepage content.