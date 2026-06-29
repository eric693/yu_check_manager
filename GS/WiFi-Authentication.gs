// WiFi-Authentication.gs - WiFi 認證打卡功能

// ==================== WiFi 管理 ====================

const SHEET_WIFI_CONFIG = "WiFi設定";

/**
 * 取得或建立 WiFi 設定試算表
 */
function getWiFiConfigSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_WIFI_CONFIG);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_WIFI_CONFIG);
    
    const headers = [
      "WiFi名稱(SSID)",
      "MAC地址(BSSID)", 
      "地點名稱",
      "啟用狀態",
      "建立時間",
      "備註"
    ];
    
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.getRange(1, 1, 1, headers.length).setBackground("#10b981");
    sheet.getRange(1, 1, 1, headers.length).setFontColor("#ffffff");
    sheet.setFrozenRows(1);
    
    Logger.log("✅ 建立 WiFi 設定試算表");
  }
  
  return sheet;
}

/**
 * 新增 WiFi 設定
 */
function addWiFiConfig(wifiData) {
  try {
    Logger.log('📶 新增 WiFi 設定');
    
    const sheet = getWiFiConfigSheet();
    const data = sheet.getDataRange().getValues();
    
    // 驗證必填欄位
    if (!wifiData.ssid) {
      return { success: false, message: "缺少 WiFi 名稱（SSID）" };
    }
    
    // 檢查是否已存在相同的 SSID
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(wifiData.ssid).trim()) {
        return { success: false, message: "此 WiFi 名稱已存在" };
      }
    }
    
    const now = new Date();
    
    const row = [
      String(wifiData.ssid).trim(),                    // WiFi名稱(SSID)
      String(wifiData.bssid || "").trim(),             // MAC地址(BSSID)
      String(wifiData.locationName || "").trim(),      // 地點名稱
      "啟用",                                           // 啟用狀態
      now,                                              // 建立時間
      String(wifiData.note || "").trim()               // 備註
    ];
    
    sheet.appendRow(row);
    
    Logger.log(`✅ 新增 WiFi 設定: ${wifiData.ssid}`);
    
    return { success: true, message: "WiFi 設定新增成功" };
    
  } catch (error) {
    Logger.log("❌ 新增 WiFi 設定失敗: " + error);
    return { success: false, message: error.toString() };
  }
}

/**
 * 取得所有 WiFi 設定
 */
function getAllWiFiConfigs() {
  try {
    const sheet = getWiFiConfigSheet();
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    
    const configs = [];
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][3] === "啟用") {  // 只返回啟用的 WiFi
        const config = {
          ssid: data[i][0],
          bssid: data[i][1],
          locationName: data[i][2],
          status: data[i][3],
          createdAt: data[i][4],
          note: data[i][5]
        };
        configs.push(config);
      }
    }
    
    return { success: true, data: configs };
    
  } catch (error) {
    Logger.log("❌ 取得 WiFi 設定失敗: " + error);
    return { success: false, message: error.toString() };
  }
}

/**
 * 驗證 WiFi（打卡時呼叫）
 */
function validateWiFi(ssid, bssid) {
  try {
    Logger.log(`🔍 驗證 WiFi: SSID=${ssid}, BSSID=${bssid}`);
    
    const sheet = getWiFiConfigSheet();
    const data = sheet.getDataRange().getValues();
    
    // 跳過標題列
    for (let i = 1; i < data.length; i++) {
      const configSSID = String(data[i][0]).trim();
      const configBSSID = String(data[i][1]).trim();
      const status = data[i][3];
      
      // 必須是啟用狀態
      if (status !== "啟用") continue;
      
      // SSID 必須匹配
      if (configSSID !== ssid) continue;
      
      // 如果有設定 BSSID，則 BSSID 也必須匹配
      if (configBSSID && configBSSID !== "" && configBSSID !== bssid) {
        Logger.log(`⚠️ BSSID 不符: 設定=${configBSSID}, 實際=${bssid}`);
        continue;
      }
      
      Logger.log(`✅ WiFi 驗證通過: ${configSSID}`);
      return { 
        success: true, 
        locationName: data[i][2] || configSSID 
      };
    }
    
    Logger.log('❌ WiFi 驗證失敗：未找到匹配的設定');
    return { success: false, message: "此 WiFi 未授權打卡" };
    
  } catch (error) {
    Logger.log("❌ 驗證 WiFi 失敗: " + error);
    return { success: false, message: error.toString() };
  }
}

/**
 * 停用 WiFi 設定
 */
function disableWiFiConfig(ssid) {
  try {
    const sheet = getWiFiConfigSheet();
    const data = sheet.getDataRange().getValues();
    
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(ssid).trim()) {
        sheet.getRange(i + 1, 4).setValue("停用");
        Logger.log(`✅ 停用 WiFi: ${ssid}`);
        return { success: true, message: "WiFi 已停用" };
      }
    }
    
    return { success: false, message: "找不到該 WiFi 設定" };
    
  } catch (error) {
    Logger.log("❌ 停用 WiFi 失敗: " + error);
    return { success: false, message: error.toString() };
  }
}

Logger.log('✅ WiFi 認證功能已載入');