import { GraphQLError, type GraphQLErrorExtensions } from 'graphql';

// A code and a reason; the page puts them into words.
const refusal = (extensions: GraphQLErrorExtensions) => {
  return new GraphQLError(String(extensions.reason ?? extensions.code), {
    extensions,
  });
};

export const TooManyRequests = (extensions: GraphQLErrorExtensions) => {
  return refusal({ ...extensions, code: 'TOO_MANY_REQUESTS' });
};
export const Unauthenticated = () => {
  return refusal({ code: 'UNAUTHENTICATED' });
};
