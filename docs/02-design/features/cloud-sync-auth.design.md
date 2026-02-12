# Design: 클라우드 동기화 & 로그인 기능

**Feature**: cloud-sync-auth
**Plan Reference**: `docs/01-plan/features/cloud-sync-auth.plan.md`
**레벨**: Dynamic
**백엔드**: Supabase

---

## 1. 아키텍처 개요

```
┌─────────────────────────────────────────────────┐
│                  Frontend (React 19)             │
│  ┌───────────┐  ┌───────────┐  ┌──────────────┐ │
│  │ AuthContext│  │ Data Hooks│  │SettingsContext│ │
│  │ (로그인    │  │ (CRUD)    │  │ (로컬설정)   │ │
│  │  상태관리) │  │           │  │              │ │
│  └─────┬─────┘  └─────┬─────┘  └──────────────┘ │
│        │              │                          │
│  ┌─────┴──────────────┴─────┐                    │
│  │   src/lib/supabase.ts    │                    │
│  │   (Supabase Client)      │                    │
│  └────────────┬─────────────┘                    │
└───────────────┼──────────────────────────────────┘
                │ HTTPS
┌───────────────┼──────────────────────────────────┐
│          Supabase Cloud                          │
│  ┌────────────┴─────────────┐                    │
│  │      Auth (GoTrue)       │                    │
│  │  - Email/PW 인증         │                    │
│  │  - Google OAuth          │                    │
│  └──────────────────────────┘                    │
│  ┌──────────────────────────┐                    │
│  │    PostgreSQL + RLS      │                    │
│  │  - transactions          │                    │
│  │  - fixed_expenses        │                    │
│  │  - savings_goals         │                    │
│  │  - profiles              │                    │
│  │  - settings              │                    │
│  └──────────────────────────┘                    │
└──────────────────────────────────────────────────┘
```

## 2. DB 스키마 상세 설계

### 2.1 profiles

```sql
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null default '사용자',
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
```

### 2.2 transactions

```sql
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric not null check (amount >= 0),
  category text not null,
  description text not null default '',
  date date not null,
  payment_method text not null check (payment_method in ('card', 'cash')),
  installment integer,
  created_at timestamptz not null default now()
);

create index idx_transactions_user_date on public.transactions(user_id, date desc);

alter table public.transactions enable row level security;

create policy "Users can manage own transactions"
  on public.transactions for all using (auth.uid() = user_id);
```

### 2.3 fixed_expenses

```sql
create table public.fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  category text not null,
  name text not null,
  amount numeric not null check (amount >= 0),
  payment_day integer not null check (payment_day between 1 and 31),
  payment_method text not null check (payment_method in ('card', 'cash')),
  created_at timestamptz not null default now()
);

alter table public.fixed_expenses enable row level security;

create policy "Users can manage own fixed expenses"
  on public.fixed_expenses for all using (auth.uid() = user_id);
```

### 2.4 savings_goals

```sql
create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  target_amount numeric not null check (target_amount > 0),
  current_amount numeric not null default 0 check (current_amount >= 0),
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.savings_goals enable row level security;

create policy "Users can manage own savings goals"
  on public.savings_goals for all using (auth.uid() = user_id);
```

### 2.5 settings

```sql
create table public.settings (
  user_id uuid references auth.users on delete cascade primary key,
  currency text not null default 'KRW' check (currency in ('KRW', 'USD', 'EUR', 'JPY')),
  display_unit text not null default 'unit' check (display_unit in ('unit', 'thousand', 'tenThousand')),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;

create policy "Users can manage own settings"
  on public.settings for all using (auth.uid() = user_id);
```

### 2.6 자동 프로필 생성 트리거

```sql
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', '사용자'), new.email);

  insert into public.settings (user_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

## 3. 파일별 상세 설계

### 3.1 `src/lib/supabase.ts` (신규)

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 3.2 `src/context/AuthContext.tsx` (신규)

**역할**: Supabase Auth 세션 관리, 인증 상태 제공

```typescript
interface AuthContextType {
  user: User | null;         // Supabase User 객체
  loading: boolean;          // 세션 확인 중
  signUp: (email: string, password: string) => Promise<AuthResponse>;
  signIn: (email: string, password: string) => Promise<AuthResponse>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}
```

**구현 흐름**:
1. `onAuthStateChange`로 세션 변경 감지
2. 초기 로딩 시 `getSession()`으로 기존 세션 확인
3. `user` 상태를 하위 컴포넌트에 제공
4. Google OAuth는 `signInWithOAuth({ provider: 'google' })` 사용

### 3.3 `src/pages/Auth.tsx` (신규)

**역할**: 로그인/회원가입 통합 페이지

**UI 구조**:
```
┌──────────────────────────────────────┐
│          얼마썼니 로고               │
│                                      │
│  ┌──────────────────────────────┐    │
│  │  [로그인] [회원가입] 탭      │    │
│  │                              │    │
│  │  이메일: [____________]      │    │
│  │  비밀번호: [____________]    │    │
│  │  (회원가입: 비밀번호 확인)   │    │
│  │                              │    │
│  │  [  로그인/회원가입 버튼  ]  │    │
│  │                              │    │
│  │  ─── 또는 ───                │    │
│  │                              │    │
│  │  [G  Google로 계속하기  ]    │    │
│  └──────────────────────────────┘    │
└──────────────────────────────────────┘
```

**디자인 요구사항**:
- 전체 화면 중앙 배치 (`flex items-center justify-center min-h-screen`)
- 다크모드 지원
- 기존 앱의 blue-500/600 그라데이션 색상 유지
- 에러 메시지 인라인 표시 (빨간 텍스트)
- 로딩 상태 시 버튼 비활성화 + 스피너

### 3.4 `src/components/Auth/ProtectedRoute.tsx` (신규)

**역할**: 비인증 사용자를 `/auth`로 리다이렉트

```typescript
// AuthContext의 user, loading 사용
// loading 중: 로딩 스피너 표시
// user 없음: Navigate to="/auth" replace
// user 있음: <Outlet /> 렌더링
```

### 3.5 `src/App.tsx` (수정)

**변경 내용**: Auth 라우트 추가, ProtectedRoute 적용

```
변경 전:
<Routes>
  <Route path="/" element={<Layout />}>
    <Route index element={<Dashboard />} />
    ...
  </Route>
</Routes>

변경 후:
<Routes>
  <Route path="/auth" element={<Auth />} />
  <Route element={<ProtectedRoute />}>
    <Route path="/" element={<Layout />}>
      <Route index element={<Dashboard />} />
      ...
    </Route>
  </Route>
</Routes>
```

### 3.6 `src/main.tsx` (수정)

**변경 내용**: AuthProvider 추가

```
변경 후 Provider 순서:
<BrowserRouter>
  <AuthProvider>          ← 추가
    <SettingsProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </SettingsProvider>
  </AuthProvider>
</BrowserRouter>
```

### 3.7 데이터 Hooks 리팩터링

#### `src/hooks/useTransactions.ts` (수정)

**변경 전**: `useLocalStorage<Transaction[]>` 기반
**변경 후**: Supabase CRUD + React state

```typescript
export function useTransactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // 초기 로드: supabase.from('transactions').select('*').eq('user_id', user.id).order('date', { ascending: false })
  // add: supabase.from('transactions').insert({...data, user_id: user.id})
  // update: supabase.from('transactions').update(updates).eq('id', id).eq('user_id', user.id)
  // delete: supabase.from('transactions').delete().eq('id', id).eq('user_id', user.id)

  // DB 응답 후 로컬 state 즉시 업데이트 (낙관적 UI)
}
```

**필드 매핑** (camelCase → snake_case):
| Frontend | DB Column |
|----------|-----------|
| `paymentMethod` | `payment_method` |
| `id` (string) | `id` (uuid) |

#### `src/hooks/useFixedExpenses.ts` (수정)

동일 패턴. 필드 매핑:
| Frontend | DB Column |
|----------|-----------|
| `paymentMethod` | `payment_method` |
| `paymentDay` | `payment_day` |

#### `src/hooks/useSavingsGoals.ts` (수정)

동일 패턴. 필드 매핑:
| Frontend | DB Column |
|----------|-----------|
| `targetAmount` | `target_amount` |
| `currentAmount` | `current_amount` |
| `imageUrl` | `image_url` |

#### `src/hooks/useProfile.ts` (수정)

```typescript
export function useProfile() {
  const { user } = useAuth();
  // select: supabase.from('profiles').select('*').eq('id', user.id).single()
  // update: supabase.from('profiles').update(updates).eq('id', user.id)
}
```

### 3.8 `src/context/SettingsContext.tsx` (수정)

**변경 내용**: Supabase settings 테이블에서 로드/저장

```typescript
// 초기 로드: supabase.from('settings').select('*').eq('user_id', user.id).single()
// 업데이트: supabase.from('settings').upsert({ user_id: user.id, ...updates })
// AuthContext의 user가 변경되면 settings를 다시 로드
```

**주의**: AuthContext에 의존하므로 Provider 순서가 중요
→ `AuthProvider > SettingsProvider` 순서 유지

### 3.9 `src/components/Layout/Header.tsx` (수정)

**변경 내용**:
- 우측 사용자 영역에 실제 프로필 이름 표시
- 클릭 시 드롭다운 메뉴 추가: `설정`, `로그아웃`

```
변경 전:
[사용자님] [아바타]  ← 항상 "사용자님"

변경 후:
[{profile.name}님] [아바타] ← 클릭 시 드롭다운
  ├─ 설정
  └─ 로그아웃
```

### 3.10 `src/utils/migration.ts` (신규)

**역할**: localStorage 데이터를 Supabase로 마이그레이션

```typescript
interface MigrationResult {
  transactions: number;
  fixedExpenses: number;
  savingsGoals: number;
  settings: boolean;
}

export async function migrateLocalDataToSupabase(userId: string): Promise<MigrationResult>;
export function hasLocalData(): boolean;
export function clearLocalData(): void;
```

**마이그레이션 흐름**:
1. `hasLocalData()` → localStorage에 기존 데이터 존재 여부 확인
2. 로그인 직후 데이터 존재 시 모달로 마이그레이션 제안
3. 사용자 승인 → `migrateLocalDataToSupabase(userId)` 실행
4. 각 데이터를 Supabase batch insert
5. 성공 시 `clearLocalData()`로 localStorage 정리
6. 결과를 사용자에게 표시

### 3.11 마이그레이션 모달 UI

**위치**: `src/components/Auth/MigrationModal.tsx` (신규)

```
┌──────────────────────────────────────┐
│  기존 데이터가 발견되었습니다!       │
│                                      │
│  이 브라우저에 저장된 데이터를       │
│  클라우드로 옮기시겠습니까?          │
│                                      │
│  - 거래 내역: 24건                   │
│  - 고정 지출: 5건                    │
│  - 저축 목표: 2건                    │
│                                      │
│  [건너뛰기]    [데이터 옮기기]       │
└──────────────────────────────────────┘
```

## 4. 구현 순서

| 순서 | 파일 | 작업 | 의존성 |
|------|------|------|--------|
| 1 | `package.json` | `@supabase/supabase-js` 설치 | - |
| 2 | `.env.example` | 환경변수 템플릿 생성 | - |
| 3 | `src/lib/supabase.ts` | Supabase 클라이언트 초기화 | 1 |
| 4 | `src/context/AuthContext.tsx` | 인증 Context 구현 | 3 |
| 5 | `src/pages/Auth.tsx` | 로그인/회원가입 페이지 | 4 |
| 6 | `src/components/Auth/ProtectedRoute.tsx` | 인증 가드 | 4 |
| 7 | `src/main.tsx` | AuthProvider 래핑 | 4 |
| 8 | `src/App.tsx` | 라우트 업데이트 | 5, 6 |
| 9 | `src/hooks/useTransactions.ts` | Supabase CRUD 전환 | 3, 4 |
| 10 | `src/hooks/useFixedExpenses.ts` | Supabase CRUD 전환 | 3, 4 |
| 11 | `src/hooks/useSavingsGoals.ts` | Supabase CRUD 전환 | 3, 4 |
| 12 | `src/hooks/useProfile.ts` | Supabase profiles 연동 | 3, 4 |
| 13 | `src/context/SettingsContext.tsx` | Supabase settings 연동 | 3, 4 |
| 14 | `src/components/Layout/Header.tsx` | 프로필/로그아웃 UI | 4, 12 |
| 15 | `src/utils/migration.ts` | 마이그레이션 유틸리티 | 3 |
| 16 | `src/components/Auth/MigrationModal.tsx` | 마이그레이션 UI | 15 |

## 5. 타입 변경사항

### `src/types/index.ts` 수정

```typescript
// 기존 인터페이스 유지 (프론트엔드용)
// DB 매핑을 위한 유틸리티 함수를 각 hook 내부에서 처리

// Profile 인터페이스 확장 불필요 (기존 name, email 필드 그대로 사용)
```

## 6. 환경변수

### `.env.example`
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 7. 에러 처리 전략

| 상황 | 처리 방법 |
|------|-----------|
| 네트워크 오류 | toast 알림 + 재시도 안내 |
| 인증 만료 | 자동 로그아웃 → 로그인 페이지 리다이렉트 |
| DB 쓰기 실패 | 에러 메시지 표시, 로컬 state 롤백 |
| 마이그레이션 실패 | 부분 성공/실패 결과 표시, 재시도 가능 |
| 중복 이메일 가입 | "이미 등록된 이메일입니다" 에러 표시 |

## 8. 보안 고려사항

- RLS 정책으로 모든 테이블 보호 → `auth.uid() = user_id` 조건
- Supabase anon key는 공개되어도 안전 (RLS가 데이터 보호)
- 비밀번호 최소 6자 (Supabase 기본 정책)
- HTTPS 통신 (Supabase 기본)
- `.env` 파일은 `.gitignore`에 포함
