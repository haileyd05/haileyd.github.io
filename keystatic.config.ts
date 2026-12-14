import { config, fields, collection, singleton } from '@keystatic/core';

export default config({
  storage: import.meta.env.DEV
    ? { kind: 'local' }
    : {
        kind: 'github',
        repo: 'haileyd05/haileyd.github.io',
      },
  ui: {
    brand: {
      name: 'Hailey D. Portfolio',
    },
  },
  singletons: {
    homepage: singleton({
      label: 'Homepage',
      path: 'src/content/homepage',
      schema: {
        eyebrow: fields.text({
          label: 'Eyebrow',
          defaultValue: 'Hailey D. · 2027, USA',
          validation: { isRequired: true },
        }),
        heroTitleMain: fields.text({
          label: 'Hero Title (Main)',
          defaultValue: 'Speech-Language Pathology,',
          validation: { isRequired: true },
        }),
        heroTitleAccent: fields.text({
          label: 'Hero Title (Italic Olive Accent)',
          defaultValue: 'Clinical Practice & Human Communication.',
          validation: { isRequired: true },
        }),
        heroQuote: fields.text({
          label: 'Hero Floating Quote',
          defaultValue: 'Communication is connection. Connection is everything.',
          validation: { isRequired: true },
        }),
        introText: fields.text({
          label: 'Intro Text',
          multiline: true,
          validation: { isRequired: true },
        }),
        portraitImage: fields.image({
          label: 'Portrait Image',
          directory: 'public/images/profile',
          publicPath: '/images/profile/',
        }),
        portraitAlt: fields.text({
          label: 'Portrait Alt Text',
          defaultValue: 'Portrait of Hailey D.',
        }),
        resumePdf: fields.file({
          label: 'Resume PDF',
          directory: 'public/resume',
          publicPath: '/resume/',
        }),
        contactEmail: fields.text({
          label: 'Contact Email',
          defaultValue: 'hailey@haileyd.com',
          validation: { isRequired: true },
        }),
      },
    }),
  },
  collections: {
    education: collection({
      label: 'Education',
      path: 'src/content/education/*',
      slugField: 'degree',
      columns: ['degree', 'institution', 'period', 'order'],
      schema: {
        degree: fields.slug({
          name: {
            label: 'Degree',
            validation: { isRequired: true },
          },
        }),
        institution: fields.text({
          label: 'Institution',
          validation: { isRequired: true },
        }),
        location: fields.text({
          label: 'Location',
          validation: { isRequired: true },
        }),
        period: fields.text({
          label: 'Period',
          validation: { isRequired: true },
        }),
        highlights: fields.array(fields.text({ label: 'Highlight' }), {
          label: 'Highlights',
          itemLabel: (props) => props.value || 'Highlight',
        }),
        order: fields.integer({
          label: 'Order',
          defaultValue: 1,
          validation: { isRequired: true },
        }),
      },
    }),
    showcase: collection({
      label: 'Work & Projects',
      path: 'src/content/showcase/*',
      slugField: 'title',
      columns: ['title', 'category', 'period', 'order'],
      schema: {
        title: fields.slug({
          name: {
            label: 'Title',
            validation: { isRequired: true },
          },
        }),
        category: fields.select({
          label: 'Category',
          options: [
            { label: 'Work', value: 'work' },
            { label: 'Projects', value: 'projects' },
          ],
          defaultValue: 'work',
        }),
        role: fields.text({
          label: 'Role',
          validation: { isRequired: true },
        }),
        period: fields.text({
          label: 'Period',
          validation: { isRequired: true },
        }),
        summary: fields.text({
          label: 'Summary',
          multiline: true,
          validation: { isRequired: true },
        }),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tags',
          itemLabel: (props) => props.value || 'Tag',
        }),
        order: fields.integer({
          label: 'Order',
          defaultValue: 1,
          validation: { isRequired: true },
        }),
      },
    }),
    journal: collection({
      label: 'Learning Journal',
      path: 'src/content/journal/*',
      slugField: 'title',
      format: { contentField: 'content' },
      columns: ['title', 'tag', 'publishedAt'],
      schema: {
        title: fields.slug({
          name: {
            label: 'Title',
            validation: { isRequired: true },
          },
        }),
        publishedAt: fields.date({
          label: 'Published At',
          validation: { isRequired: true },
        }),
        tag: fields.text({
          label: 'Tag',
          validation: { isRequired: true },
        }),
        excerpt: fields.text({
          label: 'Excerpt',
          multiline: true,
          validation: { isRequired: true },
        }),
        coverImage: fields.image({
          label: 'Cover Image',
          directory: 'public/images/journal',
          publicPath: '/images/journal/',
        }),
        content: fields.markdoc({
          label: 'Content',
        }),
      },
    }),
  },
});
