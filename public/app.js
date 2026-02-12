// 模型配置
const MODELS = {
  'claude-3-5-sonnet': { name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
  'claude-3-opus': { name: 'Claude 3 Opus', provider: 'Anthropic' },
  'claude-3-haiku': { name: 'Claude 3 Haiku', provider: 'Anthropic' },
  'gpt-4o': { name: 'GPT-4o', provider: 'OpenAI' },
  'gpt-4-turbo': { name: 'GPT-4 Turbo', provider: 'OpenAI' },
  'gpt-3.5-turbo': { name: 'GPT-3.5 Turbo', provider: 'OpenAI' },
  'deepseek-chat': { name: 'DeepSeek Chat', provider: '其他' },
  'gemini-pro': { name: 'Gemini Pro', provider: '其他' }
};

let currentModel = 'claude-3-5-sonnet';
let messages = [];
let chatHistory = [];
let currentChatId = null;
let apiKeys = {};
let isOnline = false;
let useLocalModel = false;
let localModelConfig = {
  endpoint: 'http://localhost:11434/api/generate',
  model: 'codellama'
};

const modelDropdown = document.getElementById('modelDropdown');
const modelTrigger = document.getElementById('modelTrigger');
const modelMenu = document.getElementById('modelMenu');
const currentModelEl = document.getElementById('currentModel');
const headerModelEl = document.getElementById('headerModel');
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

// 初始化本地存储
function initLocalStorage() {
  const savedChats = localStorage.getItem('chatHistory');
  if (savedChats) {
    chatHistory = JSON.parse(savedChats);
    renderChatList();
  }
  
  const savedCurrentChat = localStorage.getItem('currentChatId');
  if (savedCurrentChat) {
    loadChat(savedCurrentChat);
  } else {
    createNewChat();
  }
  
  // 加载 API 密钥
  const savedApiKeys = localStorage.getItem('apiKeys');
  if (savedApiKeys) {
    apiKeys = JSON.parse(savedApiKeys);
  }
  
  // 加载本地模型设置
  const savedLocalMode = localStorage.getItem('useLocalModel');
  if (savedLocalMode !== null) {
    useLocalModel = JSON.parse(savedLocalMode);
  }
  
  const savedLocalConfig = localStorage.getItem('localModelConfig');
  if (savedLocalConfig) {
    localModelConfig = JSON.parse(savedLocalConfig);
  }
  
  checkConnectionStatus();
}

// 保存聊天记录
function saveChat() {
  if (!currentChatId) return;
  
  const chatIndex = chatHistory.findIndex(chat => chat.id === currentChatId);
  const chatData = {
    id: currentChatId,
    title: document.getElementById('chatTitle').textContent || '新对话',
    model: currentModel,
    messages: messages,
    timestamp: Date.now()
  };
  
  if (chatIndex >= 0) {
    chatHistory[chatIndex] = chatData;
  } else {
    chatHistory.push(chatData);
  }
  
  localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  renderChatList();
}

// 渲染聊天列表
function renderChatList() {
  const chatList = document.querySelector('.chat-list');
  chatList.innerHTML = '<div class="chat-item active" data-id="new">' +
    '<span class="chat-icon">💬</span>' +
    '<span class="chat-title">新对话</span>' +
  '</div>';
  
  // 按时间倒序显示
  const sortedChats = [...chatHistory].sort((a, b) => b.timestamp - a.timestamp);
  
  sortedChats.forEach(chat => {
    const chatItem = document.createElement('div');
    chatItem.className = 'chat-item';
    chatItem.dataset.id = chat.id;
    chatItem.innerHTML = `
      <span class="chat-icon">${getEmojiForModel(chat.model)}</span>
      <span class="chat-title">${chat.title}</span>
      <button class="delete-chat" title="删除对话">×</button>
    `;
    
    if (chat.id === currentChatId) {
      chatItem.classList.add('active');
    }
    
    chatList.appendChild(chatItem);
  });
}

// 获取模型对应的表情符号
function getEmojiForModel(model) {
  const emojiMap = {
    'claude-3-5-sonnet': '✨',
    'claude-3-opus': '🚀',
    'claude-3-haiku': '⚡',
    'gpt-4o': '🧠',
    'gpt-4-turbo': '🔥',
    'gpt-3.5-turbo': '💡',
    'deepseek-chat': '🔍',
    'gemini-pro': '💎'
  };
  return emojiMap[model] || '🤖';
}

// 创建新对话
function createNewChat() {
  currentChatId = 'chat_' + Date.now();
  messages = [];
  currentModel = 'claude-3-5-sonnet';
  selectModel(currentModel);
  
  document.getElementById('chatMessages').innerHTML = `
    <div class="welcome-screen">
      <div class="welcome-icon">🤖</div>
      <h3>选择一个模型开始对话</h3>
      <p>在左侧栏选择你想要的 AI 模型，然后在下方输入你的问题。</p>
      <div class="quick-prompts">
        <button class="quick-prompt">写一段 Python 代码</button>
        <button class="quick-prompt">解释这段代码</button>
        <button class="quick-prompt">代码审查建议</button>
      </div>
    </div>
  `;
  
  document.getElementById('chatTitle').textContent = '新对话';
  attachQuickPromptListeners();
  localStorage.setItem('currentChatId', currentChatId);
}

// 加载指定对话
function loadChat(chatId) {
  const chat = chatHistory.find(c => c.id === chatId);
  if (!chat) return;
  
  currentChatId = chatId;
  messages = chat.messages;
  currentModel = chat.model;
  selectModel(currentModel);
  
  // 渲染消息
  const chatMessages = document.getElementById('chatMessages');
  chatMessages.innerHTML = '';
  
  messages.forEach(msg => {
    addMessage(msg.role, msg.content, false);
  });
  
  document.getElementById('chatTitle').textContent = chat.title;
  localStorage.setItem('currentChatId', currentChatId);
}

// 删除对话
function deleteChat(chatId) {
  chatHistory = chatHistory.filter(chat => chat.id !== chatId);
  localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  
  if (currentChatId === chatId) {
    createNewChat();
  } else {
    renderChatList();
  }
}

// 检查连接状态
async function checkConnectionStatus() {
  let isConnected = false;
  
  if (useLocalModel) {
    // 检查本地模型
    isConnected = await checkLocalModelStatus();
  } else {
    // 检查云端 API
    const hasApiKey = !!apiKeys[getModelProvider(currentModel)];
    isConnected = hasApiKey;
  }
  
  isOnline = isConnected;
  
  const statusElements = document.querySelectorAll('.model-status');
  statusElements.forEach(el => {
    el.classList.remove('offline', 'loading');
    if (isConnected) {
      el.classList.add('online');
    } else {
      el.classList.add('offline');
    }
  });
}

// 获取模型提供商
function getModelProvider(modelId) {
  const providers = {
    'claude-3-5-sonnet': 'anthropic',
    'claude-3-opus': 'anthropic',
    'claude-3-haiku': 'anthropic',
    'gpt-4o': 'openai',
    'gpt-4-turbo': 'openai',
    'gpt-3.5-turbo': 'openai',
    'deepseek-chat': 'deepseek',
    'gemini-pro': 'gemini'
  };
  return providers[modelId] || 'unknown';
}

// 本地模型 API 调用
async function callLocalModel(prompt, modelName = 'codellama') {
  try {
    const response = await fetch(localModelConfig.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: modelName,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 1024
        }
      })
    });
    
    if (!response.ok) {
      throw new Error(`本地模型 API 错误: ${response.status}`);
    }
    
    const data = await response.json();
    return data.response || data.text || '本地模型返回空响应';
    
  } catch (error) {
    console.error('本地模型调用失败:', error);
    throw new Error(`无法连接到本地模型 (${localModelConfig.endpoint}): ${error.message}`);
  }
}

// 检测本地模型服务状态
async function checkLocalModelStatus() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch(`${localModelConfig.endpoint.split('/api')[0]}/api/tags`, {
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    return false;
  }
}

// 获取本地可用模型列表
async function getLocalModels() {
  try {
    const response = await fetch(`${localModelConfig.endpoint.split('/api')[0]}/api/tags`);
    const data = await response.json();
    return data.models || [];
  } catch (error) {
    return [];
  }
}

// 切换本地/云端模式
function toggleLocalMode() {
  useLocalModel = !useLocalModel;
  localStorage.setItem('useLocalModel', useLocalModel);
  
  const toggleBtn = document.getElementById('toggleLocalMode');
  if (toggleBtn) {
    toggleBtn.textContent = useLocalModel ? '☁️ 切换云端' : '💻 使用本地';
    toggleBtn.title = useLocalModel ? '切换到云端 API' : '使用本地模型';
  }
  
  checkConnectionStatus();
  showToast(`已切换到${useLocalModel ? '本地模型' : '云端 API'}模式`, 'info');
}

// API 设置模态框
const apiModal = document.getElementById('apiModal');
const setupApiBtn = document.getElementById('setupApiBtn');
const closeModal = document.getElementById('closeModal');
const saveApiBtn = document.getElementById('saveApiBtn');

setupApiBtn.addEventListener('click', () => {
  // 填充现有密钥
  document.getElementById('anthropicKey').value = apiKeys.anthropic || '';
  document.getElementById('openaiKey').value = apiKeys.openai || '';
  document.getElementById('deepseekKey').value = apiKeys.deepseek || '';
  document.getElementById('geminiKey').value = apiKeys.gemini || '';
  apiModal.classList.add('active');
});

closeModal.addEventListener('click', () => {
  apiModal.classList.remove('active');
});

// 点击模态框外部关闭 API 设置
window.addEventListener('click', (e) => {
  if (e.target === apiModal) {
    apiModal.classList.remove('active');
  }
});

saveApiBtn.addEventListener('click', () => {
  apiKeys = {
    anthropic: document.getElementById('anthropicKey').value.trim(),
    openai: document.getElementById('openaiKey').value.trim(),
    deepseek: document.getElementById('deepseekKey').value.trim(),
    gemini: document.getElementById('geminiKey').value.trim()
  };
  
  localStorage.setItem('apiKeys', JSON.stringify(apiKeys));
  checkConnectionStatus();
  apiModal.classList.remove('active');
  
  // 显示成功消息
  showToast('API 密钥已保存！', 'success');
});

// 本地模型相关事件监听器
const toggleLocalModeBtn = document.getElementById('toggleLocalMode');
const localModelSetupBtn = document.getElementById('localModelSetup');
const localModelModal = document.getElementById('localModelModal');
const closeLocalModal = document.getElementById('closeLocalModal');
const detectModelsBtn = document.getElementById('detectModelsBtn');
const saveLocalConfigBtn = document.getElementById('saveLocalConfigBtn');

if (toggleLocalModeBtn) {
  toggleLocalModeBtn.addEventListener('click', toggleLocalMode);
}

if (localModelSetupBtn) {
  localModelSetupBtn.addEventListener('click', () => {
    document.getElementById('localEndpoint').value = localModelConfig.endpoint;
    document.getElementById('localModelName').value = localModelConfig.model;
    localModelModal.classList.add('active');
  });
}

if (closeLocalModal) {
  closeLocalModal.addEventListener('click', () => {
    localModelModal.classList.remove('active');
  });
}

if (detectModelsBtn) {
  detectModelsBtn.addEventListener('click', async () => {
    const modelsList = document.getElementById('availableModels');
    modelsList.innerHTML = '<p>🔍 正在检测...</p>';
    
    try {
      const models = await getLocalModels();
      if (models.length > 0) {
        modelsList.innerHTML = models.map(model => 
          `<div class="model-item" onclick="selectLocalModel('${model.name}')">
            🤖 ${model.name}
          </div>`
        ).join('');
      } else {
        modelsList.innerHTML = '<p>未找到可用模型，请确保 Ollama 服务正在运行</p>';
      }
    } catch (error) {
      modelsList.innerHTML = `<p style="color: #ff5555;">❌ 检测失败: ${error.message}</p>`;
    }
  });
}

if (saveLocalConfigBtn) {
  saveLocalConfigBtn.addEventListener('click', () => {
    localModelConfig = {
      endpoint: document.getElementById('localEndpoint').value.trim(),
      model: document.getElementById('localModelName').value.trim()
    };
    
    localStorage.setItem('localModelConfig', JSON.stringify(localModelConfig));
    localModelModal.classList.remove('active');
    showToast('本地模型配置已保存！', 'success');
    checkConnectionStatus();
  });
}

// 选择本地模型
function selectLocalModel(modelName) {
  document.getElementById('localModelName').value = modelName;
  showToast(`已选择模型: ${modelName}`, 'success');
}

// 点击模态框外部关闭
window.addEventListener('click', (e) => {
  if (e.target === localModelModal) {
    localModelModal.classList.remove('active');
  }
});

// 模型选择
modelTrigger.addEventListener('click', (e) => {
  e.stopPropagation();
  modelDropdown.classList.toggle('open');
});

document.addEventListener('click', () => {
  modelDropdown.classList.remove('open');
});

modelMenu.addEventListener('click', (e) => {
  const option = e.target.closest('.model-option');
  if (!option) return;
  const modelId = option.dataset.model;
  selectModel(modelId);
  modelDropdown.classList.remove('open');
});

function selectModel(modelId) {
  currentModel = modelId;
  const model = MODELS[modelId];
  currentModelEl.textContent = model.name;
  
  // 更新头部显示
  const headerModelEl = document.getElementById('headerModel');
  headerModelEl.innerHTML = `
    <span class="model-status" id="headerModelStatus"></span>
    ${model.name}
  `;
  
  document.querySelectorAll('.model-option.selected').forEach(el => el.classList.remove('selected'));
  document.querySelector(`[data-model="${modelId}"]`)?.classList.add('selected');
  
  // 检查连接状态
  checkConnectionStatus();
  
  // 更新当前对话的模型
  if (currentChatId) {
    saveChat();
  }
}

selectModel(currentModel);
attachQuickPromptListeners();

// 发送消息
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  const welcome = chatMessages.querySelector('.welcome-screen');
  if (welcome) welcome.remove();

  addMessage('user', text);
  userInput.value = '';
  userInput.style.height = 'auto';
  
  // 显示加载状态
  const modelStatus = document.getElementById('headerModelStatus');
  if (modelStatus) {
    modelStatus.classList.add('loading');
  }

  try {
    let response;
    
    if (useLocalModel) {
      // 使用本地模型
      response = await callLocalModel(text, localModelConfig.model);
    } else {
      // 使用云端 API
      const provider = getModelProvider(currentModel);
      const apiKey = apiKeys[provider];
      
      if (!apiKey) {
        // 没有 API 密钥时的演示模式
        const model = MODELS[currentModel];
        response = `[${model.name}] 演示回复：您当前处于演示模式。请在左侧设置相应的 API 密钥或启用本地模型以获得真实响应。

您的问题是：
${text}

在实际使用中，这里将显示来自 ${model.name} 的真实回答。`;
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        response = await callAIModel(currentModel, text, apiKey);
      }
    }
    
    if (modelStatus) modelStatus.classList.remove('loading');
    addMessage('assistant', response);
    
  } catch (error) {
    if (modelStatus) modelStatus.classList.remove('loading');
    addMessage('assistant', `❌ 请求失败：${error.message}`);
  }
}

function addMessage(role, content, shouldSave = true) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  
  // 处理代码块
  let formattedContent = content;
  if (content.includes('```')) {
    formattedContent = formatCodeBlocks(content);
  } else {
    formattedContent = escapeHtml(content).replace(/\n/g, '<br>');
  }
  
  div.innerHTML = `<div class="message-content">${formattedContent}</div>`;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  
  // 保存消息
  if (shouldSave) {
    messages.push({ role, content, timestamp: Date.now() });
    saveChat();
  }
}

// 调用 AI 模型
async function callAIModel(modelId, prompt, apiKey) {
  const provider = getModelProvider(modelId);
  
  switch (provider) {
    case 'anthropic':
      return await callClaude(modelId, prompt, apiKey);
    case 'openai':
      return await callOpenAI(modelId, prompt, apiKey);
    case 'deepseek':
      return await callDeepSeek(prompt, apiKey);
    case 'gemini':
      return await callGemini(prompt, apiKey);
    default:
      throw new Error('不支持的模型提供商');
  }
}

// Claude API 调用
async function callClaude(modelId, prompt, apiKey) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: modelId,
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  
  if (!response.ok) {
    throw new Error(`Claude API 错误: ${response.status}`);
  }
  
  const data = await response.json();
  return data.content[0].text;
}

// OpenAI API 调用
async function callOpenAI(modelId, prompt, apiKey) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024
    })
  });
  
  if (!response.ok) {
    throw new Error(`OpenAI API 错误: ${response.status}`);
  }
  
  const data = await response.json();
  return data.choices[0].message.content;
}

// DeepSeek API 调用
async function callDeepSeek(prompt, apiKey) {
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024
    })
  });
  
  if (!response.ok) {
    throw new Error(`DeepSeek API 错误: ${response.status}`);
  }
  
  const data = await response.json();
  return data.choices[0].message.content;
}

// Gemini API 调用
async function callGemini(prompt, apiKey) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: prompt
        }]
      }]
    })
  });
  
  if (!response.ok) {
    throw new Error(`Gemini API 错误: ${response.status}`);
  }
  
  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML.replace(/\n/g, '<br>');
}

// 格式化代码块
function formatCodeBlocks(content) {
  return content.replace(/```(\w*)\n([\s\S]*?)```/g, (match, lang, code) => {
    const language = lang || 'plaintext';
    return `
      <div class="code-container">
        <div class="code-header">
          <span class="language-tag">${language}</span>
          <button class="copy-btn" onclick="copyCode(this)">📋 复制</button>
        </div>
        <pre class="code-block"><code class="language-${language}">${escapeHtml(code.trim())}</code></pre>
      </div>
    `;
  });
}

// 复制代码功能
function copyCode(button) {
  const codeBlock = button.closest('.code-container').querySelector('code');
  const text = codeBlock.textContent;
  
  navigator.clipboard.writeText(text).then(() => {
    showToast('代码已复制到剪贴板', 'success');
    const originalText = button.textContent;
    button.textContent = '✅ 已复制';
    button.style.background = '#50fa7b';
    button.style.color = 'black';
    setTimeout(() => {
      button.textContent = originalText;
      button.style.background = '';
      button.style.color = '';
    }, 2000);
  }).catch(err => {
    showToast('复制失败: ' + err.message, 'error');
  });
}

// Toast 提示功能
function showToast(message, type = 'info') {
  // 移除现有的 toast
  const existingToast = document.querySelector('.toast');
  if (existingToast) {
    existingToast.remove();
  }
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  
  document.body.appendChild(toast);
  
  // 显示 toast
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // 自动隐藏
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3000);
}

// 添加快速提示监听器
function attachQuickPromptListeners() {
  document.querySelectorAll('.quick-prompt').forEach(btn => {
    btn.addEventListener('click', () => {
      userInput.value = btn.textContent;
      userInput.focus();
    });
  });
}

// 导出对话为 JSON
function exportChat() {
  if (!currentChatId || messages.length === 0) {
    alert('没有可导出的对话');
    return;
  }
  
  const chatData = {
    title: document.getElementById('chatTitle').textContent,
    model: MODELS[currentModel].name,
    messages: messages,
    exportedAt: new Date().toISOString()
  };
  
  const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chat-export-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// 清除所有数据
function clearAllData() {
  if (confirm('确定要清除所有对话历史和设置吗？此操作不可撤销。')) {
    localStorage.clear();
    location.reload();
  }
}

// 添加键盘快捷键
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Shift + E - 导出对话
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'E') {
      e.preventDefault();
      exportChat();
    }
    
    // Ctrl/Cmd + Shift + D - 清除数据
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
      e.preventDefault();
      clearAllData();
    }
    
    // Ctrl/Cmd + N - 新对话
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      createNewChat();
    }
  });
}

// 快捷提示
document.querySelectorAll('.quick-prompt').forEach(btn => {
  btn.addEventListener('click', () => {
    userInput.value = btn.textContent;
    userInput.focus();
  });
});

// 新对话
document.querySelector('.btn-new-chat').addEventListener('click', () => {
  createNewChat();
});

// 聊天列表点击事件
document.querySelector('.chat-list').addEventListener('click', (e) => {
  const chatItem = e.target.closest('.chat-item');
  if (!chatItem) return;
  
  const chatId = chatItem.dataset.id;
  
  // 删除按钮
  if (e.target.classList.contains('delete-chat')) {
    e.stopPropagation();
    deleteChat(chatId);
    return;
  }
  
  // 切换对话
  if (chatId === 'new') {
    createNewChat();
  } else {
    loadChat(chatId);
  }
  
  // 更新激活状态
  document.querySelectorAll('.chat-item').forEach(item => {
    item.classList.remove('active');
  });
  chatItem.classList.add('active');
});

// 初始化
initLocalStorage();
setupKeyboardShortcuts();

// 添加导出和清除按钮到界面
function addUtilityButtons() {
  const chatHeader = document.querySelector('.chat-header');
  const utilityDiv = document.createElement('div');
  utilityDiv.className = 'utility-buttons';
  utilityDiv.innerHTML = `
    <button class="utility-btn" id="exportBtn" title="导出对话 (Ctrl+Shift+E)">📤</button>
    <button class="utility-btn" id="clearBtn" title="清除所有数据 (Ctrl+Shift+D)">🗑️</button>
  `;
  
  chatHeader.appendChild(utilityDiv);
  
  document.getElementById('exportBtn').addEventListener('click', exportChat);
  document.getElementById('clearBtn').addEventListener('click', clearAllData);
}

// 在 DOM 加载完成后添加工具按钮
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addUtilityButtons);
} else {
  addUtilityButtons();
}

// 输入框自动高度
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 200) + 'px';
});
