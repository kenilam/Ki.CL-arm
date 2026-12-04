# CLAUDE.md

Ki.CL-arm is the Factory Arm experiment, moving out of the Ki.CL host: the `arm` remote that Ki.CL will place on the site, the small service that serves it, the wire between the hub and its arms in `proto/`, the Rust bridge in `bridge/`, the Isaac scene in `sim/` and the scripts for its GCP machine in `gcp/`. Nothing here knows where it sits: the service answers at its own root (`/client`), and Ki.CL strips its own prefix before forwarding. The rules in `Ki.CL/CLAUDE.md` apply here too. The plan is in `arm/handoff.md` at the root of the workspace, and the design decisions are D62 to D65 in `.rederive/map.md` there. `README.md` still describes the repo as it was before it became a unit.

## Commands

```bash
make start            # first run: copies .env.template to .env and stops for you to fill it in; then installs and runs the page
make run              # the page on PORT, with this service (`yarn serve`) and the remote's watch build (`yarn build:watch`)
make run.server       # the service on ARM_SERVER_PORT
make test             # node:test through tsx
make words            # this repo's English to Ki.CL-i18n at KICL_I18N_URL; words.prune a release later
make typecheck        # both workspaces
make lint             # buf lint and oxlint
make codegen          # the wire's TypeScript from proto/
make describe         # each arm model's description.json, from its robot.urdf and sidecar.json
make bridge.test      # the Rust side
```

## Environment

Every value that changes between machines or deployments comes from `.env`, and `.env.template` lists the names. The dev server and the build (`Client/vite.config.ts`), the service (`Server/environment.ts`) and `scripts/words.mjs` each read what they need, and stop at startup with `<NAME> is not set in .env` when one is missing. They are the same as Ki.CL-daylight's, with `ARM_SERVER_PORT` for this service's port and `KICL_ARM_URL` for its root; see `Ki.CL-daylight/CLAUDE.md`, "Environment", for what each one is.

## Client

- `Client/src/client`, exposed as `./client`: `Arm`, with routes relative to wherever the host places it. The back link is what the nearest parent route's `handle.back` returns.
- The floor (D66) is a view over the hub. `client/home/context` is the home's context: `HomeProvider` and `useHomeContext`, with the context object in `context.ts` (a module no edit reloads, so a hot reload keeps the provider's context) and the value built by `value/`. Every slice in `value/` does its own logic and takes nothing but the hub (`consoles.Console`): the console, setup, layout, board, pallets, cells, riders, telemetry, alarms, obstacles, refusals, panel, selection and view. No slice imports another or the entry. What mixes slices lives in `value/` beside them and is called only by `value/index.ts`: `use-changes` (a change to the obstacles also makes the draft), `use-select` (a selection clears with its obstacle and opens the panel), `use-room` and `use-add` (the floor as the page knows it, and adding an obstacle at the free place nearest a point), and `use-note` (the draft as it stands, noted while it plays). A mixing hook types its inputs from the slices below it or from their sources, never from another mixing hook. Cases, telemetry, alarms and refusals are read every frame, so they're refs the scene reads in its loop; the rest is state.
- What plays is in the address (D76). `/:id` builds that preset and sends it to the hub, its pallets with nothing queued; the bare root resumes the visitor's draft, or goes to the first preset when there's none, and an unknown id goes to the root. `value/setup-context` owns it: the shipped presets (`presets/`), the visitor's saved presets (`use-saved`) and their one draft (`use-draft`), both kept in localStorage through `stored` with one version and removed with a message when an older page wrote them, and `use-send`, which builds the floor only when the address names something other than what the hub has. Moving, adding or removing an obstacle on a preset makes it the draft, its origin kept, and moves to the root without building the floor again; only the newest draft is written, every two seconds and when the page is hidden. A preset is a recipe: stations, belts, each pallet by its slot with a case count, and obstacles. A pallet's id is its slot (`q,r/side`), which seeds its pile, so the same preset builds the same piles. A belt delivers only to an arm at its end, so every preset has one there.
- The setup panel (`client/home/panel`) has a narrow and a default version; what both place sits in `panel/context`: the sheet's props (`use-sheet`), the tab switch, and the Preset, Obstacles and footer (`unsaved`) parts. The Preset tab maps the shipped presets and the saved ones as two lists; each item renders a `PresetProvider` (`panel/context/presets/context`) that extends the home context with its preset, its name and whether it plays or the draft came from it, and the card's parts read that context and take no props. While the draft plays, the sheet's footer saves it under a name (an id from `crypto.randomUUID()`) or resets it to its origin.
- Imports go downward only. A file imports its own descendants, and a part reads an ancestor's `context` entry; nothing imports up into an ancestor's other files or sideways into a sibling. What children of a folder share sits in that folder's `context/`.
- Clicking a case adds it to its pallet's queue, and the arm that works that pallet does the rest (D68). An obstacle is dragged across the floor: the page draws it under the pointer and sends each position, and draws the hub's place again once the hub has caught up with where it was let go. The worker keeps only the newest obstacles until its next wake, and the hub tells only the stations within reach of an obstacle's old or new place. `client/home/stage` draws it: each line's belt and riders, and each station in its cell's frame, with each arm link placed on its URDF frame and its joints eased toward telemetry. A model with meshes of its own draws them on those frames (the `arm` model's are in `link/meshes/arm`); any other model is drawn from its URDF visuals. Each link carries its sensors' pucks from the description, and the gripper's light turns red between a station's `alarm` and `calm`. The scene's colours are the design system's token values written as hex, since `design/helper` isn't loaded yet when a module's top level runs.
- Three, fiber and drei are bundled here rather than shared with the host, and `Client/src/three` is a copy of the host's `@/three` Canvas.
- `Client/src/preview`, exposed as `./preview`: `Preview`, for the pages that list the experiment. It renders nothing until the floor moves in, since the page is unlisted.
- The engine sits beside the page in `Client/src`: `protocol`, `grid`, `model`, `station`, `hub` and `controller`. It's plain TypeScript that runs in a worker per arm and in headless tests, so it never imports React, the page or another unit. A lint rule in `.oxlintrc.json` enforces this.
- Each arm model is a folder in `Client/src/model/<id>/` (D64): `robot.urdf` is the source for its joints, links and limits, `sidecar.json` holds what URDF can't say (the tool point and which of its axes face down and across, how often the pad repeats as it turns, the solver's name, the reach limits, the rest pose and the proximity sensors, in their links' URDF axes), and `make describe` writes both into `description.json`, which the code reads. `Client/src/model/description` reads URDF and walks the chain for any model; its test runs over every model folder. Link frames, the planner's collision capsules (each URDF collision cylinder), the gripper's housing (the tool link's collision box) and the sensors all come from the description. IK is one interface in `Client/src/model/solvers`: each model names its solver, a closed form where one is written (`arm`) or `numerical`, damped least squares over the URDF chain for any model; both stay inside the joints' limits and return `null` when the pad can't get there. Its test sends every model's solver to sampled targets and checks the pad comes back, and checks the numerical solver solves what each model's own solver does. Isaac gets the URDF through `make gcp.sim`.
- The client imports itself as `arm/`, the name Ki.CL loads it under.
- Words: `Client/src/locales/en-US/arm.json`, sent to Ki.CL-i18n by the `Words` step before each deploy, and by `make words`.

## Server

`Server/index.ts` is Ki.CL-daylight's service: it checks `x-client-key` against `KICL_CLIENT_KEY` first, then serves the built remote at `/client`. The arm's subgraph and the frames at `/link/<id>` (D62) come with remote mode.

## Rust

The Rust in `bridge/` follows Rust's own conventions: `cargo fmt` with `bridge/rustfmt.toml`, and `cargo clippy`.
