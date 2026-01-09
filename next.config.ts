/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true // evita erro de otimização em modo exportado
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "10000mb"
    }
  }
};

module.exports = nextConfig;
