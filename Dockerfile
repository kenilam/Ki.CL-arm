# Arm image for Cloud Run: the built remote at /client. Ki.CL's server is
# the only caller.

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

RUN yarn build:server

ENV NODE_ENV=production

EXPOSE 8080

CMD ["node", "Server/dist/index.js"]
