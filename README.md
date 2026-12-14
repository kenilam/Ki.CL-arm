# Ki.CL-arm

The Factory Arm experiment on [ki-cl.com](https://ki-cl.com/experiments/factory-arm): a factory floor where one hub hands out the work and each robot arm picks cases off pallets and belts and stacks them, in a MuJoCo physics world of its own. The floor runs on the visitor's device, or, in remote mode, on our runner.

It has three parts, none of which knows where Ki.CL places it:

- `Client/`: a federated remote, `arm`, that Ki.CL places on the site, and the page that runs it on its own. The engine (the hub, each arm's station and controller, the physics) is plain TypeScript beside it, so the same code runs in the page's workers and on the runner.
- `Server/`: the small service that serves the built remote at `/client` and answers a GraphQL subgraph at `/api`, behind Ki.CL's api, which hands out the remote floors' slots.
- `Runner/`: runs a remote floor over a WebSocket at `/link/<id>`, one Cloud Run instance a floor.

## Running it

```bash
make start         # first run: copies .env.template to .env and stops; fill in every value, then run it again
make run           # the page on PORT, with the service, the runner and the remote's watch build
make test          # the page's tests, then the service's and the runner's, each against a mongod of its own
```

`.env.template` lists every name, and `CLAUDE.md` says what each one is. The service and the runner need a MongoDB database for the slots. The runner runs built, so after a change to the engine `make run` has to start again, or every remote floor closes with a newer-version notice.

## Release

A merge into `develop` runs `cloudbuild.yaml` on the `ki-cl-arm-develop` trigger. It sends the English in `Client/src/locales` to Ki.CL-i18n (`Words`), then deploys the runner, `ki-cl-arm-runner-dev`, before the service, `ki-cl-arm-dev`, so a page on the old build meeting the new runner is told a newer version is out. The Release workflow fast-forwards `main` to `develop`, and `ki-cl-arm-main` deploys `ki-cl-arm-runner` and `ki-cl-arm` the same way.

Locally, `make words` sends the same files to `KICL_I18N_URL` in `.env`, and `make words.prune` removes keys a release after the code stops reading them.
