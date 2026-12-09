const nextConfig = {
  serverExternalPackages: ['better-sqlite3'],

  devIndicators: false,

  sassOptions: {
    // obejście błędu Next.js 16 na Windowsie (importy Bootstrapa w Sass)
    loadPaths: ['./node_modules/bootstrap/scss/'],
    quietDeps: true,
    silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
  },
};

export default nextConfig;
