const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
const resolve = config.resolver.resolveRequest

config.resolver.resolveRequest = (context, name, platform) => {
  // Libraries hoisted by npm must still use Expo's React 19 renderer.
  if (name === 'react' || name === 'react/jsx-runtime' || name === 'react/jsx-dev-runtime') {
    return { type: 'sourceFile', filePath: require.resolve(name, { paths: [__dirname] }) }
  }
  return (resolve ?? context.resolveRequest)(context, name, platform)
}

module.exports = config
