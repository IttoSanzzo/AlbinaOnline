import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	/* config options here */
	agentRules: false,
	turbopack: {
		root: __dirname,
	},
	experimental: {
		staticGenerationMaxConcurrency: 30,
		webpackBuildWorker: true,
		agentUpgrade: false,
	},
	images: {
		dangerouslyAllowSVG: true,
		qualities: [25, 50, 75, 90, 100],
		remotePatterns: [
			{
				protocol: "https",
				hostname: "www.google.com",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "lh3.googleusercontent.com",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "i.pinimg.com",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "youtu.be",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "www.notion.so",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "prod-files-secure.s3.us-west-2.amazonaws.com",
				pathname: "/**",
			},
			{
				protocol: "http",
				hostname: "127.0.0.1",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "avatars.githubusercontent.com",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "albinaapi.setsu.party",
				pathname: "/**",
			},
			{
				protocol: "http",
				hostname: "albinaapi.setsu.party",
				pathname: "/**",
			},
			{
				protocol: "http",
				hostname: "*.*.*.*",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "**",
				pathname: "/**",
			},
		],
	},
	allowedDevOrigins: ["localhost", "*.*.*.*", "albina.setsu.party"],
};

export default nextConfig;
