import fs from "node:fs";

// Windows exFAT returns EISDIR instead of EINVAL when readlink() is called on regular files.
// Webpack/enhanced-resolve expects EINVAL for non-symlinks.
if (process.platform === "win32" && !globalThis.__bhReadlinkPatched) {
  globalThis.__bhReadlinkPatched = true;
  const origReadlink = fs.readlink.bind(fs);
  fs.readlink = function (path, options, callback) {
    const cb = typeof options === "function" ? options : callback;
    const opts = typeof options === "function" ? undefined : options;
    const wrappedCb = (err, linkString) => {
      if (err && err.code === "EISDIR") {
        err.code = "EINVAL";
      }
      cb(err, linkString);
    };
    return opts !== undefined
      ? origReadlink(path, opts, wrappedCb)
      : origReadlink(path, wrappedCb);
  };

  const origReadlinkSync = fs.readlinkSync.bind(fs);
  fs.readlinkSync = function (path, options) {
    try {
      return origReadlinkSync(path, options);
    } catch (err) {
      if (err && err.code === "EISDIR") {
        err.code = "EINVAL";
      }
      throw err;
    }
  };

  const origPromisesReadlink = fs.promises.readlink.bind(fs.promises);
  fs.promises.readlink = async function (path, options) {
    try {
      return await origPromisesReadlink(path, options);
    } catch (err) {
      if (err && err.code === "EISDIR") {
        err.code = "EINVAL";
      }
      throw err;
    }
  };
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.resolve.symlinks = false;
    return config;
  },
};

export default nextConfig;
