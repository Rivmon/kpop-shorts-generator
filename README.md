# 🎵 K-Pop Shorts Generator

> **Remotion + OpenAI GPT-4o + ElevenLabs + FFmpeg** 기반의 전자동 일본어 K-Pop 쇼츠/릴스/틱톡 비디오 생성기

---

## 📌 프로젝트 소개

`kpop-shorts-generator`는 최신 K-Pop 뉴스 기사 URL 하나만 입력하면, **뉴스 팩트체크부터 일본어 쇼츠 대본 작성, 자연스러운 일본어 TTS 음성 합성, DALL-E 3 비주얼 생성, 그리고 1080x1920 세로형 쇼츠 비디오 렌더링까지 원클릭으로 자동 생성**하는 올인원 파이프라인 프로젝트입니다.

---

## ⚡ 빠른 시작 (Quick Start)

### 1. 환경 변수 설정
`.env.example`을 복사하여 `.env`를 생성하고 API 키를 입력합니다.
```bash
cp .env.example .env
```

`.env` 파일 내용:
```env
# OpenAI API Key (대본 생성 및 DALL-E 3 이미지 생성)
OPENAI_API_KEY=sk-...

# ElevenLabs API Key (고품질 일본어 TTS)
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# 기본 렌더링 옵션
DEFAULT_FPS=30
DEFAULT_WIDTH=1080
DEFAULT_HEIGHT=1920
```

### 2. 패키지 설치
```bash
npm install
```

### 3. 쇼츠 자동 생성 실행
```bash
# 뉴스 기사 URL로 자동 생성 및 렌더링
npm run generate -- --url "https://entertain.naver.com/read?oid=..."

# 템플릿 지정 생성 (breaking-news, comeback, concert)
npm run generate -- --url "뉴스기사URL" --template comeback

# 렌더링 전 애셋 및 대본만 먼저 생성 (프리뷰 모드용)
npm run generate -- --url "뉴스기사URL" --skip-render
```

### 4. Remotion Studio에서 실시간 프리뷰
```bash
npm run preview
```
브라우저에서 자막 타이밍, 애니메이션, BGM 싱크를 직접 확인하고 실시간으로 수정할 수 있습니다.

---

## ⚙️ 설정 파일 (무코드 커스텀)

소스 코드를 수정하지 않고도 `config/` 디렉토리의 JSON 파일로 모든 스타일과 목소리를 변경할 수 있습니다.

### 🎙️ `config/voice.json` (음성 설정)
```json
{
  "provider": "elevenlabs",
  "fallbackProvider": "openai",
  "elevenlabs": {
    "voiceId": "21m00Tcm4TlvDq8ikWAM",
    "modelId": "eleven_multilingual_v2",
    "voiceSettings": {
      "stability": 0.5,
      "similarity_boost": 0.8,
      "style": 0.1,
      "use_speaker_boost": true
    }
  },
  "openai": {
    "model": "tts-1",
    "voice": "nova",
    "speed": 1.1
  }
}
```

### 🎨 `config/style.json` (자막 & 영상 스타일 설정)
```json
{
  "defaultTemplate": "breaking-news",
  "video": {
    "fps": 30,
    "width": 1080,
    "height": 1920
  },
  "colors": {
    "primary": "#FF1493",
    "secondary": "#FFE600",
    "accent": "#00F0FF",
    "background": "#0D0D15"
  },
  "caption": {
    "fontFamily": "'Noto Sans JP', sans-serif",
    "fontSize": 58,
    "fontWeight": "900",
    "strokeColor": "#000000",
    "strokeWidth": 8,
    "highlightColor": "#FFE600",
    "positionBottomPercent": 18
  },
  "bgm": {
    "enabled": true,
    "file": "bgm/kpop-beat.mp3",
    "volume": 0.12
  }
}
```

---

## 📂 프로젝트 구조

```text
kpop-shorts-generator/
├── src/
│   ├── components/
│   │   ├── Hook.tsx             # 0~5초 이탈 방지용 인트로 훅 컴포넌트
│   │   ├── NewsScene.tsx        # 본문 핵심 씬 (포인트 뱃지, 켄 번스 효과)
│   │   ├── AnimatedCaption.tsx  # 스프링 팝업 자막 및 외곽선 스트로크
│   │   └── Ending.tsx           # 댓글 유도 및 구독 CTA 엔딩 컴포넌트
│   ├── services/
│   │   ├── config.ts            # JSON 설정 로더
│   │   ├── news.ts              # 뉴스 기사 크롤링 및 파싱
│   │   ├── openai.ts            # GPT-4o 일본어 대본 생성 및 TTS 폴백
│   │   ├── tts.ts               # ElevenLabs TTS & 오디오 길이 측정
│   │   └── image.ts             # DALL-E 3 9:16 비주얼 생성
│   ├── templates/
│   │   ├── breaking-news.tsx    # 긴급 속보 테마 (레드 & 옐로우)
│   │   ├── comeback.tsx         # 컴백 및 신보 테마 (네온 핑크 & 사이언)
│   │   └── concert.tsx          # 콘서트 & 라이브 테마 (일렉트릭 퍼플 & 골드)
│   ├── types/
│   │   └── index.ts             # TypeScript 인터페이스 정의
│   ├── Root.tsx                 # Remotion Composition 정의
│   └── index.ts                 # Remotion Entrypoint
├── assets/                      # Remotion 번들에 포함될 정적 에셋
│   ├── bgm/                     # 배경 음악 MP3
│   ├── fonts/                   # 일본어 폰트
│   └── sfx/                     # 효과음
├── config/
│   ├── voice.json               # TTS 보이스 설정
│   └── style.json               # 자막 크기, 위치, 템플릿 색상
├── scripts/
│   └── generate.ts              # 엔드투엔드 파이프라인 CLI 스크립트
├── output/                      # 최종 렌더링된 MP4 비디오
├── temp/                        # 생성된 음성 및 이미지 임시 디렉토리
├── .env.example
├── remotion.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## 🚀 GitHub 저장소 연결 방법

새 GitHub Private 저장소를 생성하고 아래 명령어로 연결합니다:

```bash
cd D:\Git\kpop-shorts-generator
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/kpop-shorts-generator.git
git branch -M main
git push -u origin main
```
