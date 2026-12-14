# Arm image for Cloud Run, run by two services: the arm's service, with the
# built remote at /client and the subgraph at /api, and the runner, which the
# deploy starts with `node Runner/dist/index.js`. Ki.CL's server and the api
# are the only callers.

FROM node:24-slim

WORKDIR /src

RUN corepack enable

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn/patches ./.yarn/patches
COPY Client/package.json ./Client/
COPY Runner/package.json ./Runner/
COPY Server/package.json ./Server/

RUN yarn install --immutable

COPY . .

ARG KICL_HOST_URL

# The federation plugin only logs a failed type build, so a missing archive stops the image here.
RUN yarn build && test -s Client/dist/@mf-types.zip

RUN yarn build:server && yarn build:runner

ENV NODE_ENV=production

EXPOSE 8080

CMD ["node", "Server/dist/index.js"]
