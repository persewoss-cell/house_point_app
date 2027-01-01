// 📲 [앱 설치] 버튼 + 설치 방법 안내 팝업
// variant: "card"(로그인 첫 화면) · "ghost"(관리자 상단 바) · "sum"(가족 요약 카드)
import React, { useState } from "react";
import { useInstall, platformInfo } from "../lib/install.js";
import { Popup, useApp } from "./ui.jsx";

// 휴대폰 + 아래 화살표 아이콘
export function InstallIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="2.6" />
      <path d="M12 7.5v7" />
      <path d="M9 11.8l3 3 3-3" />
      <path d="M10.5 18.5h3" />
    </svg>
  );
}

function Step({ n, children }) {
  return (
    <div className="ins-step">
      <span className="ins-n">{n}</span>
      <div>{children}</div>
    </div>
  );
}

function InstallGuide({ open, onClose }) {
  const p = platformInfo();
  let body;
  if (p.inApp) {
    body = (
      <>
        <Step n="1">지금은 카카오톡·네이버 같은 앱 안의 브라우저라서 바로 설치가 안 돼요.</Step>
        <Step n="2">
          오른쪽 위(또는 아래) <b>⋮ / 공유</b> 메뉴에서 <b>다른 브라우저로 열기</b>를 눌러 <b>크롬</b>(아이폰은 <b>사파리</b>)으로 열어 주세요.
        </Step>
        <Step n="3">
          열린 화면에서 다시 <b>📲 앱 설치</b>를 눌러요.
        </Step>
      </>
    );
  } else if (p.ios) {
    body = (
      <>
        <Step n="1">
          <b>사파리</b>로 이 사이트를 열어요. (크롬 앱이라면 주소창 오른쪽 공유 버튼도 가능해요)
        </Step>
        <Step n="2">
          화면 아래(아이패드는 위) <b>공유 버튼</b> <span className="ins-key">⬆︎</span> 을 눌러요.
        </Step>
        <Step n="3">
          목록을 내려서 <b>홈 화면에 추가</b>를 누르고, 오른쪽 위 <b>추가</b>를 눌러요.
        </Step>
      </>
    );
  } else {
    body = (
      <>
        <Step n="1">
          <b>크롬</b>(또는 엣지·삼성인터넷)으로 이 사이트를 열어요.
        </Step>
        <Step n="2">
          {p.android ? (
            <>
              오른쪽 위 <span className="ins-key">⋮</span> 메뉴를 눌러요.
            </>
          ) : (
            <>
              주소창 오른쪽의 <b>설치 아이콘</b> <span className="ins-key">⊕</span> 을 누르거나, 오른쪽 위 <span className="ins-key">⋮</span> 메뉴를 눌러요.
            </>
          )}
        </Step>
        <Step n="3">
          <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>(PC는 <b>전송, 저장, 공유 → 페이지를 앱으로 설치</b>)를 누르고 <b>설치</b>를 눌러요.
        </Step>
      </>
    );
  }
  return (
    <Popup open={open} title="📲 앱 설치 방법" onClose={onClose}>
      <div className="ins-guide">
        <div className="ins-head">
          <img src="icons/icon-192.png" alt="" className="ins-icon" />
          <div>
            <div className="ins-title">우리집 포인트 통장</div>
            <div className="caption">설치하면 바탕화면·홈 화면 아이콘으로 바로 열 수 있어요.</div>
          </div>
        </div>
        {body}
      </div>
    </Popup>
  );
}

export default function InstallButton({ variant = "card" }) {
  const app = useApp();
  const ins = useInstall();
  const [guide, setGuide] = useState(false);
  if (ins.installed) return null; // 이미 앱으로 실행 중

  const onClick = async () => {
    const r = await ins.prompt();
    if (r === "unavailable") setGuide(true);
    else if (r === "accepted" && app) app.toast("앱 설치를 시작했어요! 홈 화면(바탕화면)을 확인해 보세요.", "📲");
  };

  let btn;
  if (variant === "ghost") {
    btn = (
      <button type="button" className="btn ghost install-ghost" onClick={onClick}>
        <InstallIcon size={17} /> 앱 설치
      </button>
    );
  } else if (variant === "sum") {
    btn = (
      <button type="button" className="sum-install" onClick={onClick}>
        <InstallIcon size={15} /> 앱 설치
      </button>
    );
  } else {
    btn = (
      <button type="button" className="install-card" onClick={onClick}>
        <span className="install-card-ic">
          <InstallIcon size={22} />
        </span>
        <span className="install-card-txt">
          <b>앱 설치</b>
          <small>홈 화면에서 앱처럼 바로 열어요</small>
        </span>
        <span className="install-card-go">›</span>
      </button>
    );
  }
  return (
    <>
      {btn}
      <InstallGuide open={guide} onClose={() => setGuide(false)} />
    </>
  );
}
