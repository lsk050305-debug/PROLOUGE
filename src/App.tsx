import React, { useState, useEffect } from "react";
import * as Lucide from "lucide-react";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc } from "firebase/firestore";

// --- [1. 디자인 엔진 및 마루부리 폰트 완벽 고정] ---
if (typeof document !== "undefined") {
  if (!document.getElementById("tailwind-cdn")) {
    const tailwindScript = document.createElement("script");
    tailwindScript.id = "tailwind-cdn";
    tailwindScript.src = "https://cdn.tailwindcss.com";
    document.head.appendChild(tailwindScript);
  }

  if (!document.getElementById("custom-fonts")) {
    const styleTag = document.createElement("style");
    styleTag.id = "custom-fonts";
    styleTag.innerHTML = `
      @import url('https://hangeul.pstatic.net/hangeul_static/css/maru-buri.css');
      @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
      
      /* 전체 기본 폰트를 마루부리로 강력하게 고정 */
      * { font-family: 'MaruBuri', serif; }
      
      :root { --font-serif: 'MaruBuri', serif; --font-sans: 'Pretendard', sans-serif; }
      body { background-color: #FAFAFA; margin: 0; padding: 0; overflow-x: hidden; }
      
      /* 포인트로 사용할 때만 프리텐다드 적용 */
      .font-sans { font-family: var(--font-sans) !important; }
      .font-serif { font-family: var(--font-serif) !important; }
      
      html { scroll-behavior: smooth; }
      .shadow-3xl { box-shadow: 0 35px 60px -15px rgba(0, 0, 0, 0.1); }
      .toast-animate { animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      @keyframes slideDown { from { transform: translateY(-100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      
      input[type=range] { -webkit-appearance: none; width: 100%; background: transparent; }
      input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; height: 18px; width: 18px; border-radius: 50%; background: #1A237E; cursor: pointer; margin-top: -7px; box-shadow: 0 2px 4px rgba(0,0,0,0.2); }
      input[type=range]::-webkit-slider-runnable-track { width: 100%; height: 4px; cursor: pointer; background: #E5E7EB; border-radius: 2px; }
    `;
    document.head.appendChild(styleTag);
  }
}

// --- [2. Firebase 설정] ---

const firebaseConfig = {
  apiKey: "AIzaSyARE1yDAAs7wHA1FDpiHtAjZj_rRKavj2s",
  authDomain: "meeting-859d1.firebaseapp.com",
  projectId: "meeting-859d1",
  storageBucket: "meeting-859d1.firebasestorage.app",
  messagingSenderId: "599763469087",
  appId: "1:599763469087:web:85076a1538777520a7a62a",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- [3. 실전용 클린 데이터베이스 설정] ---
// 이벤트(모임) 정보는 유지합니다.
const INITIAL_EVENTS = [
  {
    id: "e1",
    region: "서울",
    title: "청담 프라이빗 라운지",
    feature: "전문직/대기업 위주, 와인 페어링",
    date: "2026. 03. 14 (토)",
    time: "19:00",
    price: 80000,
    capacityMale: 5,
    capacityFemale: 5,
    img: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800",
    ageNoLimit: false,
    minYear: 1990,
    maxYear: 1998,
  },
  {
    id: "e2",
    region: "서울",
    title: "한남 오스테리아",
    feature: "프라이빗 룸, 칵테일 제공",
    date: "2026. 03. 21 (토)",
    time: "18:00",
    price: 85000,
    capacityMale: 4,
    capacityFemale: 4,
    img: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&q=80&w=800",
    ageNoLimit: true,
    minYear: null,
    maxYear: null,
  },
  {
    id: "e3",
    region: "경기",
    title: "판교 루프탑 와인바",
    feature: "IT/개발자 다수 참여, 루프탑 야경",
    date: "2026. 03. 28 (토)",
    time: "19:00",
    price: 75000,
    capacityMale: 6,
    capacityFemale: 6,
    img: "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?auto=format&fit=crop&q=80&w=800",
    ageNoLimit: false,
    minYear: 1992,
    maxYear: 1999,
  },
];

// 가짜 계정 삭제 완료 (관리자 1명만 존재)
const INITIAL_USERS = [
  {
    id: "a1",
    email: "admin@test.com",
    password: "admin",
    role: "Admin",
    name: "마스터 관리자",
    joinDate: Date.now(),
    coupons: [],
  },
];

// 실전 오픈을 위해 가짜 신청 내역 모두 비움 (0건부터 시작)
const INITIAL_APPLICATIONS: any[] = [];

// 후기는 마케팅용이므로 유지
const INITIAL_REVIEWS = [
  {
    id: "r1",
    text: "정말 프라이빗하고 매너 좋은 분들만 모여 있어서 놀랐어요. 확실한 검증 시스템 덕분에 안심하고 대화할 수 있었습니다.",
    author: "20대 후반 / 전문직 여성",
  },
  {
    id: "r2",
    text: "지인 매칭 방지 기능이 신의 한 수입니다. 회사 사람 마주칠까봐 걱정했는데 마음 편히 좋은 시간 보냈습니다.",
    author: "30대 초반 / 대기업 남성",
  },
  {
    id: "r3",
    text: "행사 끝나고 받은 오각형 레이더 차트 리포트가 너무 신선했어요! 객관적인 제 매력을 알 수 있어서 좋았습니다.",
    author: "30대 중반 / IT 기획자",
  },
];

const KEYWORD_OPTIONS = [
  "다정함",
  "리더십",
  "센스쟁이",
  "진지함",
  "경청",
  "패션감각",
  "유머러스",
  "지적임",
  "배려심",
  "긍정적",
  "차분함",
  "자신감",
  "솔직함",
  "세심함",
  "활발함",
  "예의바름",
  "사려깊은질문",
  "밝은에너지",
  "경청을잘해요",
  "목소리가 좋아요",
];

const JOB_CATEGORIES = [
  "전문직",
  "대기업",
  "공공기관/공기업",
  "교육/연구",
  "의료/보건",
  "예술/디자인",
  "IT/개발",
  "금융/컨설팅",
  "자영업/사업",
  "기타",
];

export default function App() {
  const [currentView, setCurrentView] = useState("landing");
  const [myPageView, setMyPageView] = useState("main");
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "" });
  const [policyModal, setPolicyModal] = useState({ visible: false, type: "" });

  const [eventsDb, setEventsDb] = useState(INITIAL_EVENTS);
  const [usersDb, setUsersDb] = useState(INITIAL_USERS);
  const [applicationsDb, setApplicationsDb] =
    useState<any[]>(INITIAL_APPLICATIONS);
  const [reviewsDb, setReviewsDb] = useState(INITIAL_REVIEWS);

  const [heroImgUrl, setHeroImgUrl] = useState(
    "https://images.unsplash.com/photo-1556761175-5973dc0f32b7?auto=format&fit=crop&q=80&w=2000"
  );
  const [aboutImgUrl, setAboutImgUrl] = useState(
    "https://images.unsplash.com/photo-1507676184212-d0330a15233c?auto=format&fit=crop&q=80&w=800"
  );

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [releasedReports, setReleasedReports] = useState<any>({});

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    email: "",
    password: "",
    name: "",
    contact: "",
    gender: "",
  });
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  const initialApplyForm = {
    name: "",
    gender: "",
    contact: "",
    birthYear: "",
    height: "",
    weight: "",
    mbti: "",
    hobby: "",
    drink: "와인",
    jobCategory: "대기업",
    jobName: "",
    avoidWorkplace: "",
    companionName: "",
    refundAccount: "",
  };
  const [applyForm, setApplyForm] = useState(initialApplyForm);
  const [appliedCoupons, setAppliedCoupons] = useState<any>({});
  const [agreements, setAgreements] = useState({ photo: false, refund: false });

  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    type: "서비스 이용 문의",
    title: "",
    content: "",
  });

  // Admin States
  const [adminEventFilter, setAdminEventFilter] = useState("all");
  const [adminTab, setAdminTab] = useState("applications");
  const [couponModal, setCouponModal] = useState({
    visible: false,
    userId: "",
    amount: 10000,
  });
  const [detailModal, setDetailModal] = useState<any>({
    visible: false,
    app: null,
  });
  const [eventModal, setEventModal] = useState(false);
  const [newEventForm, setNewEventForm] = useState({
    region: "서울",
    title: "",
    feature: "",
    date: "",
    time: "",
    price: 80000,
    capacityMale: 5,
    capacityFemale: 5,
    img: "",
    ageNoLimit: true,
    minYear: 1990,
    maxYear: 2000,
  });
  const [matchAdminModal, setMatchAdminModal] = useState<any>({
    visible: false,
    eventId: null,
  });
  const [newReviewForm, setNewReviewForm] = useState({ text: "", author: "" });
  const [memberAdminModal, setMemberAdminModal] = useState<any>({
    visible: false,
    user: null,
  });
  const [adminMemoInput, setAdminMemoInput] = useState("");

  // MyPage States
  const [activeTab, setActiveTab] = useState<any>(1);
  const [recordData, setRecordData] = useState<any>({
    1: {
      scores: {
        대화매너: 5,
        "외모/스타일": 5,
        "유머/위트": 5,
        "직업/비전": 5,
        "공감/적극성": 5,
      },
      keywords: [],
      memo: "",
    },
    2: {
      scores: {
        대화매너: 5,
        "외모/스타일": 5,
        "유머/위트": 5,
        "직업/비전": 5,
        "공감/적극성": 5,
      },
      keywords: [],
      memo: "",
    },
    3: {
      scores: {
        대화매너: 5,
        "외모/스타일": 5,
        "유머/위트": 5,
        "직업/비전": 5,
        "공감/적극성": 5,
      },
      keywords: [],
      memo: "",
    },
  });
  const [voteData, setVoteData] = useState({
    first: "",
    second: "",
    third: "",
    none: false,
  });
  const [eventReview, setEventReview] = useState("");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const showToast = (message: string) => {
    setToast({ visible: true, message });
    setTimeout(() => setToast({ visible: false, message: "" }), 3000);
  };

  const scrollToSection = (id: string) => {
    if (currentView !== "landing" && currentView !== "event_detail") {
      setCurrentView("landing");
      setTimeout(
        () =>
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
        100
      );
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView("landing");
    window.scrollTo(0, 0);
  };

  const getEnrichedApplications = () => {
    let enriched = applicationsDb.map((app) => {
      const user = usersDb.find((u) => u.id === app.userId);
      const event = eventsDb.find((e) => e.id === app.eventId);
      return {
        ...app,
        email: user?.email,
        coupons: user?.coupons || [],
        conflict: null,
        eventRegion: event?.region,
      };
    });

    eventsDb.forEach((evt) => {
      let evtApps = enriched
        .filter((a) => a.eventId === evt.id)
        .sort((a: any, b: any) => a.timestamp - b.timestamp);
      for (let i = 0; i < evtApps.length; i++) {
        for (let j = 0; j < i; j++) {
          const curr = evtApps[i];
          const prev = evtApps[j];
          if (
            (curr.avoidWorkplace &&
              prev.jobName &&
              prev.jobName.includes(curr.avoidWorkplace)) ||
            (prev.avoidWorkplace &&
              curr.jobName &&
              curr.jobName.includes(prev.avoidWorkplace)) ||
            (curr.companionName &&
              prev.name &&
              prev.name === curr.companionName)
          ) {
            curr.conflict = `리스크 감지: ${prev.name}(${prev.jobName}) 님과 충돌`;
          }
        }
      }
    });

    if (adminEventFilter !== "all") {
      enriched = enriched.filter((app) => app.eventId === adminEventFilter);
    }

    return enriched.sort((a: any, b: any) => b.timestamp - a.timestamp);
  };

  const renderToastMessage = () => {
    if (!toast.visible) return null;
    return (
      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] toast-animate">
        <div className="bg-black/90 text-white px-8 py-4 shadow-xl flex items-center gap-3 whitespace-nowrap">
          <Lucide.AlertCircle size={16} className="text-white/70" />
          <span className="text-sm font-light tracking-widest">
            {toast.message}
          </span>
        </div>
      </div>
    );
  };

  const renderPolicyModals = () => {
    if (!policyModal.visible) return null;
    let title = "";
    let content = null;

    if (policyModal.type === "privacy") {
      title = "개인정보 처리방침";
      content = (
        <div className="text-sm text-gray-700 leading-relaxed space-y-4 font-sans">
          <p>
            <strong>제1조 (개인정보의 처리 목적)</strong>
            <br />
            [프롤로그]는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고
            있는 개인정보는 목적 이외의 용도로는 이용되지 않으며, 이용 목적 변경
            시 별도의 동의를 받습니다.
            <br />- 홈페이지 회원 가입 및 관리: 회원 의사 확인, 마이페이지 제공,
            부정이용 방지
            <br />- 참가 신청 및 운영: 신청 접수 및 승인 심사, 결과 문자(SMS)
            안내, 본인 확인
            <br />- 고객 상담(CS): 문의 접수 및 처리 결과 안내
          </p>
          <p>
            <strong>제2조 (처리하는 개인정보 항목)</strong>
            <br />- 필수 항목: 이름, 연락처, 이메일, 비밀번호, 연령대, 성별
            <br />- 자동 수집 항목: 서비스 이용 기록, 접속 로그, IP 등
          </p>
          <p>
            <strong>제3조 (개인정보 처리 및 보유 기간)</strong>
            <br />- 회원 관리: 홈페이지 탈퇴 시까지 (노쇼 방지를 위해 탈퇴 후
            30일 보관 후 파기)
            <br />- 참가 신청 정보: 행사 종료 및 정산 완료 후 30일 이내 파기
          </p>
        </div>
      );
    } else if (policyModal.type === "photo") {
      title = "촬영 약관 동의";
      content = (
        <div className="text-sm text-gray-700 leading-relaxed space-y-4 font-sans">
          <p>
            <strong>1. 촬영 약관 (운영 및 작업 기준)</strong>
          </p>
          <p>
            - <strong>예약금 및 계약 성립:</strong> 24시간 이내에 참가비가
            입금되어야 예약(참가)이 확정됩니다.
          </p>
          <p>
            - <strong>데이터 보관 기간:</strong> 최종 작업물(리포트/스케치 등)
            발송 후, 원본 및 보정본 데이터는 30일간 보관 후 영구 삭제됩니다.
          </p>
          <p>
            - <strong>포트폴리오 활용 동의 (저작권/초상권):</strong> 촬영된
            결과물의 저작권은 프롤로그 측에 있으며, 홈페이지나 SNS 마케팅용으로
            활용될 수 있습니다.
            <br />
            (원치 않으실 경우 행사 당일 특이사항에 적어주시거나 현장 스텝에게
            말씀해주세요. 꼼꼼히 모자이크 처리할 예정입니다.)
          </p>
        </div>
      );
    } else if (policyModal.type === "refund") {
      title = "환불 및 취소 규정";
      content = (
        <div className="text-sm text-gray-700 leading-relaxed space-y-4 font-sans">
          <p>
            <strong>기간별 환불 규정</strong>
          </p>
          <p>
            - <strong>행사일 기준 14일 전 취소:</strong> 예약금 100% 환불
          </p>
          <p>
            - <strong>행사일 기준 14일 전 ~ 당일 취소 및 노쇼:</strong> 예약금
            환불 불가
          </p>
          <p>
            - <strong>일정 변경:</strong> 일정 변경은 행사 7일 전까지 1회에 한해
            가능합니다.
          </p>
          <p>
            - <strong>천재지변 및 귀책사유:</strong> 우천이나 천재지변 시 대처
            방안(일정 연기 또는 환불)이 적용되며, 프롤로그 측의 문제로 행사가
            취소될 경우 전액 환불 처리됩니다.
          </p>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200] p-4">
        <div className="bg-white max-w-lg w-full shadow-2xl flex flex-col max-h-[80vh]">
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <h3 className="font-bold text-lg font-serif">{title}</h3>
            <button
              onClick={() => setPolicyModal({ visible: false, type: "" })}
              className="text-gray-500 hover:text-black"
            >
              <Lucide.X size={20} />
            </button>
          </div>
          <div className="p-6 overflow-y-auto bg-gray-50">{content}</div>
          <div className="p-4 border-t border-gray-200 text-right">
            <button
              onClick={() => setPolicyModal({ visible: false, type: "" })}
              className="px-6 py-2 bg-black text-white text-sm font-bold hover:bg-gray-800"
            >
              확인
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderHeader = () => (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled || !["landing", "login", "signup"].includes(currentView)
          ? "bg-white/95 backdrop-blur-md border-b border-gray-100 py-4 text-black shadow-sm"
          : "bg-transparent py-6 text-white"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div
          className="text-2xl font-bold tracking-widest cursor-pointer"
          onClick={() => {
            setCurrentView("landing");
            window.scrollTo(0, 0);
          }}
        >
          PROLOGUE
        </div>

        <nav className="hidden md:flex space-x-12 text-sm tracking-widest font-light font-sans uppercase">
          <button
            onClick={() => scrollToSection("about")}
            className="hover:opacity-60 transition"
          >
            About
          </button>
          <button
            onClick={() => scrollToSection("process")}
            className="hover:opacity-60 transition"
          >
            Process
          </button>
          <button
            onClick={() => scrollToSection("apply")}
            className="hover:opacity-60 transition"
          >
            Apply
          </button>
          <button
            onClick={() => scrollToSection("reviews")}
            className="hover:opacity-60 transition"
          >
            Reviews
          </button>
          <button
            onClick={() => {
              setCurrentView("notice");
              window.scrollTo(0, 0);
            }}
            className="hover:opacity-60 transition"
          >
            Notice
          </button>
        </nav>

        <div className="flex space-x-6 text-sm tracking-widest font-light items-center font-sans uppercase">
          {!currentUser ? (
            <>
              <button
                onClick={() => setCurrentView("login")}
                className="hover:opacity-60 transition"
              >
                LOGIN
              </button>
              <button
                onClick={() => setCurrentView("signup")}
                className="border border-current px-4 py-2 hover:bg-black hover:text-white transition"
              >
                SIGN UP
              </button>
            </>
          ) : (
            <>
              {currentUser.role === "User" && (
                <button
                  onClick={() => {
                    setCurrentView("mypage");
                    setMyPageView("main");
                  }}
                  className="hover:opacity-60 transition font-medium"
                >
                  MY PAGE
                </button>
              )}
              {currentUser.role === "Admin" && (
                <button
                  onClick={() => setCurrentView("admin")}
                  className="hover:opacity-60 transition font-medium text-red-600"
                >
                  ADMIN
                </button>
              )}
              <button
                onClick={handleLogout}
                className="hover:opacity-60 transition flex items-center gap-1 text-xs"
              >
                <Lucide.LogOut size={14} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );

  const renderNoticeView = () => {
    const handleInquirySubmit = (e: any) => {
      e.preventDefault();
      showToast("문의가 접수되었습니다. 담당자가 확인 후 답변 드리겠습니다.");
      setInquiryForm({ type: "서비스 이용 문의", title: "", content: "" });
      setShowInquiry(false);
    };

    return (
      <div className="pt-32 pb-24 px-6 max-w-4xl mx-auto min-h-screen">
        <div className="flex justify-between items-end mb-12 border-b border-black pb-6">
          <h1 className="text-4xl font-bold">Notice & FAQ</h1>
          <button
            onClick={() => setShowInquiry(!showInquiry)}
            className="flex items-center gap-2 text-sm border border-gray-300 px-4 py-2 hover:border-black hover:bg-black hover:text-white transition font-sans font-bold"
          >
            <Lucide.MessageSquare size={16} />
            {showInquiry ? "목록으로 돌아가기" : "1:1 문의하기"}
          </button>
        </div>

        {showInquiry ? (
          <div className="bg-white border border-gray-200 p-8 shadow-sm font-sans animate-fade-in">
            <h3 className="text-xl font-bold mb-6 border-b border-gray-200 pb-3">
              1:1 문의 작성
            </h3>
            <form onSubmit={handleInquirySubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  문의 유형
                </label>
                <select
                  value={inquiryForm.type}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, type: e.target.value })
                  }
                  className="w-full border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:border-black bg-transparent"
                >
                  <option>서비스 이용 문의</option>
                  <option>결제 및 환불 문의</option>
                  <option>계정 및 정보 수정</option>
                  <option>기타</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  제목
                </label>
                <input
                  type="text"
                  required
                  value={inquiryForm.title}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, title: e.target.value })
                  }
                  className="w-full border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:border-black bg-transparent"
                  placeholder="문의 제목을 입력해주세요"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-2">
                  내용
                </label>
                <textarea
                  required
                  value={inquiryForm.content}
                  onChange={(e) =>
                    setInquiryForm({ ...inquiryForm, content: e.target.value })
                  }
                  className="w-full border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:border-black bg-transparent h-40 resize-none"
                  placeholder="문의하실 내용을 상세히 적어주세요."
                />
              </div>
              <button
                type="submit"
                className="w-full bg-black text-white py-4 font-bold tracking-widest hover:bg-gray-800 transition"
              >
                문의 접수하기
              </button>
            </form>
          </div>
        ) : (
          <div className="border-b border-gray-200 animate-fade-in">
            <div className="py-6 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-50 px-2 transition">
              <span className="font-bold text-gray-800">
                [안내] 프롤로그 정식 런칭 및 운영 정책 안내
              </span>
              <span className="text-sm text-gray-500 font-sans">
                2026.03.01
              </span>
            </div>
            <div className="py-6 border-b border-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-50 px-2 transition">
              <span className="font-bold text-gray-800">
                [필독] 취소 및 환불, 노쇼 페널티 규정
              </span>
              <span className="text-sm text-gray-500 font-sans">
                2026.03.01
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderLoginView = () => {
    const onSubmit = (e: any) => {
      e.preventDefault();
      const user = usersDb.find(
        (u) => u.email === loginForm.email && u.password === loginForm.password
      );
      if (user) {
        setCurrentUser(user);
        if (user.role === "Admin") setCurrentView("admin");
        else setCurrentView("landing");
        window.scrollTo(0, 0);
        showToast(`${user.name}님, 환영합니다.`);
      } else {
        showToast("이메일 또는 비밀번호가 일치하지 않습니다.");
      }
    };

    return (
      <div className="flex min-h-screen bg-white animate-fade-in">
        <div className="hidden md:block w-1/2 relative bg-black">
          <img
            src={heroImgUrl}
            alt="Editorial"
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60" />
          <div className="absolute bottom-20 left-20 text-white">
            <h2 className="text-4xl mb-4 leading-snug">
              The Private
              <br />
              Overture
            </h2>
            <p className="font-light tracking-widest text-sm text-gray-300">
              직장인 프리미엄 로테이션 소개팅
            </p>
          </div>
        </div>
        <div className="w-full md:w-1/2 flex items-center justify-center px-8 sm:px-16 lg:px-24">
          <div className="w-full max-w-md">
            <h1 className="text-4xl mb-2 font-bold">Sign In</h1>
            <p className="text-gray-500 font-light text-sm tracking-widest mb-12">
              프롤로그 멤버스 로그인
            </p>
            <form onSubmit={onSubmit} className="space-y-8 font-sans">
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, email: e.target.value })
                }
                className="w-full border-b border-gray-300 py-3 text-sm focus:outline-none focus:border-black bg-transparent"
                placeholder="이메일 (ID)"
                required
              />
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm({ ...loginForm, password: e.target.value })
                }
                className="w-full border-b border-gray-300 py-3 text-sm focus:outline-none focus:border-black bg-transparent"
                placeholder="비밀번호"
                required
              />

              <button
                type="submit"
                className="w-full bg-black text-white py-5 tracking-widest text-sm hover:bg-gray-800 transition mt-8"
              >
                로그인
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  };

  const renderSignupView = () => {
    const handleSignup = (e: any) => {
      e.preventDefault();
      if (!privacyAgreed) {
        showToast("개인정보 처리방침에 동의하셔야 가입이 가능합니다.");
        return;
      }
      const newUser = {
        id: `u${Date.now()}`,
        role: "User",
        coupons: [],
        ...signupForm,
        lastCertDate: null,
        joinDate: Date.now(),
        adminMemo: "",
        requirePasswordChange: false,
      };
      setUsersDb([...usersDb, newUser]);
      setCurrentUser(newUser);
      showToast(`${signupForm.name}님, 프롤로그 가입을 환영합니다.`);
      setCurrentView("landing");
      setTimeout(
        () =>
          document
            .getElementById("apply")
            ?.scrollIntoView({ behavior: "smooth" }),
        100
      );
    };

    return (
      <div className="pt-32 pb-32 px-6 max-w-2xl mx-auto min-h-screen animate-fade-in">
        <div className="text-center mb-16">
          <p className="text-xs text-gray-500 tracking-widest mb-4 font-sans uppercase">
            Membership Application
          </p>
          <h1 className="text-4xl mb-6 font-bold">프롤로그 멤버십 가입</h1>
          <div className="w-12 h-px bg-black mx-auto mb-6" />
          <p className="text-gray-500 font-light text-sm leading-relaxed">
            프롤로그는 신뢰할 수 있는 소셜 네트워킹을 지향합니다.
          </p>
        </div>
        <form onSubmit={handleSignup} className="space-y-10 font-sans">
          <div className="space-y-2">
            <label className="block text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              Email (ID)
            </label>
            <input
              type="email"
              required
              value={signupForm.email}
              onChange={(e) =>
                setSignupForm({ ...signupForm, email: e.target.value })
              }
              className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black bg-transparent text-lg font-light"
              placeholder="자주 쓰는 이메일"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              Password
            </label>
            <input
              type="password"
              required
              value={signupForm.password}
              onChange={(e) =>
                setSignupForm({ ...signupForm, password: e.target.value })
              }
              className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black bg-transparent text-lg font-light"
              placeholder="비밀번호"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-2">
              <label className="block text-[11px] font-bold tracking-widest text-gray-400 uppercase">
                Name
              </label>
              <input
                type="text"
                required
                value={signupForm.name}
                onChange={(e) =>
                  setSignupForm({ ...signupForm, name: e.target.value })
                }
                className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black bg-transparent text-lg font-light"
                placeholder="실명"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[11px] font-bold tracking-widest text-gray-400 uppercase">
                Contact
              </label>
              <input
                type="tel"
                required
                value={signupForm.contact}
                onChange={(e) =>
                  setSignupForm({ ...signupForm, contact: e.target.value })
                }
                className="w-full border-b border-gray-300 py-3 focus:outline-none focus:border-black bg-transparent text-lg font-light"
                placeholder="010-0000-0000"
              />
            </div>
          </div>
          <div className="space-y-4 pt-4">
            <label className="block text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              Gender
            </label>
            <div className="flex gap-4">
              <label
                className={`flex-1 text-center py-4 border cursor-pointer transition ${
                  signupForm.gender === "male"
                    ? "border-black bg-black text-white"
                    : "border-gray-200 text-gray-500"
                }`}
              >
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  className="hidden"
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, gender: e.target.value })
                  }
                  required
                />
                <span className="tracking-widest text-sm">남성 (Male)</span>
              </label>
              <label
                className={`flex-1 text-center py-4 border cursor-pointer transition ${
                  signupForm.gender === "female"
                    ? "border-black bg-black text-white"
                    : "border-gray-200 text-gray-500"
                }`}
              >
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  className="hidden"
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, gender: e.target.value })
                  }
                  required
                />
                <span className="tracking-widest text-sm">여성 (Female)</span>
              </label>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-200 flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={privacyAgreed}
                onChange={(e) => setPrivacyAgreed(e.target.checked)}
                className="w-4 h-4 accent-black"
              />
              <span className="text-gray-700">
                개인정보 처리방침 동의 (필수)
              </span>
            </label>
            <button
              type="button"
              onClick={() => setPolicyModal({ visible: true, type: "privacy" })}
              className="text-gray-400 underline hover:text-black"
            >
              자세히 보기
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white py-6 tracking-widest text-sm hover:bg-gray-800 transition mt-6"
          >
            가입 완료하기
          </button>
        </form>
      </div>
    );
  };

  const renderLandingPage = () => {
    const handleApplyClick = () => {
      if (!currentUser) {
        showToast("회원가입 후 프롤로그의 멤버가 되어주세요.");
        setTimeout(() => {
          setCurrentView("signup");
          window.scrollTo(0, 0);
        }, 1500);
      } else {
        scrollToSection("apply");
      }
    };

    return (
      <div className="w-full animate-fade-in">
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-black/40 z-10" />
          <img
            src={heroImgUrl}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="relative z-20 text-center text-white px-4 mt-10">
            <p className="italic text-lg md:text-xl mb-6 tracking-widest font-light">
              직장인 프리미엄 로테이션 소개팅
            </p>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-10 leading-tight">
              프롤로그,
              <br />
              우리의 이야기 그 시작점
            </h1>
            <button
              onClick={handleApplyClick}
              className="border border-white/50 px-10 py-4 tracking-widest text-sm hover:bg-white hover:text-black transition duration-500 font-sans uppercase"
            >
              초대장 확인하기
            </button>
          </div>
        </section>

        <section
          id="about"
          className="py-32 px-6 max-w-5xl mx-auto flex flex-col md:flex-row gap-16 items-center"
        >
          <div className="flex-1 space-y-8">
            <h2 className="text-4xl font-bold font-serif uppercase">
              "Our Philosophy"
            </h2>
            <div className="w-12 h-px bg-black" />
            <p className="text-gray-600 font-light leading-relaxed">
              프롤로그는 여러 다양한 사람과 이야기해보고 소개팅은 설레고 좋은
              인연을 가질 기회를 제공합니다. 뿐만아니라 상대와의 대화를 통해
              내가 어떤 매력을 가졌는지 알아가는 성장의 과정입니다.
              <br />
              <br />
              당신도 몰랐던 당신의 매력을 읽어드립니다. 단순 매칭에서 끝내지
              않고, 타인의 시선을 통해 본인의 가치를 시각화해 주는 분석 중심
              서비스입니다.
            </p>
          </div>
          <div className="flex-1">
            <img
              src={aboutImgUrl}
              className="w-full aspect-[3/4] object-cover grayscale hover:grayscale-0 transition duration-700 shadow-2xl"
            />
          </div>
        </section>

        <section
          id="process"
          className="py-32 bg-white border-t border-gray-100"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-24">
              <p className="text-xs tracking-[0.3em] text-gray-400 uppercase mb-4 font-sans font-bold">
                How It Works
              </p>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1A237E]">
                프롤로그 진행 과정
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center font-sans">
              <div className="space-y-5">
                <div className="text-5xl font-serif italic text-[#1A237E]/20 font-bold mb-2">
                  01
                </div>
                <h3 className="font-bold text-lg text-gray-800">
                  참가 신청 및 서류 제출
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  원하시는 일정의 모임을 선택하고,
                  <br />
                  안전한 네트워킹을 위한
                  <br />
                  재직증명서를 제출합니다.
                </p>
              </div>
              <div className="space-y-5">
                <div className="text-5xl font-serif italic text-[#1A237E]/20 font-bold mb-2">
                  02
                </div>
                <h3 className="font-bold text-lg text-gray-800">
                  철저한 검증 및 승인
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  관리자가 제출된 서류와
                  <br />
                  입금 내역을 꼼꼼히 확인한 후,
                  <br />
                  최종 참가 승인을 완료합니다.
                </p>
              </div>
              <div className="space-y-5">
                <div className="text-5xl font-serif italic text-[#1A237E]/20 font-bold mb-2">
                  03
                </div>
                <h3 className="font-bold text-lg text-gray-800">
                  프라이빗 안심 매칭
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  사전에 입력하신 지인 및<br />
                  기피 직장 동료를 완벽히 배제하여
                  <br />
                  최적의 인원을 구성합니다.
                </p>
              </div>
              <div className="space-y-5">
                <div className="text-5xl font-serif italic text-[#1A237E]/20 font-bold mb-2">
                  04
                </div>
                <h3 className="font-bold text-lg text-gray-800">
                  모임 진행 및 리포트
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  검증된 분들과의 프라이빗한 모임 후,
                  <br />
                  상호 투표를 통해 매칭 결과와
                  <br />
                  나만의 매력 리포트를 발송합니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="apply"
          className="py-32 px-6 max-w-6xl mx-auto bg-gray-50 border-t border-gray-200"
        >
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 font-serif uppercase">
              Select Region
            </h2>
            <p className="text-gray-500 font-sans text-sm">
              참여를 원하시는 지역과 일정을 선택해주세요.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {eventsDb.map((event) => (
              <div
                key={event.id}
                className="group cursor-pointer bg-white border border-gray-200 hover:shadow-xl transition duration-500 flex flex-col"
                onClick={() => {
                  if (!currentUser) {
                    handleApplyClick();
                    return;
                  }
                  setSelectedEvent(event);
                  setCurrentView("event_detail");
                  window.scrollTo(0, 0);
                }}
              >
                <div className="overflow-hidden aspect-[4/3] relative">
                  <img
                    src={event.img}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                  />
                  <div className="absolute top-4 left-4 bg-black text-white text-xs font-sans font-bold px-3 py-1 uppercase tracking-widest">
                    {event.region}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-1 group-hover:text-[#1A237E] transition">
                      {event.title}
                    </h3>
                    {event.feature && (
                      <p className="text-xs text-[#1A237E] font-sans font-bold mb-4 bg-blue-50 inline-block px-2 py-0.5">
                        {event.feature}
                      </p>
                    )}
                    <div className="space-y-2 text-sm text-gray-600 font-sans mt-2">
                      <p className="flex items-center gap-2">
                        <Lucide.Calendar size={14} className="text-gray-400" />{" "}
                        {event.date} {event.time}
                      </p>
                      <p className="flex items-center gap-2">
                        <Lucide.Users size={14} className="text-gray-400" /> 남{" "}
                        {event.capacityMale}명 / 여 {event.capacityFemale}명
                      </p>
                      <p className="flex items-center gap-2 text-gray-500">
                        <Lucide.User size={14} className="text-gray-400" />{" "}
                        나이:{" "}
                        {event.ageNoLimit
                          ? "제한 없음"
                          : `${event.minYear}~${event.maxYear}년생`}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="font-bold text-lg font-serif">
                      {event.price.toLocaleString()}원
                    </span>
                    <button className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-[#1A237E] group-hover:text-white transition">
                      <Lucide.ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="reviews"
          className="py-32 bg-white border-t border-gray-200"
        >
          <div className="max-w-6xl mx-auto px-6 text-center">
            <h2 className="text-4xl font-serif font-bold mb-4 uppercase">
              Stories
            </h2>
            <p className="text-gray-500 mb-16 font-sans text-sm">
              프롤로그를 경험한 멤버들의 솔직한 후기
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left font-sans">
              {reviewsDb.map((review) => (
                <div
                  key={review.id}
                  className="bg-gray-50 p-8 border border-gray-100 relative"
                >
                  <Lucide.Quote
                    size={20}
                    className="text-gray-300 absolute top-6 left-6"
                  />
                  <div className="flex gap-1 text-yellow-500 mb-4 text-sm mt-8">
                    ★★★★★
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed font-serif">
                    "{review.text}"
                  </p>
                  <p className="text-xs text-gray-400 mt-6 font-bold uppercase tracking-widest">
                    - {review.author}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  };

  const renderEventDetailView = () => {
    if (!selectedEvent) return null;

    const handleDownloadCoupon = (
      couponId: string,
      amount: number,
      name: string,
      condition: string
    ) => {
      if (condition === "female" && currentUser.gender !== "female") {
        showToast("여성 유저만 다운로드 가능한 쿠폰입니다.");
        return;
      }
      const hasCoupon = currentUser.coupons?.find(
        (c: any) => c.id === couponId
      );
      if (hasCoupon) {
        showToast("이미 다운로드한 쿠폰입니다.");
        return;
      }
      const newCoupon = { id: couponId, amount, desc: name };
      const updatedUser = {
        ...currentUser,
        coupons: [...(currentUser.coupons || []), newCoupon],
      };
      setCurrentUser(updatedUser);
      setUsersDb((users) =>
        users.map((u) => (u.id === currentUser.id ? updatedUser : u))
      );
      showToast(`'${name}'이(가) 다운로드 되었습니다.`);
    };

    return (
      <div className="pt-32 pb-32 px-6 max-w-5xl mx-auto min-h-screen">
        <button
          onClick={() => setCurrentView("landing")}
          className="text-sm tracking-widest text-gray-500 hover:text-black mb-8 flex items-center gap-2 font-sans uppercase font-bold"
        >
          &larr; BACK
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start mb-24">
          <div>
            <img
              src={selectedEvent.img}
              alt={selectedEvent.title}
              className="w-full aspect-[4/3] object-cover mb-8 shadow-sm"
            />
            <h1 className="text-4xl font-bold mb-4">{selectedEvent.title}</h1>
            <p className="text-gray-500 text-lg mb-8 font-sans flex items-center gap-3">
              <Lucide.MapPin size={18} /> {selectedEvent.region} 프라이빗 베뉴
            </p>
            <div className="space-y-4 font-sans text-gray-700 bg-gray-50 p-6 border border-gray-100">
              <p className="flex items-center gap-3">
                <Lucide.Calendar size={16} />{" "}
                <span className="font-medium">일시:</span> {selectedEvent.date}
              </p>
              <p className="flex items-center gap-3">
                <Lucide.Clock size={16} />{" "}
                <span className="font-medium">시간:</span> {selectedEvent.time}
              </p>
              <p className="flex items-center gap-3">
                <Lucide.Users size={16} />{" "}
                <span className="font-medium">정원:</span> 남{" "}
                {selectedEvent.capacityMale}명 / 여{" "}
                {selectedEvent.capacityFemale}명
              </p>
              <p className="flex items-center gap-3 text-gray-500">
                <Lucide.User size={16} />{" "}
                <span className="font-medium text-gray-700">나이:</span>{" "}
                {selectedEvent.ageNoLimit
                  ? "제한 없음"
                  : `${selectedEvent.minYear}년생 ~ ${selectedEvent.maxYear}년생`}
              </p>
              {selectedEvent.feature && (
                <p className="flex items-start gap-3 mt-4 pt-4 border-t border-gray-200">
                  <Lucide.Sparkles size={16} className="mt-0.5" />{" "}
                  <span className="font-medium">특징:</span>{" "}
                  {selectedEvent.feature}
                </p>
              )}
            </div>
          </div>
          <div className="space-y-12">
            <div>
              <h3 className="text-2xl font-bold mb-6 border-b border-black pb-2">
                Schedule
              </h3>
              <div className="bg-white border border-gray-200 p-6 shadow-sm font-sans text-center">
                <div className="font-bold text-lg mb-4 text-[#1A237E]">
                  2026. 03
                </div>
                <div className="grid grid-cols-7 gap-2 text-xs text-gray-500 mb-2">
                  <div>일</div>
                  <div>월</div>
                  <div>화</div>
                  <div>수</div>
                  <div>목</div>
                  <div>금</div>
                  <div>토</div>
                </div>
                <div className="grid grid-cols-7 gap-2 text-sm">
                  {Array.from({ length: 31 }).map((_, i) => {
                    const day = i + 1;
                    const isEventDay = selectedEvent.date.includes(
                      `03. ${day < 10 ? "0" + day : day}`
                    );
                    return (
                      <div
                        key={day}
                        className={`py-2 rounded-full ${
                          isEventDay
                            ? "bg-[#1A237E] text-white font-bold shadow-md"
                            : "text-gray-700"
                        }`}
                      >
                        {day}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-6 border-b border-black pb-2">
                Coupons
              </h3>
              <div className="space-y-4 font-sans">
                <div className="flex justify-between items-center bg-white border border-gray-200 p-4 shadow-sm hover:border-black transition">
                  <div>
                    <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-1 font-bold mb-2 inline-block">
                      전원 증정
                    </span>
                    <h4 className="font-bold">얼리버드 할인 쿠폰</h4>
                    <p className="text-xs text-gray-500 mt-1">5,000원 할인</p>
                  </div>
                  <button
                    onClick={() =>
                      handleDownloadCoupon(
                        "c_early",
                        5000,
                        "얼리버드 할인",
                        "all"
                      )
                    }
                    className="flex items-center gap-1 text-sm bg-black text-white px-4 py-2 hover:bg-gray-800"
                  >
                    <Lucide.Download size={14} /> 다운로드
                  </button>
                </div>
                <div className="flex justify-between items-center bg-white border border-gray-200 p-4 shadow-sm hover:border-black transition">
                  <div>
                    <span className="bg-pink-100 text-pink-700 text-[10px] px-2 py-1 font-bold mb-2 inline-block">
                      여성 전용
                    </span>
                    <h4 className="font-bold">여성 동반 할인 쿠폰</h4>
                    <p className="text-xs text-gray-500 mt-1">10,000원 할인</p>
                  </div>
                  <button
                    onClick={() =>
                      handleDownloadCoupon(
                        "c_female_companion",
                        10000,
                        "여성 동반 할인",
                        "female"
                      )
                    }
                    className="flex items-center gap-1 text-sm bg-black text-white px-4 py-2 hover:bg-gray-800"
                  >
                    <Lucide.Download size={14} /> 다운로드
                  </button>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                const userApps = applicationsDb
                  .filter((a) => a.userId === currentUser.id)
                  .sort((a: any, b: any) => b.timestamp - a.timestamp);
                if (userApps.length > 0) {
                  const lastApp = userApps[0];
                  setApplyForm({
                    name: currentUser.name,
                    gender: currentUser.gender,
                    contact: currentUser.contact,
                    birthYear: lastApp.birthYear || "",
                    height: lastApp.height || "",
                    weight: lastApp.weight || "",
                    mbti: lastApp.mbti || "",
                    hobby: lastApp.hobby || "",
                    drink: lastApp.drink || "와인",
                    jobCategory: lastApp.jobCategory || "대기업",
                    jobName: lastApp.jobName || "",
                    avoidWorkplace: lastApp.avoidWorkplace || "",
                    companionName: lastApp.companionName || "",
                    refundAccount: lastApp.refundAccount || "",
                  });
                  showToast("이전 신청 정보를 성공적으로 불러왔습니다.");
                } else {
                  setApplyForm({
                    ...initialApplyForm,
                    name: currentUser.name,
                    gender: currentUser.gender,
                    contact: currentUser.contact,
                  });
                }
                setCurrentView("apply_form");
                window.scrollTo(0, 0);
              }}
              className="w-full bg-black text-white py-5 tracking-widest text-lg hover:bg-gray-800 transition shadow-lg font-bold"
            >
              신청서 작성하기 &rarr;
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderApplicationFormView = () => {
    const basePrice = selectedEvent.price;
    let discountAmount = 0;
    const availableCoupons = currentUser.coupons || [];
    availableCoupons.forEach((cpn: any) => {
      if (appliedCoupons[cpn.id]) discountAmount += cpn.amount;
    });
    const finalPrice = Math.max(0, basePrice - discountAmount);

    const isCertValid =
      currentUser.lastCertDate &&
      Date.now() - currentUser.lastCertDate < 180 * 24 * 60 * 60 * 1000;

    const handleSubmit = async () => {
      if (!agreements.photo || !agreements.refund) {
        showToast("촬영 약관 및 환불 약관에 모두 동의해주셔야 합니다.");
        return;
      }
      try {
        await addDoc(collection(db, "participants"), {
          userId: currentUser.id,
          eventId: selectedEvent.id,
          status: "승인 대기",
          applyDate: new Date().toISOString(),
          ...applyForm,
        });
        await fetch("https://formspree.io/f/xreyzell", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            이름: applyForm.name,
            연락처: applyForm.contact,
            신청행사: selectedEvent.title,
          }),
        });

        const newApp = {
          id: `a_${Date.now()}`,
          userId: currentUser.id,
          eventId: selectedEvent.id,
          timestamp: Date.now(),
          status: "pending",
          ...applyForm,
        };
        setApplicationsDb([...applicationsDb, newApp]);
        setCurrentView("payment_success");
        window.scrollTo(0, 0);
      } catch (error) {
        alert("신청 중 오류가 발생했습니다. 다시 시도해 주세요.");
      }
    };

    return (
      <div className="pt-32 pb-24 px-6 max-w-5xl mx-auto min-h-screen">
        <button
          onClick={() => setCurrentView("event_detail")}
          className="text-sm tracking-widest text-gray-500 hover:text-black mb-12 flex items-center gap-2 font-sans font-bold uppercase"
        >
          &larr; BACK
        </button>
        <h1 className="text-4xl font-bold mb-2">{selectedEvent.title}</h1>
        <p className="text-gray-500 tracking-widest text-sm mb-12 font-sans">
          참가 신청서 작성
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8 font-sans">
            <h3 className="font-serif text-2xl border-b border-black pb-4 font-bold">
              Applicant Details
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-gray-500 mb-2">이름</label>
                <input
                  type="text"
                  value={applyForm.name}
                  onChange={(e) =>
                    setApplyForm({ ...applyForm, name: e.target.value })
                  }
                  className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  연락처
                </label>
                <input
                  type="text"
                  value={applyForm.contact}
                  onChange={(e) =>
                    setApplyForm({ ...applyForm, contact: e.target.value })
                  }
                  className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  직업 대분류
                </label>
                <select
                  value={applyForm.jobCategory}
                  onChange={(e) =>
                    setApplyForm({ ...applyForm, jobCategory: e.target.value })
                  }
                  className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-black"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-2">
                  상세 직장명
                </label>
                <input
                  type="text"
                  value={applyForm.jobName}
                  onChange={(e) =>
                    setApplyForm({ ...applyForm, jobName: e.target.value })
                  }
                  className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs text-gray-500 mb-2">
                기피직장 (텍스트)
              </label>
              <input
                type="text"
                value={applyForm.avoidWorkplace}
                onChange={(e) =>
                  setApplyForm({ ...applyForm, avoidWorkplace: e.target.value })
                }
                className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-black"
                placeholder="마주치고 싶지 않은 직장명"
              />
            </div>
            <div className="space-y-2 pt-4 border-t border-gray-100">
              <label className="block text-sm text-gray-700 font-medium flex items-center gap-2">
                재직증명서 업로드
              </label>
              {isCertValid ? (
                <div className="border p-6 text-center bg-gray-50">
                  <Lucide.CheckCircle2
                    className="mx-auto text-green-500 mb-2"
                    size={24}
                  />
                  <p className="text-sm font-bold text-gray-700">
                    기존 인증 내역이 유효합니다
                  </p>
                </div>
              ) : (
                <div className="border-2 border-dashed p-6 text-center bg-gray-50/50 cursor-pointer hover:border-black transition">
                  <Lucide.Upload
                    className="mx-auto text-gray-400 mb-2"
                    size={20}
                  />
                  <p className="text-xs text-gray-500">
                    명함 또는 재직증명서 첨부 (필수)
                  </p>
                </div>
              )}
            </div>
            <div className="pt-6 border-t border-gray-200 space-y-4 text-sm font-sans">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreements.photo}
                    onChange={(e) =>
                      setAgreements({ ...agreements, photo: e.target.checked })
                    }
                    className="w-4 h-4 accent-black"
                  />
                  <span className="text-gray-700 font-bold">
                    촬영 약관 동의 (필수)
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPolicyModal({ visible: true, type: "photo" })
                  }
                  className="text-gray-400 underline hover:text-black"
                >
                  자세히 보기
                </button>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreements.refund}
                    onChange={(e) =>
                      setAgreements({ ...agreements, refund: e.target.checked })
                    }
                    className="w-4 h-4 accent-black"
                  />
                  <span className="text-gray-700 font-bold">
                    환불 및 취소 규정 동의 (필수)
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPolicyModal({ visible: true, type: "refund" })
                  }
                  className="text-gray-400 underline hover:text-black"
                >
                  자세히 보기
                </button>
              </div>
            </div>
          </div>
          <div className="flex flex-col font-sans">
            <div className="bg-gray-50 p-6 border border-gray-100 mb-8 space-y-6 sticky top-32">
              <h3 className="font-serif text-xl border-b border-gray-200 pb-4 font-bold mb-4">
                Payment
              </h3>
              <div className="pt-6 border-t border-gray-200 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">정상가</span>
                  <span>{basePrice.toLocaleString()}원</span>
                </div>
                <div className="flex justify-between items-end pt-4">
                  <span className="font-medium">최종 결제 금액</span>
                  <span className="text-2xl font-serif font-bold">
                    {finalPrice.toLocaleString()}원
                  </span>
                </div>
              </div>
              <button
                onClick={handleSubmit}
                className="w-full bg-black text-white py-4 tracking-widest text-sm font-serif hover:bg-gray-800 transition mt-4 font-bold"
              >
                결제 및 신청 완료
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPaymentSuccessView = () => (
    <div className="pt-32 pb-24 px-6 max-w-xl mx-auto min-h-screen text-center flex flex-col justify-center font-serif animate-fade-in">
      <div className="w-20 h-20 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-8">
        <Lucide.Check size={40} />
      </div>
      <h1 className="text-4xl mb-4 font-bold uppercase tracking-tighter">
        Application Submitted
      </h1>
      <p className="text-gray-500 font-light mb-12 leading-relaxed font-sans">
        신청서가 접수되었습니다.
        <br />
        아래 계좌로 입금하시면 서류 검토 후 최종 승인 처리됩니다.
      </p>
      <div className="bg-gray-50 p-8 mb-12 text-left border border-gray-100 font-sans">
        <div className="flex justify-between pb-2 items-center">
          <span className="text-sm text-gray-500">입금 계좌</span>
          <span className="font-bold tracking-wider text-lg text-blue-900">
            국민은행 1234-56-7890 (프롤로그)
          </span>
        </div>
      </div>
      <button
        onClick={() => {
          setCurrentView("landing");
          window.scrollTo(0, 0);
        }}
        className="w-full bg-white text-black border-2 border-black py-4 tracking-widest text-sm hover:bg-black hover:text-white transition font-sans font-bold uppercase"
      >
        홈으로 돌아가기
      </button>
    </div>
  );

  const renderUserMyPage = () => {
    const myApps = applicationsDb
      .filter((a) => a.userId === currentUser.id)
      .sort((a, b) => a.timestamp - b.timestamp);
    const latestApp = myApps[myApps.length - 1];
    const hasApplication = myApps.length > 0;
    const isActive = latestApp?.status === "active";
    const isMatched = true;
    const reportReleased = true;

    const renderMain = () => (
      <div className="space-y-8 animate-fade-in font-sans">
        <div className="bg-white border p-8 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-serif font-bold mb-1">
                {currentUser.name} 님
              </h2>
              <p className="text-sm text-gray-500">{currentUser.email}</p>
            </div>
            <span
              className={`px-3 py-1 text-xs font-bold ${
                !hasApplication
                  ? "bg-gray-100 text-gray-400"
                  : isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {!hasApplication
                ? "NO DATA"
                : isActive
                ? "ACTIVE (승인완료)"
                : "PENDING (검사 중)"}
            </span>
          </div>
          {!hasApplication ? (
            <div className="bg-gray-50 border p-5 flex gap-4">
              <Lucide.AlertCircle className="text-gray-400" size={20} />
              <div>
                <h3 className="font-bold text-sm mb-1">
                  신청한 모임이 없습니다
                </h3>
              </div>
            </div>
          ) : !isActive ? (
            <div className="bg-[#1A237E]/5 border p-5 flex gap-4">
              <Lucide.AlertCircle className="text-[#1A237E]" size={20} />
              <div>
                <h3 className="font-bold text-sm">
                  입금 확인 및 서류 검사 중입니다
                </h3>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border p-5 flex gap-4">
              <Lucide.CheckCircle2 className="text-green-600" size={20} />
              <div>
                <h3 className="font-bold text-sm">다가오는 모임이 있습니다</h3>
              </div>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <button
            onClick={() => setMyPageView("record")}
            className={`border p-8 flex flex-col items-center transition bg-white hover:border-black shadow-md`}
          >
            <Lucide.Edit3 className="mb-4" size={32} />
            <h3 className="font-bold text-sm">N인 기록장</h3>
          </button>
          <button
            onClick={() => setMyPageView("report")}
            className={`border p-8 flex flex-col items-center transition bg-white border-[#1A237E] text-[#1A237E] shadow-md`}
          >
            <Lucide.FileBarChart className="mb-4" size={32} />
            <h3 className="font-bold text-sm">매칭 리포트</h3>
          </button>
        </div>
      </div>
    );

    const renderRecord = () => (
      <div className="space-y-6 font-sans animate-fade-in">
        <button
          onClick={() => setMyPageView("main")}
          className="text-xs text-gray-500 hover:text-black uppercase font-bold tracking-widest"
        >
          &larr; BACK
        </button>
        <div>
          <h2 className="text-2xl font-serif font-bold">N인 기록장</h2>
          <div className="flex border-b overflow-x-auto mt-4">
            {[1, 2, 3].map((p) => (
              <button
                key={p}
                onClick={() => setActiveTab(p)}
                className={`px-6 py-3 text-sm font-bold transition-colors ${
                  activeTab === p
                    ? "border-b-2 border-black text-black"
                    : "text-gray-400"
                }`}
              >
                {p}호 님
              </button>
            ))}
            <button
              onClick={() => setActiveTab("vote")}
              className={`px-6 py-3 text-sm font-bold transition-colors ${
                activeTab === "vote"
                  ? "border-b-2 border-[#1A237E] text-[#1A237E]"
                  : "text-gray-400"
              }`}
            >
              최종 투표
            </button>
          </div>
          {activeTab === "vote" ? (
            <div className="bg-[#1A237E] text-white p-6 shadow-md mt-0 relative top-[-1px]">
              <h3 className="font-serif font-bold text-xl mb-6 flex items-center gap-2">
                <Lucide.Gift size={20} /> 최종 호감도 투표
              </h3>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-xs font-bold mb-1">1지망</label>
                  <select
                    value={voteData.first}
                    onChange={(e) =>
                      setVoteData({ ...voteData, first: e.target.value })
                    }
                    className="w-full bg-white/10 px-2 py-2 text-sm text-black"
                  >
                    <option value="">선택</option>
                    <option value="1">1호</option>
                    <option value="2">2호</option>
                  </select>
                </div>
              </div>
              <button
                onClick={() => {
                  showToast("저장되었습니다.");
                  setMyPageView("main");
                }}
                className="w-full bg-white text-[#1A237E] py-4 font-bold shadow-lg uppercase tracking-widest"
              >
                Submit Vote
              </button>
            </div>
          ) : (
            <div className="bg-white border p-6 space-y-10 shadow-sm mt-0 relative top-[-1px]">
              <div>
                <h4 className="font-bold text-sm mb-6">인상 평가</h4>
                {Object.keys(recordData[1].scores).map((metric) => (
                  <div key={metric} className="mb-6 flex items-center gap-4">
                    <span className="text-xs font-bold w-[70px]">{metric}</span>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={recordData[activeTab].scores[metric]}
                      onChange={(e) =>
                        setRecordData((prev: any) => ({
                          ...prev,
                          [activeTab]: {
                            ...prev[activeTab],
                            scores: {
                              ...prev[activeTab].scores,
                              [metric]: Number(e.target.value),
                            },
                          },
                        }))
                      }
                      className="flex-1"
                    />
                    <span className="text-sm font-black w-6 text-right text-[#1A237E]">
                      {recordData[activeTab].scores[metric]}점
                    </span>
                  </div>
                ))}
              </div>
              <textarea
                value={recordData[activeTab].memo}
                onChange={(e) =>
                  setRecordData((prev: any) => ({
                    ...prev,
                    [activeTab]: { ...prev[activeTab], memo: e.target.value },
                  }))
                }
                className="w-full bg-gray-50 border p-4 text-sm h-32"
                placeholder="대화 내용을 메모하세요"
              />
            </div>
          )}
        </div>
      </div>
    );

    const renderReport = () => (
      <div className="bg-white border p-8 sm:p-12 shadow-xl text-center font-sans animate-fade-in">
        <h1 className="text-3xl font-serif font-bold text-[#1A237E] mb-10">
          AI 매력 분석 리포트
        </h1>
        <div className="flex flex-col items-center mb-10">
          <svg viewBox="0 0 200 200" className="w-full max-w-[280px]">
            <polygon
              points="100,20 176,75 147,164 53,164 24,75"
              fill="none"
              stroke="#E5E7EB"
            />
            <polygon
              points="100,50 147,84 129,139 71,139 53,84"
              fill="rgba(26, 35, 126, 0.4)"
              stroke="#1A237E"
              strokeWidth="2"
            />
            <text
              x="100"
              y="10"
              fontSize="10"
              textAnchor="middle"
              fontWeight="bold"
            >
              대화매너
            </text>
            <text
              x="190"
              y="75"
              fontSize="10"
              textAnchor="middle"
              fontWeight="bold"
            >
              외모
            </text>
            <text
              x="160"
              y="180"
              fontSize="10"
              textAnchor="middle"
              fontWeight="bold"
            >
              유머
            </text>
            <text
              x="40"
              y="180"
              fontSize="10"
              textAnchor="middle"
              fontWeight="bold"
            >
              비전
            </text>
            <text
              x="10"
              y="75"
              fontSize="10"
              textAnchor="middle"
              fontWeight="bold"
            >
              공감
            </text>
          </svg>
        </div>
        <div className="bg-gray-50 p-6 border text-left">
          <h3 className="font-bold text-lg mb-4 text-[#1A237E]">
            최종 매칭 결과
          </h3>
          {isMatched ? (
            <div className="text-center">
              <Lucide.Heart
                size={40}
                className="text-pink-500 fill-pink-500 mx-auto mb-4 animate-pulse"
              />
              <p className="text-2xl font-bold mb-1">🎉 매칭 성공: 2호 님 🎉</p>
              <p className="text-gray-500 font-bold tracking-widest">
                010-0000-0000
              </p>
            </div>
          ) : (
            <p>아쉽게도 매칭되지 않았습니다.</p>
          )}
        </div>
      </div>
    );

    return (
      <div className="pt-32 pb-24 px-4 sm:px-6 max-w-2xl mx-auto min-h-screen">
        {myPageView === "main" && renderMain()}
        {myPageView === "record" && renderRecord()}
        {myPageView === "report" && renderReport()}
      </div>
    );
  };

  const renderAdminDashboard = () => {
    let enrichedApps = getEnrichedApplications();
    if (adminEventFilter !== "all") {
      enrichedApps = enrichedApps.filter(
        (app) => app.eventId === adminEventFilter
      );
    }

    return (
      <div className="pt-32 pb-24 px-6 max-w-7xl mx-auto min-h-screen font-sans animate-fade-in">
        <div className="flex justify-between items-end mb-8 border-b pb-6">
          <div>
            <h1 className="text-4xl font-serif font-bold tracking-tighter">
              Admin Workspace
            </h1>
          </div>
          <button
            onClick={() => alert("기능 준비 중")}
            className="flex items-center gap-2 bg-[#1A237E] text-white px-6 py-3 font-bold hover:bg-[#0d134b]"
          >
            <Lucide.Plus size={16} /> 신규 이벤트 생성
          </button>
        </div>
        <div className="flex space-x-8 mb-8 border-b overflow-x-auto">
          <button
            onClick={() => setAdminTab("applications")}
            className={`pb-4 font-bold tracking-widest uppercase ${
              adminTab === "applications"
                ? "border-b-2 border-black text-black"
                : "text-gray-400"
            }`}
          >
            Application DB
          </button>
          <button
            onClick={() => setAdminTab("matches")}
            className={`pb-4 font-bold tracking-widest uppercase ${
              adminTab === "matches"
                ? "border-b-2 border-[#1A237E] text-[#1A237E]"
                : "text-gray-400"
            }`}
          >
            Report Engine
          </button>
        </div>

        {adminTab === "applications" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 bg-white border shadow-sm">
              <div className="p-4 bg-gray-50 flex justify-between">
                <span className="font-bold text-sm">
                  실시간 신청자 현황 (가짜 데이터 제거 완료)
                </span>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-white border-b uppercase text-xs text-gray-400">
                  <tr>
                    <th className="p-4">Applicant</th>
                    <th className="p-4">Professional</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {enrichedApps.map((app: any) => (
                    <tr key={app.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-bold">{app.name}</td>
                      <td className="p-4 text-xs text-gray-500">
                        {app.jobName}
                      </td>
                      <td className="p-4">
                        <span className="text-[10px] font-bold text-blue-800 bg-blue-50 px-2 py-1 uppercase">
                          {app.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button className="border px-3 py-1 text-[10px] font-bold uppercase hover:bg-black hover:text-white transition">
                          Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                  {enrichedApps.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-12 text-gray-400 italic"
                      >
                        현재 신청 내역이 없습니다. (실제 서비스를 기다리는
                        중입니다)
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="border border-red-200 bg-red-50 p-6 shadow-sm h-fit">
              <div className="flex items-center gap-2 mb-4">
                <Lucide.AlertCircle size={18} className="text-red-600" />
                <h2 className="font-bold text-sm text-red-600">
                  리스크 자동 감지
                </h2>
              </div>
              {enrichedApps
                .filter((a: any) => a.conflict)
                .map((app: any) => (
                  <div
                    key={app.id}
                    className="bg-white p-3 border border-red-100 text-xs mb-2"
                  >
                    <span className="font-bold">{app.name}</span>
                    <p className="text-red-600 mt-1">{app.conflict}</p>
                  </div>
                ))}
              {enrichedApps.filter((a: any) => a.conflict).length === 0 && (
                <p className="text-xs text-gray-500">
                  현재 감지된 충돌이 없습니다.
                </p>
              )}
            </div>
          </div>
        )}

        {adminTab === "matches" && (
          <div className="space-y-6">
            {eventsDb.map((evt) => (
              <div
                key={evt.id}
                className="bg-white border p-8 flex justify-between items-center shadow-sm"
              >
                <div>
                  <span className="text-[10px] font-bold text-[#1A237E] bg-blue-50 px-3 py-1 uppercase tracking-widest">
                    {evt.region}
                  </span>
                  <h3 className="text-2xl font-serif font-bold mt-4">
                    {evt.title}
                  </h3>
                </div>
                <button
                  onClick={() =>
                    showToast(
                      "참가자들에게 매력 분석 리포트가 일괄 발송되었습니다."
                    )
                  }
                  className="bg-black text-white px-8 py-4 font-bold flex items-center gap-3 tracking-widest uppercase text-xs hover:bg-gray-800 transition"
                >
                  <Lucide.Heart size={16} className="text-pink-500" /> 리포트
                  발송
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-black selection:bg-black selection:text-white relative">
      {renderPolicyModals()}
      {renderToastMessage()}
      {renderHeader()}

      <main>
        {currentView === "landing" && renderLandingPage()}
        {currentView === "notice" && renderNoticeView()}
        {currentView === "login" && renderLoginView()}
        {currentView === "signup" && renderSignupView()}
        {currentView === "event_detail" && renderEventDetailView()}
        {currentView === "apply_form" && renderApplicationFormView()}
        {currentView === "payment_success" && renderPaymentSuccessView()}
        {currentView === "mypage" && renderUserMyPage()}
        {currentView === "admin" && renderAdminDashboard()}
      </main>

      {!["login", "signup"].includes(currentView) && (
        <footer className="border-t border-gray-200 py-12 text-center text-[10px] text-gray-400 font-light tracking-[0.5em] font-sans bg-white mt-12 uppercase">
          © 2026 PROLOGUE. ALL RIGHTS RESERVED.
        </footer>
      )}
    </div>
  );
}
