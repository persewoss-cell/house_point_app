// 📲 앱 설치 (PWA)
// - 크롬/엣지/삼성인터넷: 브라우저가 주는 '설치' 창(beforeinstallprompt)을 잡아 두었다가 버튼을 누르면 띄움
// - 아이폰/아이패드(사파리) 등 설치 창이 없는 곳: 설치 방법 안내
// - 이미 앱으로 실행 중이면 버튼을 숨김
import { useEffect, useState } from "react";

let deferred = null;
let installedNow = false;
const listeners = new Set();
const notify = () => listeners.forEach((f) => f());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // 브라우저 기본 안내 대신 우리 버튼으로
    deferred = e;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installedNow = true;
    notify();
  });
}

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

function isStandalone() {
  try {
    return window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: window-controls-overlay)").matches || window.navigator.standalone === true;
  } catch {
    return false;
  }
}

export function platformInfo() {
  const ua = navigator.userAgent || "";
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const inApp = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua);
  const android = /Android/i.test(ua);
  const samsung = /SamsungBrowser/i.test(ua);
  const chromeLike = /Chrome|CriOS|Edg/i.test(ua) && !samsung;
  return { ios, inApp, android, samsung, chromeLike };
}

export function useInstall() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    listeners.add(f);
    let mq;
    try {
      mq = window.matchMedia("(display-mode: standalone)");
      mq.addEventListener("change", f);
    } catch {
      /* 오래된 브라우저 */
    }
    return () => {
      listeners.delete(f);
      if (mq) mq.removeEventListener("change", f);
    };
  }, []);
  const installed = installedNow || isStandalone();
  return {
    installed,
    canPrompt: !!deferred,
    // 설치 창을 띄움. 결과: "accepted" | "dismissed" | "unavailable"(설치 창이 없어 안내가 필요)
    async prompt() {
      if (!deferred) return "unavailable";
      const ev = deferred;
      deferred = null;
      ev.prompt();
      const choice = await ev.userChoice.catch(() => ({ outcome: "dismissed" }));
      notify();
      return choice && choice.outcome === "accepted" ? "accepted" : "dismissed";
    },
  };
}
