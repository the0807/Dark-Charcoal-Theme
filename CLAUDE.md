# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

**Dark Charcoal Theme**은 VS Code 컬러 테마 익스텐션이자 [Orca](https://github.com/stablyai/orca) 테마 플러그인입니다. 빌드 단계와 런타임 코드가 없으며, 핵심 작업물은 테마 JSON 파일 하나입니다.

## 명령어

```bash
npm run build:orca # VS Code 테마에서 Orca 플러그인 파일 생성
npm run validate   # 테마 검증 (의존성 설치 불필요)
vsce ls            # 패키지에 포함될 파일 확인
vsce package       # .vsix 생성
```

미리보기는 VS Code에서 `F5`를 눌러 Extension Development Host 창으로 확인합니다.

## 구조

- `themes/Dark Charcoal Theme-color-theme.json` - 직접 수정하는 유일한 테마 파일
- `package.json` - 메타데이터, 글꼴, 아이콘, Git 자동 fetch 기본 설정(`configurationDefaults`), 함께 설치되는 익스텐션(`extensionPack`)
- `orca-plugin.json`, `orca/` - 생성되는 Orca 플러그인 파일
- `scripts/build-orca-theme.js` - Orca 플러그인 파일 생성 스크립트
- `scripts/validate-theme.js` - 테마 검증 스크립트
- `.github/workflows/publish.yml` - Marketplace 배포와 GitHub Release 업로드

## 테마 파일

주석이 있는 JSON(JSONC)이라 `JSON.parse`로 바로 읽을 수 없습니다. 색상 그룹마다 한국어 주석으로 역할을 적습니다.

- `colors` - UI 색상
- `tokenColors` - TextMate 스코프 기반 구문 강조
- `semanticTokenColors` - 언어 서버 기반 구문 강조. `tokenColors`보다 우선 적용됨

### 배경과 강조색

| 용도 | 색상 |
| --- | --- |
| 기본 배경 (에디터, 사이드바, 패널, 터미널 등) | `#212121` |
| 떠 있는 위젯 (메뉴, 알림, 팝업, 명령 팔레트) | `#2A2A2A` |
| 입력창, 드롭다운 | `#313131` |
| 선택된 줄 (목록, 명령 팔레트, 자동완성) | `#0078D480` |
| 포커스가 없는 목록의 선택된 줄 | `#333333` |
| 구분선 | `#333333` |
| 위젯 테두리 | `#454545` |
| 강조색 (포커스, 버튼, 활성 표시) | `#0078D4` |

### 구문 색상

키워드, 함수, 타입, 정규식, 태그는 터미널 ANSI 팔레트와 같은 색을 사용합니다. 한쪽을 바꾸면 다른 쪽도 함께 확인합니다.

| 용도 | 색상 |
| --- | --- |
| 키워드, `this`, `self` | `#C792EA` |
| 함수 | `#82AAFF` |
| 타입, 태그 속성, CSS 선택자 | `#FFCB6B` |
| 문자열 | `#9EDBA5` |
| 변수 | `#F8F8F2` |
| 매개변수 | `#F2A272` |
| 숫자, 언어 상수, 상수 변수, enum 멤버 | `#D7BA7D` |
| 속성, 객체 키, YAML 키 | `#9CDCFE` |
| 정규식, 이스케이프 문자 | `#8BE9FD` |
| 태그 | `#FF6E6E` |
| 주석 | `#909090` |

### 색상 수정 규칙

- 형식은 `#RRGGBB` 또는 `#RRGGBBAA`만 사용합니다.
- 글자색은 배경과의 대비가 4.5 이상이어야 합니다. `terminal.ansiBlack`은 주로 배경으로 쓰이는 색이라 예외입니다.
- 같은 색상 키나 스코프를 두 번 정의하지 않습니다.
- 새로운 글자색/배경색 조합을 추가하면 `scripts/validate-theme.js`의 대비 검사 목록에도 넣습니다.
- 수정 후 `npm run build:orca`와 `npm run validate`를 실행합니다. 존재하지 않는 색상 키는 검사하지 않으므로 키 이름은 직접 확인합니다.

## Orca 플러그인

- `orca-plugin.json`, `orca/theme.json`, `orca/terminal.json`은 직접 수정하지 않습니다. 테마나 `package.json`을 고친 뒤 `npm run build:orca`로 다시 생성하며, 최신이 아니면 검증이 실패합니다.
- `orca/images/`는 Orca 플러그인 페이지에 나오는 이미지입니다. `cover.png`가 대표 이미지이고 나머지는 스크린샷입니다. `cover.png`는 차콜 배경에 로고, 이름, 설명과 `chat.png`를 합친 이미지라 `chat.png`를 새로 찍으면 함께 다시 만듭니다. 구문 색이나 배경이 크게 바뀌면 새로 찍습니다.
- Orca 색 항목과 VS Code 색상 키의 연결은 `scripts/build-orca-theme.js`의 `APP_TOKENS`에서 바꿉니다.
- Orca는 `semanticTokenColors`와 공백이 있는 스코프를 읽지 않습니다. 파이썬, YAML은 Orca 자체 토큰 이름을 쓰므로 `EDITOR_TOKENS`로 색을 맞춥니다.
- Orca는 다크 모드 채팅 배경에 글자색을 5% 섞습니다. 섞인 결과가 `#212121`이 되도록 `--background`만 `#161616`으로 낮춰 생성합니다.
- 파이썬 함수는 Orca가 클래스와 같은 토큰으로 처리해 타입 색으로 나옵니다.

## package.json 주의사항

- 익스텐션은 `extensionDependencies`가 아니라 `extensionPack`에 추가합니다. 그래야 사용자가 개별적으로 끄거나 제거할 수 있습니다.
- `configurationDefaults`의 `git.autofetch: "all"`은 의도적으로 켜 둔 설정이므로 제거하지 않습니다.
- 익스텐션 목록이 바뀌면 `README.md`의 표도 함께 수정합니다.

## 배포

1. `package.json`의 `version`을 올리고 `npm run build:orca`를 실행한 뒤, `CHANGELOG.md`에 변경 내역을 영어로 추가합니다.
2. 커밋 후 같은 버전의 `vX.Y.Z` 태그를 푸시합니다.

`v*` 태그를 푸시하면 **Marketplace에 자동으로 배포됩니다**. 태그와 `package.json`의 버전이 다르면 검증 단계에서 중단됩니다. 배포에는 저장소 secret `VSCE_PAT`가 필요합니다.

Orca 커뮤니티 카탈로그는 저장소의 `orca-plugin` 토픽과 최신 `vX.Y.Z` 태그를 보고 새 버전을 직접 가져갑니다. 등록 상태는 `https://orca.dev/plugins/the0807/Dark-Charcoal-Theme`에서 확인합니다.
