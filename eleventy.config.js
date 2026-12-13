// Eleventy builds the site into the _site folder each time it publishes.
// Pages written as plain .html are copied exactly as they are. Pages made from a
// template (.njk) or a short artwork file (.md) are filled in from the lists in _data/.
export default function (eleventyConfig) {
  // Files that go to the site unchanged.
  for (const f of ["site.css", "site.js", "dioramas.js", "videos/videos.js", "archive/archive.js", "_redirects", "robots.txt"]) {
    eleventyConfig.addPassthroughCopy(f);
  }

  // The collection page's artwork list, one row per line, in the shape its script expects.
  // An artwork with its own page here links to it; the rest link to moaonline.org for now.
  eleventyConfig.addFilter("collectionRows", (artworks, pages = []) => {
    const built = new Set(pages.map(p => p.page.fileSlug));
    const rows = artworks.map(a => {
      const where = a.link ? "LOCAL:" + a.link : built.has(a.slug) ? `LOCAL:/collection/${a.slug}/` : a.slug;
      const row = [a.title, a.artist, a.place, where, a.image];
      if (a.indoor) row.push(1);
      return " " + JSON.stringify(row);
    });
    return "[\n" + rows.join(",\n") + "\n]";
  });

  // The listing row for one artwork page, found by its slug.
  eleventyConfig.addFilter("artwork", (artworks, slug) => {
    const a = artworks.find(x => x.slug === slug);
    if (!a) throw new Error(`collection/works/${slug}.md has no matching line in _data/artworks.js`);
    return a;
  });

  // The other works in the same series, for "More from the series".
  eleventyConfig.addFilter("sameSeries", (artworks, art) =>
    art.series ? artworks.filter(x => x.series === art.series && x.slug !== art.slug) : []);

  // Every artwork file must name all of its label facts, so no page goes out half filled in.
  eleventyConfig.addFilter("required", (value, name, slug) => {
    if (value === undefined || value === null || value === "") throw new Error(`collection/works/${slug}.md is missing "${name}"`);
    return value;
  });

  // Where a listed artwork opens: its page here if it has one, its moaonline.org page if not.
  eleventyConfig.addFilter("artworkHref", (a, pages = []) =>
    a.link ? a.link : pages.some(p => p.page.fileSlug === a.slug) ? `/collection/${a.slug}/` : `https://moaonline.org/${a.slug}/`);

  // The search-engine description of an artwork (schema.org), from its label facts.
  eleventyConfig.addFilter("artworkLd", (art, place, f) => {
    const ld = { "@context": "https://schema.org", "@type": "VisualArtwork", name: art.title };
    if (art.artist) {
      ld.creator = { "@type": "Person", name: art.artist };
      if (f.artistBorn) ld.creator.birthDate = f.artistBorn;
      if (f.artistBirthplace) ld.creator.birthPlace = f.artistBirthplace;
    }
    ld.dateCreated = f.year;
    ld.artMedium = f.material;
    if (f.artform) ld.artform = f.artform;
    if (f.height) Object.assign(ld, { height: f.height, width: f.width, depth: f.depth });
    ld.image = "https://moaonline.org/wp-content/uploads/" + f.photo;
    if (art.series) ld.isPartOf = { "@type": "CreativeWorkSeries", name: art.series };
    ld.locationCreated = { "@type": "Place", name: place.name + ", Museum of Outdoor Arts" };
    if (place.address) ld.contentLocation = { "@type": "Place", name: place.name, address: place.address };
    return JSON.stringify(ld, null, 2).replace(/</g, "\\u003c");
  });

  return {
    dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
    htmlTemplateEngine: false,
    markdownTemplateEngine: false,
    templateFormats: ["html", "njk", "md"],
  };
}
