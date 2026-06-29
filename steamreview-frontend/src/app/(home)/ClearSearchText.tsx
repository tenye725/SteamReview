"use client";

import { useEffect } from "react";

export default function ClearSearchText() {
  useEffect(() => {
    // 브라우저에 최초 접속/새로고침 시 딱 1회만 실행됨
    localStorage.removeItem("searchText");
  }, []); // 의존성 배열을 비워두는 것이 핵심!

  return null;
}