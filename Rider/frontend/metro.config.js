const {
  getSentryExpoConfig
} = require("@sentry/react-native/metro");

const config = getSentryExpoConfig(__dirname);

// Exclude nested node_modules from transformation
config.resolver = {
  ...config.resolver,
  sourceExts: [...config.resolver.sourceExts, "cjs", "mjs"],
  blockList: [
    /.*\/node_modules\/.*\/node_modules\/react-native\/.*/,
    /.*\/node_modules\/expo\/node_modules\/.*/,
  ],
};

config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
  // Enable minification
  minifierConfig: {
    keep_classnames: false,
    keep_fnames: false,
    mangle: {
      keep_classnames: false,
      keep_fnames: false,
    },
  },
};

// Bundle optimization
config.serializer = {
  ...config.serializer,
  // Enable tree shaking
  createModuleIdFactory: () => {
    let nextId = 0;
    return (path) => {
      // Use shorter IDs for smaller bundle
      return nextId++;
    };
  },
};

module.exports = config;