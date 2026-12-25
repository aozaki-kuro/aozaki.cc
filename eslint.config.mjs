import antfu from '@antfu/eslint-config'

export default antfu({
  typescript: false,
  test: false,
  react: false,
  ignores: ['**/.wrangler/**'],
  formatters: {
    css: true,
    html: true,
  },
})
