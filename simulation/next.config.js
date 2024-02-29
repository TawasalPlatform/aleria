/** @type {import('next').NextConfig} */
module.exports = {
	async rewrites() {
		return [
			{
				source: '/api/:path*',
				destination: 'https://via.placeholder.com/:path*',
			},
			{
				source: '/api/:path*',
				destination: 'https://cdn.discordapp.com/attachments/:path*'
			}
		]
	},
}
