// Every file in this folder is one artwork page, built with _includes/artwork.njk.
// The file name is the artwork's slug, and the page's address is /collection/<slug>/.
export default {
  layout: "artwork.njk",
  tags: "artwork",
  permalink: data => `/collection/${data.page.fileSlug}/index.html`,
};
