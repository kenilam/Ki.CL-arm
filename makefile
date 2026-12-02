install:
	@echo ⌛ installing...
	yarn
	@echo done

# Rebuilds the remote as it changes and serves it with the simulated arms on :3200.
run:
	@echo ⌛ running development...
	yarn run development

build:
	@echo ⌛ building the remote...
	yarn run build
	@echo done

# The remote as last built, and the simulated arms, without watching.
serve:
	@echo ⌛ serving...
	yarn run serve

test:
	@echo ⌛ running tests...
	yarn run test

typecheck:
	@echo ⌛ type checking...
	yarn run typecheck
	@echo done

# TypeScript for the wire, from proto/.
codegen:
	@echo ⌛ generating...
	yarn run codegen
	@echo done

lint:
	@echo ⌛ linting the schema and the code...
	yarn run lint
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

# Our cell in Isaac Sim on the machine: the arm from sim/arm.urdf for each id in ARMS, on ROS 2.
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
