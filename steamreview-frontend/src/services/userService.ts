import {apiFetch, getAuthHeaders} from "@/src/services/api";

const BASE_URL = typeof window === 'undefined'
  ? (process.env.SERVER_API_URL || 'http://localhost:8080')                // 🚨 서버 사이드용 내부망 주소
  : (process.env.NEXT_PUBLIC_API_URL || "");          // 🚨 브라우저용 프록시 상대 경로

// 회원가입
export async function signup(userId: string, password: string, name: string, email: string) {
    return apiFetch(`${BASE_URL}/api/users/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, password, name, email })
    });
}

// 로그인
export async function login(userId: string, password: string) {
    return apiFetch(`${BASE_URL}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, password })
    });
}

// 내 정보 조회
export async function getMyInfo(token: string) {
    return apiFetch(`${BASE_URL}/api/users/me`, {
        method: 'GET',
        headers: getAuthHeaders(token)
    });
}

// 회원 정보 수정
export async function updateUserName(name: string, token: string) {
    return apiFetch(`${BASE_URL}/api/users/me/name`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ name })
    });
}

// 비밀번호 수정
export async function updatePassword(currentPassword: string, newPassword: string, token: string) {
    return apiFetch(`${BASE_URL}/api/users/me/password`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ currentPassword, newPassword })
    });
}

//이메일 수정
export async function updateEmail(email: string, token: string){
    return  apiFetch(`${BASE_URL}/api/users/me/email`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email })
    });
}

// 회원 정보 삭제
export async function deleteUser(token: string) {
    return apiFetch(`${BASE_URL}/api/users/me`, {
        method: 'DELETE',
        headers: { "Authorization": `Bearer ${token}` }
    });
}

// 로그아웃
export async function logout(token: string) {
    return apiFetch(`${BASE_URL}/api/users/logout`, {
        method: 'POST',
        headers: { "Authorization": `Bearer ${token}` }
    });
}

// 아이디 중복 체크
export async function checkUserIdDuplication(userId: string): Promise<boolean> {
    return apiFetch(`${BASE_URL}/api/users/check-id?userId=${userId}`);
}

// 이메일 인증번호 발송 (메일 본문은 백엔드가 생성하므로 수신자 이름만 전달)
export async function sendVerificationCode(email: string, name: string): Promise<void> {
    return apiFetch(`${BASE_URL}/api/users/send-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
    });
}

// 이메일 인증 확인
export async function verifyEmailCode(email: string, code: string): Promise<boolean> {
    const res = await apiFetch(`${BASE_URL}/api/users/verify-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code })
    });
    return res?.success === true;
}