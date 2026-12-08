---
name: teeniping-character-images
description: >-
  원본 티니핑 이미지(예: download/<캐릭터>.webp)를 바탕으로 1단계 아기핑(<id>_1.png),
  2단계 꼬마핑(<id>_2.png), 3단계 로얄핑(<id>_3.png) 3가지 투명 배경 PNG 이미지를 생성하여
  assets/images/에 저장할 때 사용합니다.
---

# 티니핑 3단계 캐릭터 이미지 생성 스킬

원본 티니핑 캐릭터 이미지를 참조해 게임에서 사용하는 3가지 성장 단계(`아기핑`, `꼬마핑`, `로얄핑`)의 `600×600` 투명 배경 RGBA PNG를 일관된 스타일로 제작합니다.

## 캐릭터 ID 매핑

`js/data.js` 및 `assets/images/README.md`의 규칙을 따릅니다.

| 캐릭터 | ID (`<id>`) | 1단계 (아기핑) | 2단계 (꼬마핑) | 3단계 (로얄핑) |
| :--- | :--- | :--- | :--- | :--- |
| 하츄핑 | `hachu` | `hachu_1.png` | `hachu_2.png` | `hachu_3.png` |
| 방글핑 | `bangle` | `bangle_1.png` | `bangle_2.png` | `bangle_3.png` |
| 믿어핑 | `believe` | `believe_1.png` | `believe_2.png` | `believe_3.png` |
| 차차핑 | `chacha` | `chacha_1.png` | `chacha_2.png` | `chacha_3.png` |
| 라라핑 | `lala` | `lala_1.png` | `lala_2.png` | `lala_3.png` |
| 트러핑 | `tru` | `tru_1.png` | `tru_2.png` | `tru_3.png` |
| 뽀니핑 | `bboni` | `bboni_1.png` | `bboni_2.png` | `bboni_3.png` |
| 아름핑 | `areum` | `areum_1.png` | `areum_2.png` | `areum_3.png` |
| 이클립스핑 | `eclipse` | `eclipse_1.png` | `eclipse_2.png` | `eclipse_3.png` |
| 사뿐핑 | `sappun` | `sappun_1.png` | `sappun_2.png` | `sappun_3.png` |
| 맛나핑 | `manna` | `manna_1.png` | `manna_2.png` | `manna_3.png` |

> 새 캐릭터가 추가된 경우 `js/data.js`의 `TEENIPING_DATA.pets` 키를 확인합니다.

---

## 작업 절차

### 1단계: 원본 및 스타일 참조 이미지 확인
- `read_file`로 원본 이미지(예: `download/<캐릭터명>.webp`)와 기존 스타일 참조 이미지(`assets/images/hachu_1.png`, `assets/images/hachu_2.png`)를 확인합니다.
- 원본 이미지에서 유지해야 할 핵심 특징(피부 톤, 눈 색, 헤어스타일/색상, 보석·리본·심볼 장식 등)을 정리합니다.

### 2단계: 아기핑·꼬마핑 이미지 생성 (`image-generator` 병렬 호출)
두 개의 `image-generator` 서브에이전트를 동시에 호출합니다.

1. **1단계 아기핑 (`<id>_1`) 프롬프트 핵심 요소**:
   - 참조 이미지 1: 원본 캐릭터 이미지 (`download/<캐릭터명>.webp`)
   - 참조 이미지 2: `assets/images/hachu_1.png` (체형/포즈/스타일 참고)
   - 특징: 큰 머리와 작은 몸의 아기 비율, 바닥에 앉아 한 손을 살짝 흔드는 포즈, 캐릭터 메인 컬러의 아기 우주복(원지) + 상징 아이콘이 들어간 작은 턱받이 + 노란 공갈젖꼭지(쪽쪽이).
   - 렌더링: 고품질 3D CGI 애니메이션 스타일, 순수 단색 흰색(`#FFFFFF`) 배경, 1:1 비율, 전신이 잘리지 않게 중앙 배치.

2. **2단계 꼬마핑 (`<id>_2`) 프롬프트 핵심 요소**:
   - 참조 이미지 1: 원본 캐릭터 이미지 (`download/<캐릭터명>.webp`)
   - 참조 이미지 2: `assets/images/hachu_2.png` (체형/포즈/스타일 참고)
   - 특징: 유아/어린이 비율, 두 발로 서서 밝게 웃으며 한 손을 들어 인사하는 포즈(쪽쪽이 제거), 캐릭터 컬러와 장식(카라·보석·리본 등)을 반영한 귀여운 원피스/의상.
   - 렌더링: 고품질 3D CGI 애니메이션 스타일, 순수 단색 흰색(`#FFFFFF`) 배경, 1:1 비율, 전신이 잘리지 않게 중앙 배치.

### 3단계: 600×600 투명 배경 PNG 변환 ([process_teeniping_image.py](./scripts/process_teeniping_image.py))
`image-generator`가 생성한 파일 경로와 원본 로얄핑 이미지를 각각 스크립트로 처리해 `assets/images/`에 저장합니다.

```powershell
# 1단계 아기핑 (흰 배경 flood-fill 제거 + 600x600 RGBA PNG)
python .agents/skills/teeniping-character-images/scripts/process_teeniping_image.py "<생성된_아기핑_경로>" "assets/images/<id>_1.png" --remove-bg

# 2단계 꼬마핑 (흰 배경 flood-fill 제거 + 600x600 RGBA PNG)
python .agents/skills/teeniping-character-images/scripts/process_teeniping_image.py "<생성된_꼬마핑_경로>" "assets/images/<id>_2.png" --remove-bg

# 3단계 로얄핑 (이미 투명 배경인 경우 --remove-bg 생략, 흰 배경이면 --remove-bg 추가)
python .agents/skills/teeniping-character-images/scripts/process_teeniping_image.py "download/<캐릭터명>.webp" "assets/images/<id>_3.png"
```

### 4단계: 시각적 검증 및 기록
1. `read_file`로 `assets/images/<id>_1.png`, `<id>_2.png`, `<id>_3.png`를 모두 확인하여 잘림, 비율 왜곡, 배경 잔여물이 없는지 검증합니다.
2. `.agents/progress.md`와 `.agents/log.md`에 생성 결과와 검증 내용을 기록합니다.
