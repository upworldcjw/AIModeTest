// 本地模型配置示例
const LOCAL_MODEL_CONFIG = {
  // Ollama 配置
  ollama: {
    endpoint: 'http://localhost:11434/api/generate',
    models: {
      'llama2': 'llama2',
      'codellama': 'codellama',
      'mistral': 'mistral'
    }
  },
  
  // LM Studio 配置
  lmStudio: {
    endpoint: 'http://localhost:1234/v1/chat/completions',
    models: {
      'local-model': 'local-model'
    }
  },
  
  // Text Generation WebUI 配置
  textGenWebUI: {
    endpoint: 'http://localhost:5000/api/v1/generate',
    chatEndpoint: 'http://localhost:5000/api/v1/chat'
  }
};

// 本地模型 API 调用函数
async function callLocalModel(prompt, modelName = 'codellama') {
  try {
    // 示例：调用 Ollama
    const response = await fetch('http://localhost:11434/api/generate', {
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
    return data.response;
    
  } catch (error) {
    console.error('本地模型调用失败:', error);
    throw new Error(`无法连接到本地模型: ${error.message}`);
  }
}

// 检测本地模型服务状态
async function checkLocalModelStatus() {
  try {
    const response = await fetch('http://localhost:11434/api/tags', {
      timeout: 3000
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

// 获取本地可用模型列表
async function getLocalModels() {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    const data = await response.json();
    return data.models || [];
  } catch (error) {
    return [];
  }
}