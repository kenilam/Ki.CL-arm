# A value from .env, read when a target needs it.
env = $(or $(shell grep -E '^$(1)=' .env 2>/dev/null | cut -d= -f2-),$(error $(1) is not set in .env))

build:
	@echo ⌛ building...
	yarn run build
	@echo done

install:
	@echo ⌛ installing...
	yarn
	@echo done

lint:
	@echo ⌛ linting...
	yarn run lint
	@echo done

# Whatever already holds a port is stopped first.
run:
	@scripts/free-port.sh $(call env,PORT)
	@scripts/free-port.sh $(call env,ARM_SERVER_PORT)
	@scripts/free-port.sh $(call env,ARM_RUNNER_PORT)
	@echo ⌛ running development...
	yarn run serve & yarn run runner & yarn run build:watch & yarn run development

run.production:
	@scripts/free-port.sh $(call env,PORT)
	@echo ⌛ running production...
	yarn run build && yarn run build:server && NODE_ENV=production node Server/dist/index.js

run.server:
	@echo ⌛ running the server...
	yarn run serve

# The remote floors' runner on ARM_RUNNER_PORT, built first; an engine change needs it built again.
run.runner:
	@echo ⌛ running the runner...
	yarn run runner

start:
	@echo ⌛ starting...
	@test -f .env || { cp .env.template .env; echo "Fill in every value in .env, then run make start again."; exit 1; }
	yarn install
	@$(MAKE) run

test:
	@echo ⌛ testing...
	yarn run test
	@echo done

structure:
	node scripts/structure.mjs

typecheck:
	@echo ⌛ type checking...
	yarn run typecheck
	@echo done

# This repo's English, sent to KICL_I18N_URL in .env the way each deploy's Words step sends it. A release later, words.prune also removes the keys the files no longer have.
words:
	@node --env-file-if-exists=.env scripts/words.mjs Client/src/locales

words.prune:
	@node --env-file-if-exists=.env scripts/words.mjs Client/src/locales prune

# Each arm model's description.json, from its robot.urdf and sidecar.json.
describe:
	@echo ⌛ describing the arm models...
	yarn run describe
	@echo done

# TypeScript for the wire, from proto/.
codegen:
	@echo ⌛ generating...
	yarn run codegen
	@echo done

# Fails on a change to the schema that an arm built against main could not read.
breaking:
	yarn run breaking

# The GCP machine for Isaac. Values in gcp/env.sh; override from the environment.
gcp.quota:
	gcp/quota.sh

gcp.up:
	gcp/up.sh

gcp.down:
	gcp/down.sh

gcp.delete:
	gcp/down.sh --delete

gcp.status:
	gcp/status.sh

gcp.ssh:
	gcp/ssh.sh

# localhost:3200 becomes the machine's 3200, so Ki.CL's /arm proxy reaches it unchanged.
gcp.tunnel:
	gcp/tunnel.sh

gcp.ngc:
	gcp/ngc.sh

# A command in Isaac Sim's container on the machine, detached; no command runs the stock Franka example headless.
gcp.isaac:
	gcp/isaac.sh $(CMD)

# Our cell in Isaac Sim on the machine: the arm from Client/src/model/arm/robot.urdf for each id in ARMS, on ROS 2.
gcp.sim:
	gcp/sim.sh

gcp.isaac.log:
	gcp/ssh.sh tail -n 40 /var/lib/arm/isaac/run.log

# The Rust side: the controller, the wire and the bridge in bridge/.
bridge.test:
	cd bridge && cargo test

bridge.run:
	cd bridge && cargo run -p arm-bridge -- --listen 127.0.0.1:3201

# Builds the bridge on the machine and runs it there: `arm` on :3200, or `arm-dev` on :3201 with STAGE=dev.
# ROS=1 builds the ROS 2 flavour, which drives the arms in Isaac Sim (make gcp.sim).
gcp.bridge:
	gcp/bridge.sh

gcp.bridge.log:
	gcp/bridge-log.sh
