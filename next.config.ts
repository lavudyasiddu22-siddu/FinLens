import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer, webpack }) => {
    // Suppress "Critical dependency: the request of a dependency is an expression"
    config.module = {
      ...config.module,
      exprContextCritical: false,
      unknownContextCritical: false,
    };

    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        child_process: false,
        net: false,
        tls: false,
        crypto: false,
      };

      // Ignore node-specific modules that face-api tries to require
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^(@tensorflow\/tfjs-node|canvas|bufferutil|utf-8-validate)$/,
        })
      );
    }

    return config;
  },
};

export default nextConfig;
