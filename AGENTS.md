# ARGO 작업 메모 (AI 공용)

## PC 드라이브 구성 (2026-12-13부터)
- **C:** 새로 설치한 M.2 SSD. 지금 쓰는 윈도우.
- **D:** ARGO 프로젝트와 작업 저장 공간. 프로젝트 루트는 `D:\ARGO`. 새 파일과 설치물도 우선 D에 둔다.
- **E:** 기존 E 하드디스크가 사라지기 전의 C(SSD)를 E로 옮겨 둔 드라이브. 예전 `E:\ARGO`가 아니다. 남은 공간이 거의 없으니 쓰지 않는다.
- 예전 E 드라이브(옛 `E:\ARGO`)는 복구하지 못했다. 스크립트나 문서에 `E:\ARGO` 경로가 남아 있으면 `D:\ARGO`로 바꾼다.

## 경로
- Unity 프로젝트: `D:\ARGO` (에디터 6000.6.10f1, 설치 위치 `D:\UnityEditors`)
- 배포 스크립트: `D:\ARGO\Deploy` (`deploy.ps1`은 스크립트 위치 기준으로 프로젝트 폴더를 찾음)
- 서버(Cloudflare Worker): `D:\ARGO\server`
- 웹 배포 저장소: GitHub `sucksam33-beep/argo` (gh-pages)

## 규칙
- 코드는 MMDD-HHMM 형식.
- 토큰이나 비밀번호를 새로 만들거나 화면에 출력하지 않는다.
- 게임 UI 글자에 가운데 점(·)을 쓰지 않는다.
