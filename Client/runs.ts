import { readFile } from 'node:fs/promises';
import path from 'node:path';

import type { Plugin } from 'vite';

/** A training run's policy, by the run's name, from `folder`, for the AI floor the dev server alone has (D370). */
const runs = ({ folder }: { folder: string }): Plugin => {
  return {
    name: 'runs',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const { pathname } = new URL(request.url ?? '/', 'http://localhost');
        const [, name, file] =
          /^\/runs\/([\w-]+)\/(policy\.(?:json|bin))$/.exec(pathname) ?? [];

        if (!name) {
          next();
          return;
        }

        readFile(path.join(folder, name, file)).then(
          (body) => {
            response.end(body);
          },
          () => {
            response.statusCode = 404;
            response.end();
          }
        );
      });
    },
  };
};

export { runs };
