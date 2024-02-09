/** @type {import('next').NextConfig} */
module.exports = {
	async rewrites() {
		return [
			{
				source: '/api/:path*',
				destination: 'https://via.placeholder.com/:path*', // Пример для via.placeholder.com
			},
		]
	},
}
