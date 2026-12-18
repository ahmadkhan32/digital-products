const port = Number(process.env.WARIS_PHP_LOCAL_PORT || '8081')
export const localPhpOrigin = 'http://127.0.0.1:' + (
  Number.isInteger(port) && port >= 1024 && port <= 65535 ? port : 8081
)
