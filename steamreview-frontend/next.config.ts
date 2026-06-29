import type { NextConfig } from "next";

const nextConfig = {
    async rewrites() {
        return [
            {
                // 브라우저가 /api/v1/users 등으로 요청하면
                source: '/api/:path*',
                // 백엔드 컨테이너의 8080번 포트로 주소를 몰래 바꿔서 전달해라!
                destination: 'http://backend:8080/api/:path*',
            },
        ];
    },
};

export default nextConfig;
