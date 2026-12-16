const config = {
  poweredByHeader: false,
  async rewrites() {
    return process.env.NODE_ENV === 'development' ||
      process.env.LOCAL_PHP === '1'
      ? [
          {
            source: '/api/workbench.php',
            destination: 'http://127.0.0.1:8081/api/workbench.php',
          },
        ]
      : []
  },
}
export default config
