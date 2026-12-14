import type { CodegenConfig } from '@graphql-codegen/cli';

// The documents come from this service's own schema, so a change here never needs a Ki.CL-api release.
const config: CodegenConfig = {
  schema: '../Server/slots/schema.graphql',
  generates: {
    './src/generated/': {
      preset: 'client',
      presetConfig: { gqlTagName: 'gql', fragmentMasking: false },
      config: { dedupeFragments: true },
      documents: './src/operations.graphql',
    },
  },
};

export default config;
