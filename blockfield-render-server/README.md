# Blockfield 온라인 멀티플레이(Render)

## 파일
- `blockfield_multiplayer.html`: GitHub Pages 등에 올릴 게임 파일
- `blockfield-render-server/`: Render에 배포할 Node.js WebSocket 서버

## Render 배포
1. GitHub 저장소를 만들고 `blockfield-render-server` 폴더 안의 `package.json`, `server.js`, `render.yaml`을 저장소 루트에 올립니다.
2. Render에서 **New + → Web Service**를 선택하고 해당 저장소를 연결합니다.
3. Runtime은 Node, Build Command는 `npm install`, Start Command는 `npm start`로 설정합니다.
4. 배포가 끝나면 `https://서비스이름.onrender.com` 주소를 복사합니다.

## 접속
1. 게임 HTML을 브라우저에서 엽니다.
2. 오른쪽 위 온라인 멀티플레이의 서버 주소에 `wss://서비스이름.onrender.com`을 입력하고 연결합니다.
3. 친구도 같은 서버 주소와 같은 방 코드를 입력합니다.

## 현재 멀티 기능 및 제한
- 같은 방 플레이어의 위치와 방향을 실시간 공유합니다.
- 블록 설치/파괴 결과를 공유하고 방이 유지되는 동안 변경 블록을 서버에 보관합니다.
- 방을 비우면 메모리의 방 데이터가 사라집니다. 영구 월드 저장, 인벤토리/체력 동기화, 몬스터 동기화, 계정/비밀번호, 치트 방지 기능은 아직 포함되지 않았습니다.
- 첫 접속자가 월드 시드를 결정합니다. 나중에 접속한 플레이어는 서버가 보내는 변경 블록을 적용합니다. 기존 각 플레이어의 개인 저장 월드가 이미 만들어져 있다면 새 멀티 월드를 시작해 주세요.
- Render 무료 인스턴스는 일정 시간 유휴 상태에서 잠들 수 있어 첫 연결에 시간이 걸릴 수 있습니다.
