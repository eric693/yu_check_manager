// config.js

const API_CONFIG = {
  // 正式環境的 API URL
  apiUrl: "https://script.google.com/macros/s/AKfycbxNTtTeSydlEqrZbZc-S_tj9cWy2HEn4_llKpyPRX5MtM_i0S2QudwKNiKxSPy412vqdw/exec",
  
  // 新增回呼網址
  redirectUrl: "https://eric693.github.io/yu_check_manager/",

  // LINE Login channel ID（公開資訊，可放前端）
  // 填入後按下登入會直接在瀏覽器組出授權網址，省掉一次 Apps Script 往返；
  // 留空則自動退回呼叫後端 getLoginUrl。
  lineChannelId: "2008534361"
  // 你也可以在這裡加入其他設定，例如：
  // timeout: 5000,
  // version: 'v4.2.2'
};
// 👇 新增：為了兼容性，同時定義全域變數 apiUrl
const apiUrl = API_CONFIG.apiUrl;
