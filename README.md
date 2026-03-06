# 얼마썼니 - 가계부 앱

개인 수입과 지출을 한눈에 관리하는 가계부 웹 애플리케이션입니다.
https://how-much-did-you-spend.vercel.app/

## 주요 기능

- **대시보드**: 이번 달 수입/지출 요약, 달력 뷰, 고정 지출 목록, 저축 목표 현황
- **거래 내역 관리**: 수입/지출 등록, 카테고리 분류, 결제수단(카드/현금), 할부 지원
- **고정 지출 관리**: 정기 구독, 월세 등 매달 반복되는 지출 등록 및 결제일 알림
- **지출 분석**: 월별 추이 차트, 카테고리별 파이 차트, 거래 내역 테이블
- **저축 목표**: 목표 금액 설정 및 달성률 시각화
- **데이터 내보내기**: Excel(.xlsx) 및 PDF 형식으로 내보내기
- **다크 모드**: 라이트/다크 테마 전환
- **다중 통화**: KRW, USD, EUR, JPY 지원
- **Supabase 인증**: 이메일 기반 로그인 및 사용자별 데이터 관리

## 지원 카테고리

| 지출 | 수입 |
|------|------|
| 식비, 교통비, 쇼핑, 문화생활 | 월급, 부수입, 용돈, 기타 |
| 주거, 통신, 보험, 의료, 기타 | |

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | React 19, TypeScript |
| 빌드 도구 | Vite |
| 스타일링 | Tailwind CSS v4 |
| 라우팅 | React Router v7 |
| 백엔드/인증 | Supabase |
| 차트 | Recharts |
| 아이콘 | Lucide React |
| 데이터 내보내기 | xlsx, jsPDF |

## 시작하기

### 사전 요구사항

- Node.js 18 이상
- Supabase 프로젝트 ([supabase.com](https://supabase.com) 에서 생성)

### 설치

```bash
# 의존성 설치
npm install

# 환경변수 설정
cp .env.example .env
```

`.env` 파일에 Supabase 정보를 입력합니다:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 개발 서버 실행

```bash
npm run dev
```

### 빌드

```bash
npm run build
```

## 프로젝트 구조

```
src/
├── components/
│   ├── Analysis/       # 분석 차트 컴포넌트
│   ├── Auth/           # 인증 관련 컴포넌트
│   ├── Dashboard/      # 대시보드 위젯
│   ├── FixedExpenses/  # 고정 지출 컴포넌트
│   ├── Layout/         # 레이아웃 (헤더, 사이드바)
│   ├── Modal/          # 모달 다이얼로그
│   └── Settings/       # 설정 컴포넌트
├── context/            # React Context (인증, 테마, 설정)
├── hooks/              # 커스텀 훅 (거래, 고정 지출, 저축 목표)
├── lib/                # Supabase 클라이언트
├── pages/              # 페이지 컴포넌트
├── types/              # TypeScript 타입 정의
├── utils/              # 유틸리티 함수
└── constants/          # 카테고리 등 상수
```

## 환경변수

| 변수명 | 설명 |
|--------|------|
| `VITE_SUPABASE_URL` | Supabase 프로젝트 URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase 익명(anon) API 키 |

## 배포

Vercel 배포를 지원합니다. SPA 라우팅을 위한 `vercel.json`이 포함되어 있습니다.

```bash
vercel --prod
```
