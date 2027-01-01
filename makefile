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

# The training project's Python 3.12 venv, made at training/.venv on the first run.
training.venv:
	@test -d training/.venv || python3.12 -m venv training/.venv
	training/.venv/bin/pip install -q --disable-pip-version-check -r training/requirements.txt

# The training project's tests on this machine's CPU (D270).
training.test: training.venv
	@echo ⌛ testing training...
	cd training && .venv/bin/python -m pytest
	@echo done

# A training run (D354, D357, D365): PROFILE (l4 unless given), RUN and SET, with COPIES, HOURS or SEED overriding the
# profile's; the set read from ARM_CELLS_FOLDER and the run written into ARM_RUNS_FOLDER under its name, which a later
# execution with the same name goes on from. FROM names the rounds or the run it starts from (D448). The
# training job runs python -m loop itself.
training.run: training.venv
	@echo ⌛ training...
	cd training && ARM_CELLS_FOLDER=$(call env,ARM_CELLS_FOLDER) ARM_RUNS_FOLDER=$(call env,ARM_RUNS_FOLDER) \
		ARM_TRAINING_COMMIT=$$(git describe --always --dirty) .venv/bin/python -m loop --profile $(or $(PROFILE),l4) \
		--run $(or $(RUN),$(error RUN is not set: make training.run RUN=<name> SET=<name>)) \
		--set $(or $(SET),$(error SET is not set: make training.run RUN=<name> SET=<name>)) \
		$(if $(FROM),--from $(FROM)) $(if $(COPIES),--copies $(COPIES)) $(if $(HOURS),--hours $(HOURS)) $(if $(SEED),--seed $(SEED))
	@echo done

# Copies of the rules arm's set-downs, for a training run to start from (D441, D447, D448): ROUNDS rounds of playing the
# best copy, recording what the rules arm does from the states it reached and fitting again, on the set SET from
# ARM_CELLS_FOLDER, into ARM_RUNS_FOLDER under NAME. The same command goes on from the last step finished, and a higher
# ROUNDS adds rounds.
training.rounds: training.venv
	@echo ⌛ fitting copies...
	cd training && ARM_CELLS_FOLDER=$(call env,ARM_CELLS_FOLDER) ARM_RUNS_FOLDER=$(call env,ARM_RUNS_FOLDER) \
		ARM_TRAINING_COMMIT=$$(git describe --always --dirty) .venv/bin/python -m rounds \
		--name $(or $(NAME),$(error NAME is not set: make training.rounds NAME=<name> SET=<name> ROUNDS=<count>)) \
		--set $(or $(SET),$(error SET is not set: make training.rounds NAME=<name> SET=<name> ROUNDS=<count>)) \
		--rounds $(or $(ROUNDS),$(error ROUNDS is not set: make training.rounds NAME=<name> SET=<name> ROUNDS=<count>))
	@echo done

# The scenes and the reference training checks itself against (D260), from our engine, into training/arm.
reference:
	@echo ⌛ writing the training reference...
	yarn run reference
	@echo done

# The cases the policy's parts and their Python mirror are checked on (D269, D285): rules floors played for about 10 minutes, each part's tolerance measured in Python, then the cases written into training/arm/cases. Written once, for each part with no file there; make reference writes their outputs again.
cases: training.venv
	@echo ⌛ writing the cases...
	yarn run cases candidates
	cd training && .venv/bin/python -m cases.tolerances
	yarn run cases finish
	@echo done

# The network the engine's forward pass is checked on (D374), into training/arm/policy. Written again only when the policy's shape or its observation changes.
network: training.venv
	@echo ⌛ writing the network...
	cd training && .venv/bin/python -m cases.network
	@echo done

# The gate new weights pass (D265, D375): a run's policy from ARM_RUNS_FOLDER against the rules floor on PRESET, one-pallet, several-pallets, both-sides-of-the-belt or busy-floor. CI runs it on the shipped weights.
gate:
	@echo ⌛ playing the gate...
	yarn run gate --weights $(call env,ARM_RUNS_FOLDER)/$(or $(RUN),$(error RUN is not set: make gate RUN=<name> PRESET=<name>)) \
		--preset $(or $(PRESET),$(error PRESET is not set: make gate RUN=<name> PRESET=<name>))
	@echo done

# A set of cells for training (D303, D341): its floors played and written as one task, then finished, into ARM_CELLS_FOLDER under the name SET; ARGS passes --floors, --seconds, --presets and --first, and --far and --near, the two distances from the spot a cell is taken at near the set-down, in metres (D418). The cells job's tasks run yarn cells write and yarn cells finish themselves.
cells:
	@echo ⌛ writing the cells...
	yarn run cells write --set $(or $(SET),$(error SET is not set: make cells SET=<name>)) $(ARGS)
	yarn run cells finish --set $(SET)
	@echo done
