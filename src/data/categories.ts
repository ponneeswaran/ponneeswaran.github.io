// Blog categories, in the order their pills appear on /blog/. Every post must pick one of these in
// its frontmatter (category: travel), or the build stops. To add a category, add a line here.
export const categories = {
  numismatics: { label: 'Numismatics' },
  travel: { label: 'Travel' },
  tech: { label: 'Tech' },
  // disclaimer: posts in this category open with the PostDisclaimer note.
  geopolitics: { label: 'Geopolitics', disclaimer: true },
} satisfies Record<string, { label: string; disclaimer?: boolean }>;

export type Category = keyof typeof categories;
export const categoryIds = Object.keys(categories) as [Category, ...Category[]];
export const needsDisclaimer = (c: Category) => 'disclaimer' in categories[c];
