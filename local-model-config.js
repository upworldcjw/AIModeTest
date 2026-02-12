// 本地模型配置（仅配置，不提供函数，避免与 app.js 中函数重名覆盖）
// 说明：该文件会在浏览器端加载，请不要在这里放任何密钥。

const LOCAL_MODEL_CONFIG = {
  // Ollama 配置
  ollama: {
    endpoint: 'http://localhost:11434/api/generate',
    tagsEndpoint: 'http://localhost:11434/api/tags',
    models: {
      llama2: 'llama2',
      codellama: 'codellama',
      mistral: 'mistral'
    }
  },

  // LM Studio 配置（OpenAI 兼容）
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
