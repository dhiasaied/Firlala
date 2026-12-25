# Firlala

**A little 3D Christmas tree that sings, and that your friends fill with gifts.** Every gift hides a message, and they open on December 25.

![Firlala home page: a smiling toy tree on a music box, with gifts, a penguin, a bear and a snowy village](docs/screenshots/home.jpg)

## Table of Contents

- [Overview](#overview)
- [Project Objectives](#project-objectives)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [UI/UX Design](#uiux-design)
- [Project Architecture](#project-architecture)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Screenshots & Preview](#screenshots--preview)
- [Video Presentation](#video-presentation)
- [Performance & Optimization](#performance--optimization)
- [Responsive Design](#responsive-design)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

## Overview

Firlala is an interactive 3D web application for children and families. A visitor dresses up a smiling toy Christmas tree, shares its link, and receives wrapped gifts with private messages from friends. The tree stands on a working music box: turning it by hand plays the tune pinned to its drum.

The application runs entirely in the browser. There is no server, no database and no account. Trees and gifts travel inside links, and every message is encrypted for the tree that receives it.

The name joins *fir* and *fa-la-la*. The concept was inspired by [abeto.app](https://abeto.app/). The code, characters, 3D models, textures, illustrations, interface, copy and sound of Firlala were made for this project.

## Project Objectives

- Offer a playful, tactile 3D experience that is also useful: people can really exchange messages with it.
- Give every page the same child-friendly identity, built only from solid colours.
- Keep private messages private without asking anyone to create an account.
- Build every model, texture and sound in code, with no external 3D, image or audio files.
- Stay smooth and comfortable on desktop, tablet and mobile.
- Keep the code base small, readable and easy to extend.

## Features

| Area | What it does |
| --- | --- |
| **Firlala, the tree** | Has a face that blinks, follows the pointer and sings when the tree turns quickly |
| **Pip and Bo** | A penguin and a bear stand beside the tree, watch the pointer, and hop when tapped |
| **Tree studio** | 12 colours, 4 shapes, 5 toppers, 4 light sets, 6 ornament choices, 5 floors and 3 hours of the day, all previewed live |
| **Poured colour** | A new colour runs down the tree in drips instead of switching instantly |
| **Music box** | Drag, flick or use the arrow keys to turn the tree. Pins tap five toy keys and play a public domain tune at the speed and direction of the hand |
| **Living ornaments** | Each ornament swings on its own spring when the tree accelerates, and chimes when tapped |
| **Gift wrapping** | Friends choose a box, paper, pattern and ribbon, then write a message of up to 400 characters |
| **Gift links** | The wrapped gift becomes a link. Opened or pasted in the owner's browser, it drops under the tree |
| **December 25** | A countdown runs until midnight on the owner's device, then each gift opens with a camera move, a lifting lid, paper confetti and a letter |
| **Scroll story** | The home page scrubs five camera shots, each with its own solid room colour, from a blue morning to a starry night |
| **Picture export** | Saves a 1080 x 1350 PNG of the tree with its name |
| **Spare key** | Exports the tree, its gifts and its key to a file, to restore them on another device |
| **Help** | A filterable list of questions and answers |

## Technologies Used

| Technology | Role |
| --- | --- |
| [React 19](https://react.dev/) | User interface and scene components |
| [Vite 8](https://vite.dev/) | Development server and production build |
| [Three.js](https://threejs.org/) | 3D rendering |
| [React Three Fiber 9](https://r3f.docs.pmnd.rs/) | React renderer for Three.js |
| [Drei 10](https://drei.docs.pmnd.rs/) | Reflections, light formers and performance monitor |
| [GSAP 3](https://gsap.com/) with ScrollTrigger | Camera moves, gift opening, poured colour and scroll timeline |
| [Lenis](https://lenis.darkroom.engineering/) | Smooth scrolling |
| [Zustand 5](https://zustand.docs.pmnd.rs/) | Application state |
| Web Crypto API | Key generation and message encryption |
| Web Audio API | Synthesised music box and sound effects |
| Fontsource | Self-hosted Bagel Fat One and Lexend fonts |
| Node.js test runner | Logic tests |

## UI/UX Design

- **Solid colours only.** No gradient is used in the interface, the illustrations, the textures or the backdrop. The only shading comes from the lights on the 3D toys.
- **One design system.** Every page, card and dialog uses the same scalloped yellow header with an illustration, the same buttons, tiles, swatches and fields, and the same navigation bar in the same place.
- **A cast of characters.** Firlala the tree, Pip the penguin and Bo the bear appear both in the 3D scene and as flat SVG illustrations.
- **Typography.** Bagel Fat One, a plump display face, for titles and main actions. Lexend, a typeface designed for easier reading, for everything else.
- **Changing rooms.** Each chapter and hour has one solid sky colour. The snow, hills, clouds and distant trees are mixed from it, so every scene stays in harmony, and text switches to white at night.

| Colour | Hex | Use |
| --- | --- | --- |
| Ink | `#2a2159` | Text and icons |
| Berry | `#d81e4b` | Main action |
| Sun | `#ffc52e` | Headers, current page and selected option |
| Lilac tile | `#efecff` | Options, groups and secondary actions |
| White | `#ffffff` | Cards, panels and navigation |
| Sky, pink, peach, violet, night | `#86d2f5` `#ffb3cb` `#ffbe8a` `#b9a5f5` `#2c2b73` | Rooms of the home story |

- **Clear next steps.** Each screen has one main action. Error messages say what happened and what to do.
- **Accessibility.** Native dialogs with focus handling and Escape, labelled radio groups, visible focus, live status messages, keyboard control of the tree, and support for `prefers-reduced-motion`.

## Project Architecture

Firlala is a static single-page application. Hash routes keep tree and gift data in the part of the address that browsers do not send to the server.

```mermaid
flowchart LR
  A[Owner designs a tree] --> B[Key pair created in the browser]
  B --> C[Tree link with the public key]
  C --> D[Friend wraps a gift]
  D --> E[Message encrypted for the tree]
  E --> F[Gift link sent back]
  F --> G[Gift stored in the owner's browser]
  G --> H[Opened on December 25]
```

| Route | Screen |
| --- | --- |
| `#/` | Home story |
| `#/studio` | Create or change a tree |
| `#/tree` | The owner's tree, link, gifts and tools |
| `#/visit/<tree>` | Leave a gift for a friend |
| `#/gift/<gift>` | Receive a gift |

The code is split into four layers:

- **`data`** holds options, sample gifts and help content.
- **`lib`** holds framework-independent logic: link encoding, encryption, calendar, tune, tree geometry profile, sound and motion.
- **`scene`** holds the React Three Fiber components. Values that change every frame live in plain objects, so they never trigger a React render.
- **`ui`** holds the pages, panels and dialogs. Zustand connects them to the scene.

## Installation

You need [Node.js](https://nodejs.org/) (a version supported by Vite 8) and npm.

```bash
cd noelio
npm install
```

## Getting Started

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts the development server at `http://localhost:5305` |
| `npm run build` | Creates the production build in `dist/` |
| `npm run preview` | Serves the production build at `http://localhost:5305` |
| `npm test` | Runs the logic tests |

To try the full journey on one computer:

1. Open Firlala, choose **Make my tree**, and copy the link.
2. Open that link in a second browser or a private window, and wrap a gift.
3. Copy the gift link and paste it into **Add a gift** in the first browser.

## Project Structure

```text
noelio/
├── docs/screenshots/      Images used in this README
├── public/favicon.svg
├── src/
│   ├── data/              Options, sample gifts, help content
│   ├── lib/               Codec, crypto, calendar, tune, profile, audio, textures, motion, story
│   ├── scene/             Stage, Rig, Lighting, Tree, Face, Scarf, Garland, Ornaments, Topper, Plinth, Floor, Gifts, Friends, Scenery, Snow
│   ├── store/useStore.js  Application state and actions
│   ├── styles/            Design tokens and interface styles
│   ├── ui/                Pages and dialogs, flat illustrations (Art), icons and shared controls
│   ├── App.jsx            Routes, scene and dialogs
│   └── main.jsx           Entry point
├── tests/logic.test.js
├── index.html
├── package.json
└── vite.config.js
```

## Configuration

No environment variables are needed.

| Setting | Location |
| --- | --- |
| Port, base path and bundle splitting | `vite.config.js` |
| Tree colours, shapes, papers, ribbons, hours and limits | `src/data/options.js` |
| Camera shots | `POSES` in `src/lib/motion.js` |
| Room colour of each chapter | `ROOMS` in `src/lib/story.js` |
| Tune | `SCORE` in `src/lib/tune.js` |
| Colours and fonts | `:root` in `src/styles/base.css` |

Links store options by their position in each list. Add new options at the end, so that trees already shared keep their look.

**Debug mode.** Add `?debug` before the hash to expose `window.__firlala`. Add a date to test the opening day: `http://localhost:5305/?debug&now=2026-12-25T10:00`.

**Earlier name.** The project was first called Noelio, and its folder still has that name. Trees, gift links and spare keys made then still work.

**Hosting.** The content of `dist/` can be served by any static host, from any folder. Use HTTPS: browsers only allow the encryption functions on secure pages and on `localhost`.

## Screenshots & Preview

| Choosing a colour | Gifts from friends |
| --- | --- |
| ![Colour and shape options beside the tree](docs/screenshots/glaze.jpg) | ![Wrapped gifts around the tree](docs/screenshots/gifts.jpg) |

| The music box | Night |
| --- | --- |
| ![Red drum, yellow pins and five toy keys](docs/screenshots/music-box.jpg) | ![The village at night with a moon and stars](docs/screenshots/night.jpg) |

| Opening a gift | Reading the letter |
| --- | --- |
| ![A lid lifting off a gift box](docs/screenshots/opening.jpg) | ![A sample message on a letter with the Firlala badge](docs/screenshots/letter.jpg) |

| Tree studio | Leaving a gift |
| --- | --- |
| ![Studio panel with a lagoon tree](docs/screenshots/studio.jpg) | ![Gift wrapping panel](docs/screenshots/visit.jpg) |

**Mobile**

![Five mobile screens of Firlala](docs/screenshots/mobile.jpg)

## Video Presentation

No video presentation is included in the repository yet.

## Performance & Optimization

- **Text first.** The 3D code is loaded separately, so the page can be read before the scene is ready.
- **No media downloads.** Geometry, textures and sound are generated in the browser. Only the fonts are fetched as asset files.
- **Instancing.** Ornaments, bulbs, drum pins, grass, distant trees, stars and confetti are drawn as instanced meshes.
- **Work on the GPU.** Snowfall and the poured colour are computed in shaders.
- **Adaptive resolution.** The pixel ratio is capped at 1.75 and follows the measured frame rate, down to 0.8.
- **Lighting baked once.** Reflections are rendered a single time, and only their intensity changes with the hour.
- **Idle springs sleep.** Ornament positions are uploaded only while something is moving.
- **Clean-up.** Tree, floor, topper and ornament geometries are disposed of when an option changes.

## Responsive Design

| Screen | Layout |
| --- | --- |
| 900 px and wider | Panels beside the tree, with the camera shifted to keep it centred in the free space |
| Below 900 px | Panels become sheets over the lower half, and the tree moves to the upper half |

The camera steps back on narrow screens until the subject fits. On touch screens, a sideways drag turns the tree while a vertical swipe scrolls the page. The layout was checked in emulated viewports of 1440 x 860, 1180 x 620, 820 x 1180, 390 x 844 and 320 x 640.

## Security

- **Encryption.** Each message is sealed with a one-time ECDH P-256 key, HKDF-SHA-256 and AES-256-GCM. Only the private key of the receiving tree can open it.
- **Tamper detection.** The tree and the wrapping are authenticated with the message, so an altered gift link is refused.
- **Private by design.** Tree and gift data stay in the URL hash and in the browser's local storage. The application sends no data to a server and has no analytics.
- **Safe display.** Names and messages are rendered as text by React, never as HTML.

Known limits:

- The December 25 date is enforced by the interface, not by the encryption. Owners with technical skills could read their own gifts early.
- The private key is kept unencrypted in local storage and in the spare key file. Anyone with access to either can read the gifts.
- Senders are not verified and messages are not moderated. A gift shows the name its author typed, so adults should help young children choose who receives their link.
- The tree link contains the owner's chosen name, and can be read by anyone who has the link.

## Future Improvements

- Interface translations.
- Password protection for the spare key file.
- QR codes for tree and gift links.
- More tunes for the music box.
- Automated end-to-end tests in the repository.
- A short video presentation.

## Author

Dhia Eddine Saied - Full Stack Developer and UI/UX Designer

* GitHub: [@dhiasaied](https://github.com/dhiasaied)
* LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia)
* TikTok: [@devdhia](https://www.tiktok.com/@devdhia)

## License

© Dhia Eddine Saied — All Rights Reserved.
