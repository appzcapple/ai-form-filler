// 这个脚本会被注入到网页中，用于接收来自popup.js的消息并执行表单填充

console.log('自动表单填写助手内容脚本已加载');

// 获取当前语言设置
let currentLanguage = 'en';
chrome.storage.sync.get(['userLanguage'], function(result) {
  if (result.userLanguage) {
    currentLanguage = result.userLanguage;
  }
});

// 多语言文本
const translations = {
  en: {
    formFilled: "form fields filled"
  },
  zh: {
    formFilled: "个表单字段已填充"
  },
  ja: {
    formFilled: "個のフォームフィールドが入力されました"
  }
};

// 获取翻译文本
function getTranslation(key) {
  return translations[currentLanguage]?.[key] || translations['en'][key] || key;
}

// 监听来自popup的消息
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'fillForm' && request.data) {
    console.log('收到填充表单请求:', request.data);
    const result = fillFormWithData(request.data);
    sendResponse({success: true, message: result});
    return true;
  }
});

// 填充表单的函数
function fillFormWithData(data) {
  console.log('开始填充表单:', data);
  
  // 获取页面上所有的输入元素
  const inputElements = document.querySelectorAll('input, textarea, select');
  let filledCount = 0;
  
  // 创建一个映射，用于跟踪已填充的字段
  const filledFields = new Set();
  
  // 首先尝试使用直接映射（如果存在）
  inputElements.forEach(element => {
    const elementId = element.id;
    const elementName = element.name;
    
    // 检查数据中是否有与元素ID或名称直接匹配的键
    if (elementId && data[elementId]) {
      fillField(element, data[elementId]);
      filledFields.add(elementId);
      filledCount++;
    } else if (elementName && data[elementName]) {
      fillField(element, data[elementName]);
      filledFields.add(elementName);
      filledCount++;
    }
  });
  
  // 然后尝试使用模糊匹配处理剩余未填充的字段
  inputElements.forEach(element => {
    // 跳过已填充的字段
    if ((element.id && filledFields.has(element.id)) || 
        (element.name && filledFields.has(element.name))) {
      return;
    }
    
    // 尝试通过多种方式匹配表单字段
    const elementId = element.id.toLowerCase();
    const elementName = element.name.toLowerCase();
    const elementLabel = findLabelForElement(element).toLowerCase();
    const elementPlaceholder = (element.placeholder || '').toLowerCase();
    
    // 遍历提取的信息
    for (const [key, value] of Object.entries(data)) {
      // 跳过已用于直接映射的键
      if (filledFields.has(key)) continue;
      
      const keyLower = key.toLowerCase();
      
      // 检查各种属性是否匹配键名
      if (elementId.includes(keyLower) || 
          elementName.includes(keyLower) || 
          elementLabel.includes(keyLower) || 
          elementPlaceholder.includes(keyLower) ||
          keyLower.includes(elementId) ||
          keyLower.includes(elementName) ||
          (elementLabel && keyLower.includes(elementLabel)) ||
          (elementPlaceholder && keyLower.includes(elementPlaceholder))) {
        
        fillField(element, value);
        filledFields.add(key);
        filledCount++;
        break;
      }
    }
  });
  
  return `${filledCount} ${getTranslation('formFilled')}`;
}

// 填充单个字段
function fillField(element, value) {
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
  highlightElement(element);
}

// 高亮显示元素
function highlightElement(element) {
  const originalBackground = element.style.backgroundColor;
  const originalTransition = element.style.transition;
  
  element.style.backgroundColor = '#e8f7f0';
  element.style.transition = 'background-color 1s';
  
  setTimeout(() => {
    element.style.backgroundColor = originalBackground;
    element.style.transition = originalTransition;
  }, 2000);
}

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
          option.textContent.toLowerCase().includes(valueLower) ||
          valueLower.includes(option.value.toLowerCase()) ||
          valueLower.includes(option.textContent.toLowerCase())) {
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