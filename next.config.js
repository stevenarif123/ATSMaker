/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable static export for deployment as static files
  output: 'export',
  // Disable image optimization for static export
  images: {
    unoptimized: true,
  },
  // Set base path for deployment in subfolder (only for production)
  // For local development, access at http://localhost:3000/apps/atsmaker
  // For Hostinger deployment in /apps/atsmaker folder
  basePath: '/apps/atsmaker',
  // Ensure trailing slashes are handled correctly
  trailingSlash: false,
};

export default nextConfig;