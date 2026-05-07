/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',      // This is the magic line for GitHub Pages
  images: {
    unoptimized: true,   // Required because GH Pages doesn't have an image server
  },
};

export default nextConfig;