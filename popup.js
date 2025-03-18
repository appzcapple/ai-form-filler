document.addEventListener('DOMContentLoaded', function() {
  // 初始化语言设置
  initLanguage();
  
  // 处理安全提示
  const securityWarning = document.getElementById('securityWarning');
  const understoodBtn = document.getElementById('understoodBtn');
  const doNotShowAgain = document.getElementById('doNotShowAgain');
  
  // 检查是否需要显示安全提示
  chrome.storage.sync.get(['hideSecurityWarning'], function(result) {
    if (result.hideSecurityWarning) {
      securityWarning.style.display = 'none';
    }
  });
  
  // 处理"我已了解"按钮点击
  understoodBtn.addEventListener('click', function() {
    if (doNotShowAgain.checked) {
      chrome.storage.sync.set({hideSecurityWarning: true});
    }
    securityWarning.style.display = 'none';
  });
  
  // 语言选择器事件监听
  const languageSelector = document.getElementById('languageSelector');
  languageSelector.addEventListener('change', function() {
    setLanguage(this.value);
  });
  
  // 从存储中加载语言设置
  chrome.storage.sync.get(['userLanguage'], function(result) {
    if (result.userLanguage) {
      languageSelector.value = result.userLanguage;
    }
  });
  
  // 元素引用
  const fileInput = document.getElementById('fileInput');
  const selectFileBtn = document.getElementById('selectFileBtn');
  const dropZone = document.getElementById('dropZone');
  const previewContainer = document.getElementById('previewContainer');
  const imagePreview = document.getElementById('imagePreview');
  const changeImageBtn = document.getElementById('changeImageBtn');
  const apiKeyInput = document.getElementById('apiKey');
  const saveApiKeyBtn = document.getElementById('saveApiKey');
  const apiStatus = document.getElementById('apiStatus');
  const processBtn = document.getElementById('processBtn');
  const shortModeBtn = document.getElementById('shortModeBtn');
  const processingStatus = document.getElementById('processingStatus');
  const extractedData = document.getElementById('extractedData');
  const qwenProvider = document.getElementById('qwenProvider');
  const openaiProvider = document.getElementById('openaiProvider');
  const customProvider = document.getElementById('customProvider');
  const customProviderSettings = document.getElementById('customProviderSettings');
  const customApiUrl = document.getElementById('customApiUrl');
  const customVisionModel = document.getElementById('customVisionModel');
  const customTextModel = document.getElementById('customTextModel');
  const saveCustomSettings = document.getElementById('saveCustomSettings');
  const customSettingsStatus = document.getElementById('customSettingsStatus');
  const downloadCsvBtn = document.getElementById('downloadCsvBtn');

  let selectedFile = null;
  let currentProvider = 'qwen'; // 默认使用通义千问
  
  // 初始隐藏预览容器
  previewContainer.style.display = 'none';
  
  // 模型配置
  const modelConfig = {
    qwen: {
      apiEndpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
      visionModel: 'qwen-vl-max',
      textModel: 'qwen-plus',
      storageKey: 'qwenApiKey'
    },
    openai: {
      apiEndpoint: 'https://api.openai.com/v1/chat/completions',
      visionModel: 'gpt-4o-mini',
      textModel: 'gpt-3.5-turbo',
      storageKey: 'openaiApiKey'
    },
    custom: {
      apiEndpoint: '',
      visionModel: '',
      textModel: '',
      storageKey: 'customApiKey'
    }
  };
  
  // 模型提供商切换事件
  qwenProvider.addEventListener('change', function() {
    if (this.checked) {
      currentProvider = 'qwen';
      updateApiKeyPlaceholder();
      loadApiKey();
      customProviderSettings.style.display = 'none';
    }
  });
  
  openaiProvider.addEventListener('change', function() {
    if (this.checked) {
      currentProvider = 'openai';
      updateApiKeyPlaceholder();
      loadApiKey();
      customProviderSettings.style.display = 'none';
    }
  });
  
  customProvider.addEventListener('change', function() {
    if (this.checked) {
      currentProvider = 'custom';
      updateApiKeyPlaceholder();
      loadApiKey();
      customProviderSettings.style.display = 'block';
      loadCustomSettings();
    }
  });
  
  // 更新API密钥输入框的占位符
  function updateApiKeyPlaceholder() {
    if (currentProvider === 'qwen') {
      apiKeyInput.placeholder = getText('qwenApiKeyPlaceholder');
    } else if (currentProvider === 'openai') {
      apiKeyInput.placeholder = getText('openaiApiKeyPlaceholder');
    } else if (currentProvider === 'custom') {
      apiKeyInput.placeholder = getText('customApiKeyPlaceholder') || '输入自定义模型API密钥';
    }
  }
  
  // 加载当前选择的提供商的API密钥
  function loadApiKey() {
    const storageKey = modelConfig[currentProvider].storageKey;
    chrome.storage.sync.get([storageKey], function(result) {
      if (result[storageKey]) {
        apiKeyInput.value = result[storageKey];
        apiStatus.textContent = getText('apiKeySaved');
        apiStatus.className = 'success';
        updateProcessButtonState();
      } else {
        apiKeyInput.value = '';
        apiStatus.textContent = '';
        updateProcessButtonState();
      }
    });
  }
  
  // 初始化加载API密钥
  loadApiKey();
  updateApiKeyPlaceholder();
  
  // 从存储中加载模型提供商设置
  chrome.storage.sync.get(['modelProvider'], function(result) {
    if (result.modelProvider) {
      currentProvider = result.modelProvider;
      if (currentProvider === 'qwen') {
        qwenProvider.checked = true;
        customProviderSettings.style.display = 'none';
      } else if (currentProvider === 'openai') {
        openaiProvider.checked = true;
        customProviderSettings.style.display = 'none';
      } else if (currentProvider === 'custom') {
        customProvider.checked = true;
        customProviderSettings.style.display = 'block';
        loadCustomSettings();
      }
      updateApiKeyPlaceholder();
      loadApiKey();
    }
  });

  // 选择文件按钮点击事件
  selectFileBtn.addEventListener('click', function() {
    fileInput.click();
  });

  // 文件选择事件
  fileInput.addEventListener('change', function(e) {
    handleFileSelect(e.target.files);
  });

  // 拖放事件
  dropZone.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.style.backgroundColor = '#e3f2fd';
  });

  dropZone.addEventListener('dragleave', function(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.style.backgroundColor = '';
  });

  dropZone.addEventListener('drop', function(e) {
    e.preventDefault();
    e.stopPropagation();
    dropZone.style.backgroundColor = '';
    handleFileSelect(e.dataTransfer.files);
  });

  // 更换图片按钮点击事件
  changeImageBtn.addEventListener('click', function() {
    resetImageSelection();
  });

  // 保存API密钥按钮点击事件
  saveApiKeyBtn.addEventListener('click', function() {
    const apiKey = apiKeyInput.value.trim();
    if (apiKey) {
      const storageKey = modelConfig[currentProvider].storageKey;
      const storageData = {};
      storageData[storageKey] = apiKey;
      
      chrome.storage.sync.set(storageData, function() {
        // 同时保存当前选择的模型提供商
        chrome.storage.sync.set({modelProvider: currentProvider});
        
        apiStatus.textContent = getText('apiKeySaved');
        apiStatus.className = 'success';
        updateProcessButtonState();
      });
    } else {
      apiStatus.textContent = getText('invalidApiKey');
      apiStatus.className = 'error';
    }
  });

  // 处理图片按钮点击事件
  processBtn.addEventListener('click', async function() {
    if (!selectedFile || !apiKeyInput.value.trim()) {
      return;
    }

    processBtn.disabled = true;
    shortModeBtn.disabled = true;
    processingStatus.textContent = getText('processing');
    processingStatus.className = '';

    try {
      // 1. 将图片转换为base64
      processingStatus.textContent = getText('processing') + ' - ' + getText('resizingImage');
      const base64Image = await fileToBase64(selectedFile);
      
      // 2. 调用API提取信息
      processingStatus.textContent = getText('processing') + ' - ' + getText('extractingInfo');
      const extractedInfo = await extractInfoFromImage(base64Image, apiKeyInput.value.trim());
      
      // 3. 显示提取的信息
      displayExtractedInfo(extractedInfo);
      
      // 4. 使用大语言模型分析表单字段与提取的键之间的对应关系
      processingStatus.textContent = getText('analyzingMapping');
      const enhancedInfo = await analyzeFormFieldsMapping(extractedInfo, apiKeyInput.value.trim());
      
      // 5. 向当前活动标签页注入内容脚本
      processingStatus.textContent = getText('fillingForm');
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          function: fillFormFields,
          args: [enhancedInfo]
        });
      });
      
      processingStatus.textContent = getText('processingComplete');
      processingStatus.className = 'success';
    } catch (error) {
      console.error('处理失败:', error);
      processingStatus.textContent = getText('processingFailed') + error.message;
      processingStatus.className = 'error';
    } finally {
      processBtn.disabled = false;
      shortModeBtn.disabled = false;
    }
  });

  // Short模式按钮点击事件
  shortModeBtn.addEventListener('click', async function() {
    if (!selectedFile || !apiKeyInput.value.trim()) {
      return;
    }

    processBtn.disabled = true;
    shortModeBtn.disabled = true;
    processingStatus.textContent = getText('processingShotMode');
    processingStatus.className = '';

    try {
      // 1. 获取表单字段信息
      const formFieldsInfo = await getFormFieldsInfo();
      
      if (!formFieldsInfo || formFieldsInfo.length === 0) {
        processingStatus.textContent = getText('noFormFields');
        processingStatus.className = 'error';
        return;
      }
      
      // 2. 将图片转换为base64
      processingStatus.textContent = getText('processingShotMode') + ' - ' + getText('resizingImage');
      const base64Image = await fileToBase64(selectedFile);
      
      // 3. 直接调用API进行字段提取和填充
      processingStatus.textContent = getText('processingShotMode') + ' - ' + getText('extractingInfo');
      const extractedInfo = await processShotMode(base64Image, formFieldsInfo, apiKeyInput.value.trim());
      
      // 4. 显示提取的信息
      displayExtractedInfo(extractedInfo);
      
      // 5. 向当前活动标签页注入内容脚本
      processingStatus.textContent = getText('fillingForm');
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          function: fillFormFields,
          args: [extractedInfo]
        });
      });
      
      processingStatus.textContent = getText('processingComplete');
      processingStatus.className = 'success';
    } catch (error) {
      console.error('处理失败:', error);
      processingStatus.textContent = getText('processingFailed') + error.message;
      processingStatus.className = 'error';
    } finally {
      processBtn.disabled = false;
      shortModeBtn.disabled = false;
    }
  });

  // 处理文件选择
  function handleFileSelect(files) {
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        selectedFile = file;
        const reader = new FileReader();
        reader.onload = function(e) {
          imagePreview.src = e.target.result;
          dropZone.style.display = 'none';
          previewContainer.style.display = 'flex';
          updateProcessButtonState();
        };
        reader.readAsDataURL(file);
      } else {
        alert(getText('selectImageFile'));
      }
    }
  }

  // 重置图片选择
  function resetImageSelection() {
    selectedFile = null;
    previewContainer.style.display = 'none';
    dropZone.style.display = 'block';
    imagePreview.src = '';
    extractedData.innerHTML = '<p>' + getText('noDataExtracted') + '</p>';
    processingStatus.textContent = '';
    processingStatus.className = '';
    updateProcessButtonState();
    downloadCsvBtn.disabled = true;
  }

  // 更新处理按钮状态
  function updateProcessButtonState() {
    const buttonsEnabled = selectedFile && apiKeyInput.value.trim();
    processBtn.disabled = !buttonsEnabled;
    shortModeBtn.disabled = !buttonsEnabled;
  }

  // 将文件转换为base64
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // 获取base64字符串，去掉前缀（如data:image/jpeg;base64,）
        const base64String = reader.result.split(',')[1];
        
        // 缩放图片
        resizeImageIfNeeded(reader.result)
          .then(resizedBase64 => {
            // 如果图片被缩放，返回缩放后的base64（去掉前缀）
            if (resizedBase64) {
              resolve(resizedBase64.split(',')[1]);
            } else {
              // 否则返回原始base64
              resolve(base64String);
            }
          })
          .catch(error => {
            console.error('图片缩放失败:', error);
            // 如果缩放失败，返回原始base64
            resolve(base64String);
          });
      };
      reader.onerror = error => reject(error);
    });
  }
  
  // 如果需要，缩放图片
  function resizeImageIfNeeded(base64Image) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const MAX_SIZE = 1000; // 最大边长为1000像素
        
        // 检查图片是否需要缩放
        if (img.width <= MAX_SIZE && img.height <= MAX_SIZE) {
          resolve(null); // 不需要缩放
          return;
        }
        
        // 计算新的尺寸，保持宽高比
        let newWidth, newHeight;
        if (img.width > img.height) {
          newWidth = MAX_SIZE;
          newHeight = Math.floor(img.height * (MAX_SIZE / img.width));
        } else {
          newHeight = MAX_SIZE;
          newWidth = Math.floor(img.width * (MAX_SIZE / img.height));
        }
        
        // 创建canvas并绘制缩放后的图片
        const canvas = document.createElement('canvas');
        canvas.width = newWidth;
        canvas.height = newHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
        
        // 转换为base64
        const resizedBase64 = canvas.toDataURL('image/jpeg', 0.9); // 使用90%的质量
        console.log(`图片已缩放: ${img.width}x${img.height} -> ${newWidth}x${newHeight}`);
        
        resolve(resizedBase64);
      };
      
      img.onerror = () => {
        reject(new Error('图片加载失败'));
      };
      
      img.src = base64Image;
    });
  }

  // Shot模式处理函数 - 直接将表单字段和图片一起发送给模型
  async function processShotMode(base64Image, formFieldsInfo, apiKey) {
    const config = modelConfig[currentProvider];
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (currentProvider === 'qwen') {
      headers['Authorization'] = `Bearer ${apiKey}`;
    } else {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }
    
    // 构建提示词
    let fieldsDescription = '';
    formFieldsInfo.forEach(field => {
      fieldsDescription += `- ID: ${field.id || 'N/A'}, 名称: ${field.name || 'N/A'}, 类型: ${field.type || 'N/A'}, 标签: ${field.label || 'N/A'}\n`;
    });
    
    const messages = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `请分析这张图片，并直接提取出应该填入以下表单字段的值。

表单字段信息:
${fieldsDescription}

<< FORMATTING >>
以JSON格式返回，只返回JSON，不要有其他文字，格式为:
{
  "字段ID或名称": "应填入的值",
  ... 更多字段
}

REMEMBER:
1. 只返回与表单字段相关的信息，忽略无关内容
2. 如果无法确定某个字段的值，可以省略该字段
3. 尽可能准确地匹配图片中的信息与表单字段
4. 返回的JSON应该是一级结构，键为字段ID或名称，值为应填入的文本
`
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`
            }
          }
        ]
      }
    ];

    // 创建AbortController，设置超时时间为120秒
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 120秒超时

    try {
      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          model: config.visionModel,
          messages: messages,
          max_tokens: 1000
        }),
        signal: controller.signal
      });

      // 清除超时计时器
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || getText('processingFailed'));
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      console.log('Shot模式API响应内容:', content);
      
      // 检查内容是否包含Markdown格式的代码块
      const markdownMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (markdownMatch && markdownMatch[1]) {
        console.log('检测到Markdown代码块，直接解析内部JSON');
        const jsonContent = markdownMatch[1].trim();
        console.log('提取的JSON内容:', jsonContent);
        try {
          return JSON.parse(jsonContent);
        } catch (mdError) {
          console.error('Markdown代码块内JSON解析失败:', mdError.message);
          // 如果Markdown内容解析失败，继续尝试其他方法
        }
      }
      
      // 尝试直接解析JSON响应
      try {
        return JSON.parse(content);
      } catch (e) {
        console.error('JSON解析错误:', e.message);
        console.log('原始内容:', content);
        
        // 尝试清理和修复JSON字符串
        try {
          // 尝试从文本中提取JSON部分
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const jsonStr = jsonMatch[0];
            console.log('提取的JSON字符串:', jsonStr);
            
            // 尝试修复常见的JSON格式问题
            // 1. 替换单引号为双引号
            let fixedJson = jsonStr.replace(/'/g, '"');
            
            // 2. 确保属性名有双引号
            fixedJson = fixedJson.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');
            
            // 3. 移除可能的尾随逗号
            fixedJson = fixedJson.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
            
            console.log('尝试修复后的JSON:', fixedJson);
            return JSON.parse(fixedJson);
          }
        } catch (innerError) {
          console.error('JSON修复失败:', innerError.message);
        }
        
        // 如果所有尝试都失败，抛出更详细的错误
        throw new Error(`无法解析API响应: ${e.message}. 请检查模型输出格式。原始内容: ${content.substring(0, 100)}...`);
      }
    } catch (error) {
      // 清除超时计时器
      clearTimeout(timeoutId);
      
      // 检查是否是超时错误
      if (error.name === 'AbortError') {
        throw new Error('请求超时，请尝试使用较小的图片或稍后再试');
      }
      
      throw error;
    }
  }

  // 从图片中提取信息
  async function extractInfoFromImage(base64Image, apiKey) {
    const config = modelConfig[currentProvider];
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (currentProvider === 'qwen') {
      headers['Authorization'] = `Bearer ${apiKey}`;
    } else {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }
    
    const messages = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `请分析这张图片，提取所有可见的键值对信息，如果不能判断是key-value关系的内容部分，请忽略。

                   << FORMATTING >>
                  以JSON格式返回，只返回JSON，不要有其他文字，格式为:
                  {\"key1\": \"value1\", 
                  \"key2\": \"value2\", 
                  ... more key-value pairs}

                  REMEMBER:
                  1. 有一些key可能是用icon图片表示的,比如电话，地址，网页，邮箱等，请根据icon图片的含义，把Icon图片转换为对应的文字作为key使用。比如电话icon后面是电话号"+1-1234"，那么key-value就是{"电话": "+1-1234"}。
                  2. 一些文字段落无法判断是key-value关系的内容部分，请忽略。
                  3. 一些独立的文字片段，比如人名，公司名，地址等，请创建一个key, 值为文字片段。比如人名是"张三"，那么key-value就是{"人名": "张三"}。
                  4. 如果是一张简历，提取出姓名，电话，邮箱，地址，教育经历，工作经历，技能，项目经历，自我评价等，也是{key:value, ...} JSON格式返回。
                  5. 返回结果只有一级key-value，value 都是字符串。如果有重复的key, 请给key添加后缀，比如"key_1", "key_2"等, 比如 {"电话": "+1-1234", "电话_1": "+1-12345"}
                   `
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`
            }
          }
        ]
      }
    ];

    // 创建AbortController，设置超时时间为120秒
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 120秒超时

    try {
      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          model: config.visionModel,
          messages: messages,
          max_tokens: 1000
        }),
        signal: controller.signal
      });

      // 清除超时计时器
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || getText('processingFailed'));
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      console.log('API响应内容:', content);
      
      // 检查内容是否包含Markdown格式的代码块
      const markdownMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (markdownMatch && markdownMatch[1]) {
        console.log('检测到Markdown代码块，直接解析内部JSON');
        const jsonContent = markdownMatch[1].trim();
        console.log('提取的JSON内容:', jsonContent);
        try {
          return JSON.parse(jsonContent);
        } catch (mdError) {
          console.error('Markdown代码块内JSON解析失败:', mdError.message);
          // 如果Markdown内容解析失败，继续尝试其他方法
        }
      }
      
      // 尝试直接解析JSON响应
      try {
        return JSON.parse(content);
      } catch (e) {
        console.error('JSON解析错误:', e.message);
        console.log('原始内容:', content);
        
        // 尝试清理和修复JSON字符串
        try {
          // 尝试从文本中提取JSON部分
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const jsonStr = jsonMatch[0];
            console.log('提取的JSON字符串:', jsonStr);
            
            // 尝试修复常见的JSON格式问题
            // 1. 替换单引号为双引号
            let fixedJson = jsonStr.replace(/'/g, '"');
            
            // 2. 确保属性名有双引号
            fixedJson = fixedJson.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');
            
            // 3. 移除可能的尾随逗号
            fixedJson = fixedJson.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
            
            console.log('尝试修复后的JSON:', fixedJson);
            return JSON.parse(fixedJson);
          }
          
          // 如果无法提取JSON，尝试构建一个简单的键值对对象
          console.log('尝试提取键值对...');
          const keyValuePairs = content.match(/["']?([\w\s\(\)\d]+)["']?\s*:\s*["']([^"']+)["']/g);
          if (keyValuePairs) {
            console.log('找到键值对:', keyValuePairs);
            const result = {};
            keyValuePairs.forEach(pair => {
              const parts = pair.split(':');
              if (parts.length >= 2) {
                const key = parts[0].trim().replace(/^["']|["']$/g, '');
                const value = parts.slice(1).join(':').trim().replace(/^["']|["']$/g, '');
                result[key] = value;
              }
            });
            console.log('构建的对象:', result);
            return result;
          }
        } catch (innerError) {
          console.error('JSON修复失败:', innerError.message);
        }
        
        // 如果所有尝试都失败，抛出更详细的错误
        throw new Error(`无法解析API响应: ${e.message}. 请检查模型输出格式。原始内容: ${content.substring(0, 100)}...`);
      }
    } catch (error) {
      // 清除超时计时器
      clearTimeout(timeoutId);
      
      // 检查是否是超时错误
      if (error.name === 'AbortError') {
        throw new Error('请求超时，请尝试使用较小的图片或稍后再试');
      }
      
      throw error;
    }
  }

  // 显示提取的信息
  function displayExtractedInfo(info) {
    extractedData.innerHTML = '';
    
    if (Object.keys(info).length === 0) {
      extractedData.innerHTML = '<p>' + getText('noDataExtracted') + '</p>';
      downloadCsvBtn.disabled = true;
      return;
    }
    
    for (const [key, value] of Object.entries(info)) {
      const pairDiv = document.createElement('div');
      pairDiv.className = 'key-value-pair';
      
      const keySpan = document.createElement('span');
      keySpan.className = 'key';
      keySpan.textContent = key + ': ';
      
      const valueSpan = document.createElement('span');
      valueSpan.className = 'value';
      valueSpan.textContent = value;
      
      pairDiv.appendChild(keySpan);
      pairDiv.appendChild(valueSpan);
      extractedData.appendChild(pairDiv);
    }
    
    // 启用CSV下载按钮
    downloadCsvBtn.disabled = false;
  }
  
  // 下载CSV按钮点击事件
  downloadCsvBtn.addEventListener('click', function() {
    // 获取提取的数据
    const extractedInfo = {};
    const keyValuePairs = extractedData.querySelectorAll('.key-value-pair');
    
    if (keyValuePairs.length === 0) {
      return;
    }
    
    keyValuePairs.forEach(pair => {
      const key = pair.querySelector('.key').textContent.replace(':', '').trim();
      const value = pair.querySelector('.value').textContent.trim();
      extractedInfo[key] = value;
    });
    
    // 转换为CSV格式
    const csvContent = convertToCSV(extractedInfo);
    
    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // 设置文件名（使用当前日期时间）
    const now = new Date();
    const fileName = `extracted_data_${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}_${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}.csv`;
    
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
  
  // 将对象转换为CSV格式
  function convertToCSV(objData) {
    // CSV头部
    let csvContent = "Key,Value\n";
    
    // 添加每一行数据
    for (const [key, value] of Object.entries(objData)) {
      // 处理可能包含逗号、引号或换行符的字段
      const processedKey = processCSVField(key);
      const processedValue = processCSVField(value);
      
      csvContent += `${processedKey},${processedValue}\n`;
    }
    
    return csvContent;
  }
  
  // 处理CSV字段，确保特殊字符被正确处理
  function processCSVField(field) {
    if (field === null || field === undefined) {
      return '';
    }
    
    const stringField = String(field);
    
    // 如果字段包含逗号、引号或换行符，需要用引号包围并处理内部引号
    if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
      // 将字段中的所有双引号替换为两个双引号
      return '"' + stringField.replace(/"/g, '""') + '"';
    }
    
    return stringField;
  }
  
  // 使用大语言模型分析表单字段与提取的键之间的对应关系
  async function analyzeFormFieldsMapping(extractedInfo, apiKey) {
    processingStatus.textContent = getText('analyzingMapping');
    
    try {
      // 获取当前标签页中的表单字段信息
      const formFieldsInfo = await getFormFieldsInfo();
      
      if (!formFieldsInfo || formFieldsInfo.length === 0) {
        processingStatus.textContent += getText('noFormFields');
        return extractedInfo;
      }
      
      const config = modelConfig[currentProvider];
      const headers = {
        'Content-Type': 'application/json'
      };
      
      if (currentProvider === 'qwen') {
        headers['Authorization'] = `Bearer ${apiKey}`;
      } else {
        headers['Authorization'] = `Bearer ${apiKey}`;
      }
      
      // 调用API进行映射分析
      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          model: config.textModel,
          messages: [
            {
              role: "system",
              content: "你是一个专门分析表单字段与数据键值对映射关系的助手。你的任务是找出提取的键值对数据应该填入哪些表单字段中。"
            },
            {
              role: "user",
              content: `我有以下表单字段信息：\n${JSON.stringify(formFieldsInfo, null, 2)}\n\n我从图片中提取了以下键值对数据：\n${JSON.stringify(extractedInfo, null, 2)}\n\n请分析这些键值对数据应该填入哪些表单字段，返回一个JSON格式的映射关系，格式为：{"表单字段ID或名称": "对应的提取数据的键名"}。如果某个表单字段没有对应的数据，则不要包含在结果中。`
            }
          ],
          max_tokens: 1000
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || getText('processingFailed'));
      }
      
      const data = await response.json();
      const content = data.choices[0].message.content;
      console.log('映射分析API响应内容:', content);
      
      // 首先检查是否是Markdown格式的代码块
      const markdownMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (markdownMatch && markdownMatch[1]) {
        console.log('检测到Markdown代码块，直接解析内部JSON');
        const jsonContent = markdownMatch[1].trim();
        console.log('提取的JSON内容:', jsonContent);
        try {
          const mappingResult = JSON.parse(jsonContent);
          processingStatus.textContent += getText('mappingComplete');
          
          // 根据映射关系重组提取的信息
          const mappedInfo = {};
          for (const [fieldId, extractedKey] of Object.entries(mappingResult)) {
            if (extractedInfo[extractedKey]) {
              mappedInfo[fieldId] = extractedInfo[extractedKey];
            }
          }
          
          console.log('映射结果(从Markdown):', mappedInfo);
          
          // 合并原始提取信息和映射后的信息
          return { ...extractedInfo, ...mappedInfo };
        } catch (mdError) {
          console.error('Markdown代码块内JSON解析失败:', mdError.message);
          // 如果Markdown内容解析失败，继续尝试其他方法
        }
      }
      
      try {
        // 尝试解析JSON响应
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          console.error('无法在响应中找到JSON对象');
          processingStatus.textContent += ' 无法解析映射结果';
          return extractedInfo;
        }
        
        const mappingResult = JSON.parse(jsonMatch[0]);
        processingStatus.textContent += getText('mappingComplete');
        
        // 根据映射关系重组提取的信息
        const mappedInfo = {};
        for (const [fieldId, extractedKey] of Object.entries(mappingResult)) {
          if (extractedInfo[extractedKey]) {
            mappedInfo[fieldId] = extractedInfo[extractedKey];
          }
        }
        
        console.log('映射结果:', mappedInfo);
        
        // 合并原始提取信息和映射后的信息
        return { ...extractedInfo, ...mappedInfo };
      } catch (e) {
        console.error('解析映射结果失败:', e);
        console.log('原始映射内容:', content);
        
        // 尝试清理和修复JSON字符串
        try {
          // 尝试从文本中提取JSON部分
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const jsonStr = jsonMatch[0];
            console.log('提取的JSON字符串:', jsonStr);
            
            // 尝试修复常见的JSON格式问题
            // 1. 替换单引号为双引号
            let fixedJson = jsonStr.replace(/'/g, '"');
            
            // 2. 确保属性名有双引号
            fixedJson = fixedJson.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3');
            
            // 3. 移除可能的尾随逗号
            fixedJson = fixedJson.replace(/,\s*}/g, '}').replace(/,\s*\]/g, ']');
            
            console.log('尝试修复后的JSON:', fixedJson);
            const mappingResult = JSON.parse(fixedJson);
            processingStatus.textContent += getText('mappingComplete');
            
            // 根据映射关系重组提取的信息
            const mappedInfo = {};
            for (const [fieldId, extractedKey] of Object.entries(mappingResult)) {
              if (extractedInfo[extractedKey]) {
                mappedInfo[fieldId] = extractedInfo[extractedKey];
              }
            }
            
            console.log('映射结果(修复后):', mappedInfo);
            
            // 合并原始提取信息和映射后的信息
            return { ...extractedInfo, ...mappedInfo };
          }
          
          // 如果无法提取JSON，尝试构建一个简单的键值对对象
          console.log('尝试提取键值对...');
          const keyValuePairs = content.match(/["']?([\w\s\(\)\d]+)["']?\s*:\s*["']([^"']+)["']/g);
          if (keyValuePairs) {
            console.log('找到键值对:', keyValuePairs);
            const result = {};
            keyValuePairs.forEach(pair => {
              const parts = pair.split(':');
              if (parts.length >= 2) {
                const key = parts[0].trim().replace(/^["']|["']$/g, '');
                const value = parts.slice(1).join(':').trim().replace(/^["']|["']$/g, '');
                if (extractedInfo[value]) {
                  result[key] = extractedInfo[value];
                }
              }
            });
            
            console.log('构建的映射对象:', result);
            return { ...extractedInfo, ...result };
          }
        } catch (innerError) {
          console.error('JSON修复失败:', innerError.message);
        }
        
        processingStatus.textContent += ' 映射分析失败，使用原始提取数据';
        return extractedInfo;
      }
    } catch (error) {
      console.error('分析表单字段映射关系失败:', error);
      processingStatus.textContent += ' 映射分析失败';
      return extractedInfo;
    }
  }
  
  // 获取当前标签页中的表单字段信息
  function getFormFieldsInfo() {
    return new Promise((resolve) => {
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        chrome.scripting.executeScript({
          target: {tabId: tabs[0].id},
          function: () => {
            const formFields = [];
            const inputElements = document.querySelectorAll('input, textarea, select');
            
            inputElements.forEach(element => {
              const fieldInfo = {
                id: element.id,
                name: element.name,
                type: element.type || element.tagName.toLowerCase(),
                placeholder: element.placeholder || '',
                label: ''
              };
              
              // 尝试获取标签文本
              if (element.id) {
                const label = document.querySelector(`label[for="${element.id}"]`);
                if (label) {
                  fieldInfo.label = label.textContent.trim();
                }
              }
              
              // 如果没有通过for属性找到标签，尝试查找父级label
              if (!fieldInfo.label) {
                let parent = element.parentElement;
                while (parent && !fieldInfo.label) {
                  if (parent.tagName === 'LABEL') {
                    fieldInfo.label = parent.textContent.trim();
                  }
                  parent = parent.parentElement;
                }
              }
              
              formFields.push(fieldInfo);
            });
            
            return formFields;
          }
        }, (results) => {
          if (results && results[0] && results[0].result) {
            resolve(results[0].result);
          } else {
            resolve([]);
          }
        });
      });
    });
  }

  // 保存自定义设置按钮点击事件
  saveCustomSettings.addEventListener('click', function() {
    const apiUrl = customApiUrl.value.trim();
    const visionModel = customVisionModel.value.trim();
    const textModel = customTextModel.value.trim();
    
    if (!apiUrl || !visionModel || !textModel) {
      customSettingsStatus.textContent = getText('customSettingsIncomplete') || '请填写所有必填字段';
      customSettingsStatus.className = 'error';
      return;
    }
    
    // 更新模型配置
    modelConfig.custom.apiEndpoint = apiUrl;
    modelConfig.custom.visionModel = visionModel;
    modelConfig.custom.textModel = textModel;
    
    // 保存到存储
    chrome.storage.sync.set({
      customApiUrl: apiUrl,
      customVisionModel: visionModel,
      customTextModel: textModel,
      modelProvider: 'custom'
    }, function() {
      customSettingsStatus.textContent = getText('customSettingsSaved') || '设置已保存';
      customSettingsStatus.className = 'success';
      updateProcessButtonState();
    });
  });
  
  // 加载自定义设置
  function loadCustomSettings() {
    chrome.storage.sync.get(['customApiUrl', 'customVisionModel', 'customTextModel'], function(result) {
      if (result.customApiUrl) {
        customApiUrl.value = result.customApiUrl;
        modelConfig.custom.apiEndpoint = result.customApiUrl;
      }
      
      if (result.customVisionModel) {
        customVisionModel.value = result.customVisionModel;
        modelConfig.custom.visionModel = result.customVisionModel;
      }
      
      if (result.customTextModel) {
        customTextModel.value = result.customTextModel;
        modelConfig.custom.textModel = result.customTextModel;
      }
    });
  }
});

// 填充表单字段的函数（在内容脚本中执行）
function fillFormFields(extractedInfo) {
  console.log('开始填充表单字段:', extractedInfo);
  
  // 查找元素关联的标签文本
  function findLabelForElement(element) {
    // 通过for属性查找
    if (element.id) {
      const label = document.querySelector(`label[for="${element.id}"]`);
      if (label && label.textContent) {
        return label.textContent.trim();
      }
    }
    
    // 查找父级label
    let parent = element.parentElement;
    while (parent) {
      if (parent.tagName === 'LABEL' && parent.textContent) {
        return parent.textContent.trim();
      }
      parent = parent.parentElement;
    }
    
    // 查找相邻文本节点或标签
    let sibling = element.previousElementSibling;
    if (sibling && (sibling.tagName === 'LABEL' || sibling.tagName === 'SPAN')) {
      return sibling.textContent.trim();
    }
    
    return '';
  }
  
  // 设置元素值的辅助函数
  function setElementValue(element, value) {
    // 根据元素类型设置值
    if (element.tagName === 'SELECT') {
      setSelectValue(element, value);
    } else if (element.type === 'checkbox' || element.type === 'radio') {
      setCheckboxOrRadioValue(element, value);
    } else {
      element.value = value;
      // 触发input事件以通知可能的监听器
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }
    
    // 高亮显示已填充的字段
    element.style.backgroundColor = '#e8f7f0';
    element.style.transition = 'background-color 1s';
    setTimeout(() => {
      element.style.backgroundColor = '';
    }, 2000);
  }
  
  // 设置下拉选择框的值
  function setSelectValue(selectElement, value) {
    const valueLower = value.toLowerCase();
    let matched = false;
    
    // 尝试通过值匹配
    for (const option of selectElement.options) {
      if (option.value.toLowerCase() === valueLower || 
          option.textContent.toLowerCase() === valueLower) {
        selectElement.value = option.value;
        matched = true;
        break;
      }
    }
    
    // 如果没有精确匹配，尝试部分匹配
    if (!matched) {
      for (const option of selectElement.options) {
        if (option.value.toLowerCase().includes(valueLower) || 
            option.textContent.toLowerCase().includes(valueLower)) {
          selectElement.value = option.value;
          matched = true;
          break;
        }
      }
    }
    
    if (matched) {
      selectElement.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  
  // 设置复选框或单选按钮的值
  function setCheckboxOrRadioValue(element, value) {
    const valueLower = value.toLowerCase();
    const trueValues = ['yes', 'true', '1', 'on', 'y', '是', '真', '对'];
    const falseValues = ['no', 'false', '0', 'off', 'n', '否', '假', '错'];
    
    if (trueValues.includes(valueLower)) {
      element.checked = true;
    } else if (falseValues.includes(valueLower)) {
      element.checked = false;
    }
    
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }
  
  // 获取页面上所有的输入元素
  const inputElements = document.querySelectorAll('input, textarea, select');
  
  // 遍历所有输入元素
  inputElements.forEach(element => {
    // 获取元素的标识符
    const elementId = element.id;
    const elementName = element.name;
    
    // 直接检查是否有精确匹配的键
    if (elementId && extractedInfo[elementId]) {
      setElementValue(element, extractedInfo[elementId]);
      console.log(`字段 ID ${elementId}: 已填充`);
    } else if (elementName && extractedInfo[elementName]) {
      setElementValue(element, extractedInfo[elementName]);
      console.log(`字段 Name ${elementName}: 已填充`);
    } else {
      console.log(`字段 ${elementId || elementName}: 未匹配`);
    }
  });
  
  return '表单填充完成';
} 