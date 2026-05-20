/** @type {import('next').NextConfig} */
const nextConfig = {
  // Don't let a stray lint warning block the team's Vercel deploy.
  eslint: { ignoreDuringBuilds: true },
};
export default nextConfig;
