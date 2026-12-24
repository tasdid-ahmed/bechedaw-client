import type { NextConfig } from "next";

// Stop the build when a setting is missing or malformed. Otherwise the build passes and the live site breaks.
const required = ["BETTER_AUTH_SECRET", "BETTER_AUTH_URL", "MONGODB_URI", "MONGODB_DB", "NEXT_PUBLIC_API_URL"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing environment variables: ${missing.join(", ")} (see .env.example)`);
}

// On Vercel both addresses must be https, which also catches local values pasted by mistake.
const originPattern = process.env.VERCEL ? /^https:\/\/[^/\s]+$/ : /^https?:\/\/[^/\s]+$/;
for (const name of ["BETTER_AUTH_URL", "NEXT_PUBLIC_API_URL"]) {
  if (!originPattern.test(process.env[name] ?? "")) {
    throw new Error(`${name} must be the site address only, like https://your-app.vercel.app (no path or trailing slash)`);
  }
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ibb.co" }],
  },
};

export default nextConfig;
