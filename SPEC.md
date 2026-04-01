# Snake-114 規格書（學習用）

> 本文件描述「目前程式碼已實作的行為」，目的在幫助學習與理解，不是產品需求草案。

## 1. 專案目的與範圍

- 專案為瀏覽器版貪食蛇（Snake）小遊戲。
- 使用純前端技術：`HTML + CSS + JavaScript`。
- 遊戲邏輯全部集中在 `main.js`，不依賴外部函式庫。

不在目前範圍內：
- 排行榜/最高分保存
- 關卡系統
- 手機觸控控制
- 音效/動畫系統

---

## 2. 檔案結構與責任

### 2.1 `index.html`

負責 UI 骨架：
- `#gameBoard`：30x30 遊戲格子容器
- `#controls`：控制列
  - `#startBtn`：開始/重開
  - `#pauseBtn`：暫停/繼續
  - `#score`：分數顯示

並在頁面底部載入 `main.js`。

### 2.2 `style.css`

負責視覺樣式：
- 版面：畫面置中、深色背景
- 棋盤：`600x600`、CSS Grid、30 列 x 30 行
- 格子類別：
  - `.snake`：蛇身（白色）
  - `.food`：食物（紅色）

### 2.3 `main.js`

負責遊戲核心：
- 狀態管理（蛇、方向、食物、分數、速度、計時器）
- 主迴圈（更新 + 繪製）
- 鍵盤輸入
- Start/Pause 操作

---

## 3. 資料模型（State Model）

## 常數
- `GRID_SIZE = 30`

## 主要狀態變數
- `snake: Array<{x:number, y:number}>`
  - 蛇身座標陣列，索引 `0` 為蛇頭。
- `direction: {x:number, y:number}`
  - 當前移動方向（實際生效方向）。
- `nextDirection: {x:number, y:number}`
  - 下一步要套用的方向（由鍵盤輸入更新）。
- `food: {x:number, y:number}`
  - 食物座標。
- `score: number`
  - 目前分數。
- `speed: number`
  - `setInterval` 的毫秒間隔，數值越小越快。
- `gameInterval: number | null`
  - 計時器句柄；`null` 代表目前未在跑 tick（例如暫停）。
- `isRunning: boolean`
  - 遊戲是否處於「未結束」狀態。`false` 表示 Game Over。

---

## 4. 畫面與互動規格

## 4.1 初始化
- 頁面載入時會先執行 `initBoard()`。
- 會建立 `30 x 30 = 900` 個 `.cell` 格子，附帶 `data-x`, `data-y`。

## 4.2 按鈕
- Start：
  - 重設遊戲狀態（蛇位置、方向、食物、分數、速度）。
  - 啟動新的主迴圈計時器。
- Pause：
  - 若遊戲未結束且目前在跑，清除計時器（暫停）。
  - 若遊戲未結束且目前暫停，重啟計時器（繼續）。

## 4.3 鍵盤
- 支援 `ArrowUp/Down/Left/Right`。
- 不允許 180 度反向（例如向右時直接改向左）。
- 輸入更新 `nextDirection`，在下一個 `moveSnake()` 生效。

---

## 5. 遊戲流程（Runtime Flow）

## 5.1 啟動流程 (`startGame`)
1. 清理舊計時器。
2. 重建棋盤格子（`initBoard`）。
3. 設定初始蛇：`[{2,0},{1,0},{0,0}]`。
4. 初始方向：向右 `({x:1,y:0})`。
5. 產生食物座標（`randomFood`）。
6. 分數歸零、速度設為 `200ms`。
7. `isRunning = true`。
8. 更新分數文字。
9. 啟動 `setInterval(gameLoop, speed)`。

## 5.2 每個 Tick (`gameLoop`)
1. 若 `isRunning === false`，直接 return。
2. `update()`：推進狀態。
3. `draw()`：重繪食物與蛇。

## 5.3 更新階段 (`update`)
1. 以 `moveSnake()` 計算新蛇頭：
   - 套用 `nextDirection` 到 `direction`
   - 新座標經 `wrapPosition()` 做邊界傳送
2. 用 `isCollision(newHead)` 檢查是否撞到蛇身：
   - 若是：停止計時器、`isRunning=false`、顯示 `alert('Game Over')`
3. 若未碰撞：
   - `snake.unshift(newHead)` 先加頭
   - `handleFood(newHead)`
     - 吃到食物：分數 +1、重生食物、`speed = max(10, speed-2)`，並重設 interval
     - 沒吃到：`snake.pop()` 移除尾巴

## 5.4 繪製階段 (`draw`)
1. `clearBoard()`：移除全部格子的 `snake/food` class
2. `drawFood()`：在食物格加上 `food`
3. `drawSnake()`：遍歷蛇身格子加上 `snake`

---

## 6. 遊戲規則（實作版本）

1. 地圖尺寸為 30x30。
2. 穿牆規則：從邊界出去會從對側出現（非死亡）。
3. 死亡條件：只檢查「撞到自己」。
4. 吃食物後：
   - 分數 +1
   - 蛇長度 +1（該回合不 pop）
   - 速度加快（每次 interval 減 2ms，最低 10ms）
5. 可重開：按 Start 會完全重置一局。

---

## 7. 事件與狀態轉移

可視為三種主要狀態：
- `Ready/Over`：`isRunning=false`（初始化後直到按 Start，或 Game Over 後）
- `Running`：`isRunning=true` 且 `gameInterval != null`
- `Paused`：`isRunning=true` 且 `gameInterval == null`

轉移：
- `Start`：`Ready/Over -> Running`
- `Pause`：`Running -> Paused`
- `Pause`（再次按）：`Paused -> Running`
- `Self Collision`：`Running -> Ready/Over`

---

## 8. 已知限制與注意事項（對照程式碼）

1. **食物可能生成在蛇身上**
   - `randomFood()` 只隨機座標，未避開蛇身。
   - 結果：可能出現食物被蛇覆蓋、玩家暫時看不到食物。

2. **碰撞判定時機屬於目前實作選擇**
   - 先檢查 `isCollision(newHead)`，再 `unshift/pop`。
   - 某些 Snake 變體允許「頭進入本回合會移走的尾格」；本實作可能把該情況視為碰撞。

3. **Pause 按鈕沒有文字切換**
   - UI 按鈕固定顯示 `Pause`，不顯示目前是暫停或繼續狀態。

4. **Start 後首次繪製依賴第一個 tick**
   - `startGame()` 沒有立即呼叫 `draw()`；首幀在 interval 觸發後才畫出。

5. **Game Over 使用 `alert`**
   - 為同步阻塞提示，UX 較簡單直接。

---

## 9. 驗證清單（手動測試）

1. 載入頁面：看到棋盤與按鈕、分數顯示 `Score: 0`。
2. 按 Start：蛇開始向右移動。
3. 按方向鍵：可轉向；不得直接反向。
4. 蛇穿越邊界：會從對邊出現。
5. 吃到食物：分數增加、蛇變長、速度變快。
6. 按 Pause：蛇停止；再按一次恢復。
7. 自撞：跳出 `Game Over`，遊戲停止。
8. 再按 Start：重置為新的一局。

---

## 10. 讀碼建議（學習路徑）

建議閱讀順序：
1. `startGame`（先看初始狀態怎麼建立）
2. `gameLoop -> update -> draw`（理解每一幀）
3. `moveSnake / wrapPosition / isCollision`（理解規則）
4. `handleFood`（理解分數與速度）
5. `togglePause / handleKey`（理解互動）

若要延伸學習，可先從「避免食物生成在蛇身」與「改成非阻塞 Game Over UI」兩項開始。