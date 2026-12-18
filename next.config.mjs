import { localPhpOrigin } from './lib/local-php.mjs'

const config = {
  poweredByHeader: false,
  async rewrites() {
    return process.env.NODE_ENV === 'development' ||
      process.env.LOCAL_PHP === '1'
      ? [
          {
            source: '/api/workbench.php',
            destination: localPhpOrigin + '/api/workbench.php',
          },
        ]
      : []
  },
}
export default config
