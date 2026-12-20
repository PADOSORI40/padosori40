# 파도소리 40주년 홈커밍 데이 사이트

## 내용 바꾸기
- **data.js** 하나만 고치면 됩니다. (일시, 장소, 소개글, 공연 순서, 영상, 사진)
- **영상**: 유튜브에 올리고(일부공개 가능) 주소의 `v=` 뒤 11자리를 `VIDEOS`의 `id`에 넣기
- **사진**: `photos/` 폴더에 넣고 `PHOTOS`에 `{ src: "photos/파일명.jpg", caption: "설명", group: "무대" }` 추가

## GitHub Pages로 공개하기
1. GitHub에서 새 저장소 만들기 (예: `padosori40`, Public)
2. "uploading an existing file" 클릭 → 이 폴더의 파일 전부 끌어다 놓기 → Commit
3. 저장소 Settings → Pages → Branch: `main` / `(root)` 선택 → Save
4. 1~2분 뒤 `https://<아이디>.github.io/padosori40/` 에서 확인
