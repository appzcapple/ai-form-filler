// 多语言支持配置
const languages = {
  en: {
    name: "AI Form Filler",
    description: "Upload document photos, automatically recognize information, and intelligently fill out forms",
    appTitle: "AI Form Filler",
    uploadSection: "Upload Document Photo",
    dragDropText: "Drag and drop image here or",
    selectFileBtn: "Select File",
    changeImageBtn: "Change Image",
    modelProviderSection: "Model Provider",
    qwenProvider: "Alibaba Qwen",
    openaiProvider: "OpenAI",
    customProvider: "Custom Provider",
    customProviderSection: "Custom Provider Settings",
    customApiUrlLabel: "API URL:",
    customApiUrlPlaceholder: "Enter API URL",
    customVisionModelLabel: "Vision Model Name:",
    customVisionModelPlaceholder: "Enter vision model name",
    customTextModelLabel: "Text Model Name:",
    customTextModelPlaceholder: "Enter text model name",
    customApiKeyPlaceholder: "Enter your Custom Provider API Key",
    saveCustomSettingsBtn: "Save Settings",
    customSettingsSaved: "Custom settings saved",
    customSettingsIncomplete: "Please fill in all required fields",
    apiSection: "API Settings",
    apiKeyLabel: "API Key:",
    apiKeyPlaceholder: "Enter your API Key",
    qwenApiKeyPlaceholder: "Enter your Qwen API Key",
    openaiApiKeyPlaceholder: "Enter your OpenAI API Key",
    saveBtn: "Save",
    downloadCsvBtn: "Download CSV",
    apiKeySaved: "API Key saved",
    invalidApiKey: "Please enter a valid API Key",
    processSection: "Process Image & Auto Fill Form",
    processBtn: "Two-Stage Extract & Map",
    shortModeBtn: "Direct Field Extraction",
    processing: "Processing image...",
    resizingImage: "Resizing image",
    extractingInfo: "Extracting information",
    fillingForm: "Filling form fields...",
    processingShotMode: "Processing in Shot Mode...",
    analyzingMapping: "Analyzing form field mapping...",
    noFormFields: " No form fields found",
    mappingComplete: " Mapping analysis complete",
    processingComplete: "Processing complete! Form has been filled",
    processingFailed: "Processing failed: ",
    extractedDataSection: "Extracted Results",
    reviewSection: "Review Results",
    noDataExtracted: "No information extracted",
    selectImageFile: "Please select an image file",
    formFieldsFilled: "form fields filled",
    securityWarningTitle: "Security Notice",
    securityWarningContent: "Please note that when using this extension to process images, the images will be sent to your selected AI model provider (Alibaba Qwen or OpenAI) for analysis. Please ensure your images do not contain sensitive information.",
    doNotShowAgain: "Don't show this again",
    understood: "I Understand"
  },
  zh: {
    name: "自动表单填写助手",
    description: "上传资料照片，自动识别信息并智能填充表单",
    appTitle: "AI表单填写助手",
    uploadSection: "上传资料照片",
    dragDropText: "拖放图片到此处或",
    selectFileBtn: "选择文件",
    changeImageBtn: "更换图片",
    modelProviderSection: "模型提供商",
    qwenProvider: "阿里通义千问",
    openaiProvider: "OpenAI",
    customProvider: "自定义模型供应商",
    customProviderSection: "自定义模型供应商设置",
    customApiUrlLabel: "API URL:",
    customApiUrlPlaceholder: "输入API URL",
    customVisionModelLabel: "视觉模型名称:",
    customVisionModelPlaceholder: "输入视觉模型名称",
    customTextModelLabel: "文本模型名称:",
    customTextModelPlaceholder: "输入文本模型名称",
    customApiKeyPlaceholder: "输入自定义模型供应商API密钥",
    saveCustomSettingsBtn: "保存设置",
    customSettingsSaved: "自定义设置已保存",
    customSettingsIncomplete: "请填写所有必填字段",
    apiSection: "API设置",
    apiKeyLabel: "API密钥:",
    apiKeyPlaceholder: "输入您的API密钥",
    qwenApiKeyPlaceholder: "输入您的通义千问API密钥",
    openaiApiKeyPlaceholder: "输入您的OpenAI API密钥",
    saveBtn: "保存",
    downloadCsvBtn: "下载CSV",
    apiKeySaved: "API密钥已保存",
    invalidApiKey: "请输入有效的API密钥",
    processSection: "处理图片提取信息并自动填充",
    processBtn: "两段式提取映射法",
    shortModeBtn: "字段直联提取法",
    processing: "正在处理图片...",
    resizingImage: "正在调整图片大小",
    extractingInfo: "正在提取信息",
    fillingForm: "正在填充表单字段...",
    processingShotMode: "正在使用Shot模式处理...",
    analyzingMapping: "正在分析表单字段映射关系...",
    noFormFields: " 未找到表单字段",
    mappingComplete: " 映射分析完成",
    processingComplete: "处理完成！表单已自动填写",
    processingFailed: "处理失败: ",
    extractedDataSection: "提取结果",
    reviewSection: "结果预览",
    noDataExtracted: "未能提取到任何信息",
    selectImageFile: "请选择图片文件",
    formFieldsFilled: "个表单字段已填充",
    securityWarningTitle: "安全提示",
    securityWarningContent: "请注意，使用本插件处理图片时，图片将会被发送到您选择的AI模型提供商（阿里通义千问或OpenAI）进行分析。请确保您的图片不包含敏感信息。",
    doNotShowAgain: "不再提示",
    understood: "我已了解"
  },
  ja: {
    name: "自動フォーム入力アシスタント",
    description: "資料の写真をアップロードすると、自動で情報を認識し、フォームをスマートに入力します。",
    appTitle: "AIフォーム入力アシスタント",
    uploadSection: "資料写真をアップロード",
    dragDropText: "ここに画像をドラッグ＆ドロップするか",
    selectFileBtn: "ファイルを選択",
    changeImageBtn: "画像を変更",
    modelProviderSection: "モデルプロバイダー",
    qwenProvider: "アリババ通義千問",
    openaiProvider: "OpenAI",
    customProvider: "カスタムプロバイダー",
    customProviderSection: "カスタムプロバイダー設定",
    customApiUrlLabel: "API URL:",
    customApiUrlPlaceholder: "API URLを入力",
    customVisionModelLabel: "ビジョンモデル名:",
    customVisionModelPlaceholder: "ビジョンモデル名を入力",
    customTextModelLabel: "テキストモデル名:",
    customTextModelPlaceholder: "テキストモデル名を入力",
    customApiKeyPlaceholder: "カスタムプロバイダーのAPIキーを入力",
    saveCustomSettingsBtn: "設定を保存",
    customSettingsSaved: "カスタム設定が保存されました",
    customSettingsIncomplete: "すべての必須フィールドに入力してください",
    apiSection: "API設定",
    apiKeyLabel: "APIキー:",
    apiKeyPlaceholder: "APIキーを入力してください",
    qwenApiKeyPlaceholder: "通義千問APIキーを入力してください",
    openaiApiKeyPlaceholder: "OpenAI APIキーを入力してください",
    saveBtn: "保存",
    downloadCsvBtn: "CSVをダウンロード",
    apiKeySaved: "APIキーが保存されました",
    invalidApiKey: "有効なAPIキーを入力してください",
    processSection: "画像処理と自動フォーム入力",
    processBtn: "2段式抽出&マッピング",
    shortModeBtn: "フィールド直接抽出法",
    processing: "画像を処理中...",
    resizingImage: "画像サイズを調整中",
    extractingInfo: "情報を抽出中",
    fillingForm: "フォームフィールドを入力中...",
    processingShotMode: "Shotモードで処理中...",
    analyzingMapping: "フォームフィールドのマッピング関係を分析中...",
    noFormFields: " フォームフィールドが見つかりません",
    mappingComplete: " マッピング分析完了",
    processingComplete: "処理完了！フォームに自動入力されました",
    processingFailed: "処理に失敗しました: ",
    extractedDataSection: "抽出結果",
    reviewSection: "結果プレビュー",
    noDataExtracted: "情報を抽出できませんでした",
    selectImageFile: "画像ファイルを選択してください",
    formFieldsFilled: "個のフォームフィールドが入力されました",
    securityWarningTitle: "セキュリティ通知",
    securityWarningContent: "画像処理の際、選択したAIモデルプロバイダー（アリババ通義千問またはOpenAI）に画像が送信されます。機密情報を含む画像を使用しないようご注意ください。",
    doNotShowAgain: "次回から表示しない",
    understood: "理解しました"
  }
};

// 默认语言
let currentLanguage = 'en';

// 获取当前语言的文本
function getText(key) {
  return languages[currentLanguage][key] || languages['en'][key] || key;
}

// 切换语言
function setLanguage(lang) {
  if (languages[lang]) {
    currentLanguage = lang;
    updateUILanguage();
    // 保存语言设置到本地存储
    chrome.storage.sync.set({userLanguage: lang});
    return true;
  }
  return false;
}

// 更新UI语言
function updateUILanguage() {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    if (key) {
      if (element.tagName === 'INPUT' && element.getAttribute('type') === 'placeholder') {
        element.placeholder = getText(key);
      } else {
        element.textContent = getText(key);
      }
    }
  });
}

// 初始化语言设置
function initLanguage() {
  // 从存储中加载用户语言设置
  chrome.storage.sync.get(['userLanguage'], function(result) {
    if (result.userLanguage && languages[result.userLanguage]) {
      currentLanguage = result.userLanguage;
    } else {
      // 如果没有保存的语言设置，尝试使用浏览器语言
      const browserLang = navigator.language.split('-')[0];
      if (languages[browserLang]) {
        currentLanguage = browserLang;
      }
    }
    updateUILanguage();
  });
}
