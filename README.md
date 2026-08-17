# Alignment Memory

> GitHub에 흩어진 결정과 근거를 기억하고, 새로운 PR이 기존 합의와 맞는지 확인하는 협업 도구

## 왜 필요한가요?

팀에서 “브라우저 확장은 만들지 않는다”고 결정했지만, 몇 주 뒤 다른 협업자가 확장 기능을 추가한 PR을 올렸다고 가정해 보세요.

Alignment Memory는 해당 PR을 기존 결정과 비교하고, 결정의 원문과 GitHub URL을 근거로 충돌을 알려줍니다. 과거 대화를 추측하지 않고 저장소에 남은 기록만 사용합니다.

```text
GitHub 기록 수집
  → 목표·요구사항·결정으로 정리
  → 새 PR과 비교
  → 판정과 원문 근거 제시
  → merge 후 프로젝트 기억 갱신
```

## 판정 결과

- **Aligned**: 기존 결정과 충돌하지 않습니다.
- **Missing Alignment**: 의도나 근거가 더 필요합니다.
- **Direct Conflict**: 검증된 기존 결정과 직접 충돌합니다.

강한 판정에는 원문 인용과 출처 URL이 포함됩니다. 공식 프로젝트 기억인 `knowledge/generated/**`는 PR이 merge된 뒤에만 갱신됩니다.

## 5분 안에 실행하기

외부 계정이나 API 키 없이 fixture 데모를 실행할 수 있습니다.

### 준비물

- Python 3.12 또는 3.13
- [uv](https://docs.astral.sh/uv/)
- Node.js 20.19+ 또는 22.12+
- npm

### 설치 및 UI 실행

```bash
git clone https://github.com/gyutaetae/alignment-memory.git
cd alignment-memory
make setup
make demo-ui
```

브라우저에서 `http://127.0.0.1:5173`을 엽니다.

다음 순서로 제품 흐름을 확인할 수 있습니다.

1. **Connect**에서 fixture 저장소를 연결합니다.
2. **Project Memory**에서 기존 목표와 결정을 확인합니다.
3. **Alignment Diff**에서 PR 변경과 기존 결정의 충돌 근거를 비교합니다.
4. **Context Passport**에서 협업자별 설명과 동일한 원문 근거를 확인합니다.
5. **Handshake**로 동의, 추가 설명 요청 또는 반대 의견을 기록합니다.

### 분석 결과 검증

별도 터미널에서 결정 규칙과 산출물을 재현합니다.

```bash
make demo-evidence
```

결과는 `artifacts/demo/`에 생성됩니다. 이 데모는 충돌 발견, 수정 후 정렬, merge 이후 기억 갱신과 재실행 멱등성을 확인합니다.

## Fixture와 Live의 차이

| 모드 | 용도 | 외부 서비스 |
|---|---|---|
| Fixture UI | 제품 화면과 사용자 흐름 체험 | 사용하지 않음 |
| Fixture evidence | 분석 규칙과 산출물 검증 | 사용하지 않음 |
| Live | 실제 GitHub 저장소 분석과 기억 갱신 | GitHub App, Supabase, OpenRouter 필요 |

`artifacts/demo/**`는 재현 가능한 로컬 fixture 증거입니다. 실제 GitHub, AI 제공자, Supabase 또는 배포 환경에서 실행한 live 증거가 아닙니다.

## 주요 기능

- GitHub Markdown, Issue, PR, diff와 commit message에서 검증 가능한 지식을 생성합니다.
- PR 변경을 기존 목표, 요구사항과 결정에 비교합니다.
- 판정마다 원문 인용과 GitHub 출처를 보존합니다.
- 한국어 PM과 영어 협업자가 같은 근거를 공유하는 Context Passport를 제공합니다.
- 사람의 Handshake와 Override를 기존 기록을 지우지 않고 추가합니다.
- 동일 이벤트가 재실행되어도 결과가 중복되지 않도록 처리합니다.

## 프로젝트 구조

```text
apps/web/                 React + Vite 사용자 화면
backend/                  FastAPI API와 분석 Worker
supabase/migrations/      PostgreSQL 스키마와 RLS 정책
.github/workflows/        PR Analyze / merge Publish Actions
knowledge/generated/      merge 후 생성되는 공식 프로젝트 기억
artifacts/demo/           재현 가능한 fixture 검증 결과
docs/                     제품, 운영, 배포 문서
```

## 개발 검증

전체 검사를 실행합니다.

```bash
make check
```

개별 명령도 사용할 수 있습니다.

```bash
make lint
make test
make build
```

## Live 연동

Live 모드에는 Supabase 인증·Postgres, GitHub App, OpenRouter 키와 공개 HTTPS API가 필요합니다. 비밀값은 저장소에 커밋하지 않습니다.

설정과 권한은 [사용자 개입 가이드](docs/user-intervention.md), 실행과 장애 복구는 [운영 runbook](docs/runbook.md)을 참고하세요.

## 문서

- [제품 요구사항](docs/prd.md)
- [제품 흐름](docs/flow.md)
- [코드 구조](docs/code-architecture.md)
- [데이터 스키마](docs/data-schema.md)
- [아키텍처 결정](docs/adr.md)
- [3분 데모 스크립트](docs/demo-script.md)
