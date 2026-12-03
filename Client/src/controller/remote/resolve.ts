/** `address` as a socket URL: a path such as `/arm/link` is taken on this page's own origin, over wss when the page is https. */
const resolve = (address: string) => {
  const url = new URL(address, self.location.href);

  url.protocol =
    url.protocol === 'https:'
      ? 'wss:'
      : url.protocol === 'http:'
        ? 'ws:'
        : url.protocol;

  return url.href;
};

export { resolve };
