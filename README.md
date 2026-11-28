# 🎵 K-POP Shorts Generator (`kpop-shorts-generator`)

> **Remotion + React + TypeScript + OpenAI + ElevenLabs + FFmpeg** 기반의 전자동 일본어 K-POP 쇼츠/릴스/틱톡 비디오 생성 시스템

일본의 10~20대 K-POP 팬을 대상으로 YouTube Shorts, TikTok, Instagram Reels용 K-POP 뉴스 영상을 자동 제작하는 엔드투엔드 파이프라인 시스템입니다.

---

## 🌟 주요 특징

- **감성 맞춤 디자인**: K-POP 콘서트 감성 50% + 트렌디 엔터테인먼트 뉴스 30% + Y2K 레트로 디자인 20%
- **영상 규격**: 1080 × 1920 (9:16 세로형), 30 FPS, H.264 MP4, AAC 오디오
- **완전 분리된 Provider 구조**: 특정 AI 서비스에 종속되지 않는 `ILLMProvider`, `ITTSProvider`, `IImageProvider` 추상화
- **100% 무과금 오프라인 실행 가능**: 유효한 WAV 헤더 및 고해상도 SVG를 합성하는 Mock Provider 탑재로 API 키 없이도 전체 파이프라인 및 MP4 렌더링 지원
- **동적 오디오 믹싱 & Audio Ducking**: TTS 음성 발화 시 BGM 볼륨이 자동으로 -16dB~-20dB 감쇄되는 지능형 오디오 덕킹
- **Karaoke 모션 자막**: 단어 단위 실시간 하이라이트 및 플랫폼 UI(틱톡, 유튜브 쇼츠)에 가려지지 않는 안전 영역(Safe Area) 준수
- **6가지 특화 템플릿**:
  1. `concert`: 콘서트 및 월드투어 발표 (네온 스포트라이트, 레이저, 티켓팅 정보)
  2. `comeback`: 신곡 및 앨범 발표 (비트 싱크, 핫핑크, 발매일)
  3. `breaking-news`: 긴급 속보 (강렬한 타이포그래피, 레드 악센트)
  4. `record-achievement`: 빌보드/오리콘 차트 1위 및 기록 달성 (골드 트로피, 축하 이펙트)
  5. `entertainment`: 일반 연예 뉴스 및 트렌드
  6. `serious-news`: 건강, 활동 중단 등 진지한 소식 (차분하고 정돈된 톤앤매너)

---

## 🚀 빠른 시작 (Quick Start)

### 1. 환경 설정
Node.js (v20 이상 권장, Windows 11 호환) 환경에서 실행합니다.

```bash
# 종속성 설치
npm install
```

API 키를 사용하려면 `.env.example`을 복사하여 `.env`를 생성하고 키를 입력합니다. (API 키가 없어도 자동으로 Mock Provider가 동작하여 완전한 MP4가 생성됩니다.)
```bash
cp .env.example .env
```

### 2. 실행 명령어 (CLI)

```bash
# 1) 전체 타입스크립트 빌드 검증
npm run build

# 2) 파이프라인 단위/통합 테스트 (6개 테스트 검증)
npm test

# 3) Remotion Studio 웹 프리뷰 (브라우저에서 실시간 타임라인 확인)
npm run studio
# 또는
npm run dev

# 4) 뉴스 파일 입력을 통한 영상 생성 및 MP4 렌더링
npm run generate -- --input examples/sample-news.json

# 5) 뉴스 기사 URL 입력을 통한 자동 생성
npm run generate -- --url "https://news.example.com/kpop-article"

# 6) 특정 템플릿 지정 및 렌더링
npm run generate -- --input examples/sample-news.json --template concert

# 7) 샘플 콘서트 쇼츠 MP4 즉시 렌더링
npm run render
```

---

## 📁 프로젝트 구조

```text
kpop-shorts-generator/
├── src/
│   ├── components/            # 재사용 Remotion 비주얼 컴포넌트
│   │   ├── Hook.tsx           # 첫 1~2초 강력한 Hook 씬
│   │   ├── NewsScene.tsx      # 본문 뉴스 씬
│   │   ├── AnimatedCaption.tsx # Karaoke 하이라이트 모션 자막
│   │   ├── MotionBackground.tsx # 콘서트 네온 조명, 레이저, Y2K 그리드
│   │   └── Ending.tsx         # 댓글 유도 및 채널 구독 CTA
│   ├── templates/             # 6대 특화 템플릿
│   │   ├── Concert.tsx        # 콘서트 발표 (MVP 완성)
│   │   ├── Comeback.tsx
│   │   ├── BreakingNews.tsx
│   │   ├── RecordAchievement.tsx
│   │   ├── Entertainment.tsx
│   │   └── SeriousNews.tsx
│   ├── providers/             # AI Provider 추상화 및 구현체
│   │   ├── llm/               # LLM 인터페이스, OpenAI, MockLLM
│   │   ├── tts/               # TTS 인터페이스, ElevenLabs, OpenAI, MockTTS
│   │   └── image/             # Image 인터페이스, OpenAI DALL-E, MockImage
│   ├── services/              # 핵심 비즈니스 로직
│   │   ├── news/              # 뉴스 크롤링 및 파일 파싱
│   │   ├── factcheck/         # 공식 출처 사실 검증
│   │   ├── script/            # 대본 생성 및 타임라인 자동 조절
│   │   ├── audio/             # Audio Ducking 및 SFX 믹싱
│   │   ├── subtitle/          # 자막 타이밍 및 Karaoke 토큰화
│   │   └── render/            # Remotion 번들링 및 MP4 렌더링
│   ├── types/                 # 전역 TypeScript 인터페이스
│   └── Root.tsx               # Remotion Composition 루트
├── public/assets/             # 브라우저 및 렌더러용 정적 오디오 에셋
│   ├── bgm/                   # Future Pop K-pop BGM (.wav)
│   └── sfx/                   # pop, whoosh, impact, click 등 효과음 (.wav)
├── config/                    # JSON 설정 파일
│   ├── style.json             # 컬러, 자막, 폰트, 오디오 덕킹 설정
│   ├── voice.json             # 진행자 페르소나, 속도, Voice ID
│   └── templates.json         # 템플릿별 메타데이터
├── prompts/                   # LLM 프롬프트 가이드
├── examples/
│   └── sample-news.json       # 블랙핑크 도쿄돔 공연 샘플 뉴스
├── tests/
│   └── pipeline.test.ts       # 6종 파이프라인 통합 테스트
├── output/                    # 렌더링된 MP4 비디오 파일 저장소
├── docs/                      # 개발 문서 및 Agent 인수인계
│   ├── ARCHITECTURE.md
│   ├── ROADMAP.md
│   ├── PROGRESS.md
│   ├── DECISIONS.md
│   ├── HANDOFF.md
│   └── COST.md
├── AGENTS.md                  # 멀티 에이전트 개발 수칙
├── Dockerfile                 # 도커 배포 파일
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 🧪 테스트 및 렌더링 검증 결과

- **TypeScript 빌드**: 에러 0건 (`npm run build`)
- **파이프라인 테스트**: 6개 테스트 통과 (`npm test`)
- **렌더링 샘플**: `output/sample-concert.mp4` (1080x1920, 30fps, ~21초)
