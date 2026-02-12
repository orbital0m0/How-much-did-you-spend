# Plan: 클라우드 동기화 & 로그인 기능

## 1. 개요

**Feature**: cloud-sync-auth
**목표**: 로그인 기능을 추가하고 Supabase DB를 연동하여, 다른 PC나 브라우저에서도 가계부 데이터를 사용할 수 있게 한다.
**레벨**: Dynamic
**백엔드**: Supabase (PostgreSQL + Auth)

## 2. 현재 상태 분석

### 현재 아키텍처
- **프론트엔드**: React 19 + Vite + TypeScript + Tailwind CSS 4
- **데이터 저장**: localStorage (브라우저 한정)
- **라우팅**: react-router-dom v7
- **인증**: 없음

### 데이터 모델 (localStorage)
| 키 | 타입 | 설명 |
|---|------|------|
| `elmassuni_transactions` | `Transaction[]` | 수입/지출 내역 |
| `elmassuni_fixed_expenses` | `FixedExpense[]` | 고정 지출 |
| `elmassuni_savings_goals` | `SavingsGoal[]` | 저축 목표 |
| `elmassuni_profile` | `Profile` | 사용자 프로필 |
| `elmassuni_settings` | `Settings` | 앱 설정 |

### 핵심 문제
- 데이터가 브라우저 localStorage에만 저장되어 다른 기기에서 접근 불가
- 사용자 인증이 없어 데이터 보호 불가
- 브라우저 데이터 삭제 시 모든 데이터 유실

## 3. 목표 기능

### 3.1 사용자 인증
- 이메일/비밀번호 회원가입 & 로그인
- Google 소셜 로그인
- 로그아웃
- 비로그인 사용자는 로그인 페이지로 리다이렉트

### 3.2 클라우드 데이터 동기화
- 모든 가계부 데이터를 Supabase PostgreSQL에 저장
- 로그인 시 서버에서 데이터 로드
- CRUD 작업 시 실시간 서버 반영
- RLS(Row Level Security)로 사용자별 데이터 격리

### 3.3 기존 데이터 마이그레이션
- 로그인 후 localStorage에 기존 데이터가 있으면 서버로 마이그레이션 제안
- 마이그레이션 완료 후 localStorage 정리

## 4. 기술 스택 추가

| 패키지 | 용도 |
|--------|------|
| `@supabase/supabase-js` | Supabase 클라이언트 |

## 5. Supabase DB 스키마

### profiles 테이블
```sql
create table profiles (
  id uuid references auth.users primary key,
  name text default '사용자',
  email text,
  created_at timestamptz default now()
);
```

### transactions 테이블
```sql
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  type text check (type in ('income', 'expense')) not null,
  amount numeric not null,
  category text not null,
  description text,
  date date not null,
  payment_method text check (payment_method in ('card', 'cash')) not null,
  installment integer,
  created_at timestamptz default now()
);
```

### fixed_expenses 테이블
```sql
create table fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  category text not null,
  name text not null,
  amount numeric not null,
  payment_day integer not null,
  payment_method text check (payment_method in ('card', 'cash')) not null,
  created_at timestamptz default now()
);
```

### savings_goals 테이블
```sql
create table savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  target_amount numeric not null,
  current_amount numeric default 0,
  image_url text,
  created_at timestamptz default now()
);
```

### settings 테이블
```sql
create table settings (
  user_id uuid references auth.users primary key,
  currency text default 'KRW',
  display_unit text default 'unit',
  theme text default 'light'
);
```

### RLS 정책 (모든 테이블 공통)
```sql
alter table [table] enable row level security;
create policy "Users can manage own data" on [table]
  for all using (auth.uid() = user_id);
```

## 6. 구현 순서

### Phase 1: Supabase 설정 & 인증
1. Supabase 프로젝트 생성 (수동)
2. `@supabase/supabase-js` 설치
3. Supabase 클라이언트 초기화 (`src/lib/supabase.ts`)
4. 환경변수 설정 (`.env` - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
5. AuthContext 생성 (`src/context/AuthContext.tsx`)
6. 로그인/회원가입 페이지 구현 (`src/pages/Auth.tsx`)
7. ProtectedRoute 컴포넌트 구현
8. App.tsx 라우팅 업데이트

### Phase 2: DB 스키마 & 데이터 레이어
1. Supabase 대시보드에서 테이블 생성 (SQL 제공)
2. RLS 정책 설정
3. 데이터 접근 hooks 리팩터링:
   - `useTransactions` → Supabase CRUD
   - `useFixedExpenses` → Supabase CRUD
   - `useSavingsGoals` → Supabase CRUD
   - `useProfile` → Supabase profiles 연동
   - `useLocalStorage` → 설정 전용으로 축소 또는 제거

### Phase 3: 마이그레이션 & 마무리
1. localStorage → Supabase 데이터 마이그레이션 유틸리티
2. 최초 로그인 시 마이그레이션 프롬프트 UI
3. Header에 로그인 상태 & 로그아웃 버튼 표시
4. 에러 핸들링 & 로딩 상태 UI

## 7. 변경 대상 파일

### 신규 파일
| 파일 | 설명 |
|------|------|
| `src/lib/supabase.ts` | Supabase 클라이언트 초기화 |
| `src/context/AuthContext.tsx` | 인증 상태 관리 Context |
| `src/pages/Auth.tsx` | 로그인/회원가입 페이지 |
| `src/components/Auth/ProtectedRoute.tsx` | 인증 가드 |
| `src/utils/migration.ts` | localStorage → Supabase 마이그레이션 |
| `.env.example` | 환경변수 템플릿 |

### 수정 파일
| 파일 | 변경 내용 |
|------|-----------|
| `src/App.tsx` | Auth 라우트 추가, ProtectedRoute 적용 |
| `src/hooks/useTransactions.ts` | Supabase CRUD로 전환 |
| `src/hooks/useFixedExpenses.ts` | Supabase CRUD로 전환 |
| `src/hooks/useSavingsGoals.ts` | Supabase CRUD로 전환 |
| `src/hooks/useProfile.ts` | Supabase profiles 연동 |
| `src/components/Layout/Header.tsx` | 로그인 상태 표시 |
| `src/main.tsx` | AuthProvider 래핑 |
| `package.json` | supabase-js 의존성 추가 |

## 8. 주의사항

- Supabase 프로젝트 생성 & 환경변수 설정은 사용자가 직접 수행해야 함
- Google 소셜 로그인은 Supabase 대시보드에서 OAuth 설정 필요
- RLS 정책이 올바르게 설정되지 않으면 데이터 접근 불가 → SQL 스크립트로 제공
- 기존 localStorage 데이터의 안전한 마이그레이션이 중요
