#!/bin/bash

echo "🚀 本地 AI 模型设置向导"
echo "========================"

# 检查系统
if [[ "$OSTYPE" == "darwin"* ]]; then
    PLATFORM="macOS"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    PLATFORM="Linux"
else
    echo "⚠️  不支持的操作系统"
    exit 1
fi

echo "检测到系统: $PLATFORM"

# 安装 Ollama
echo "📥 安装 Ollama..."
if command -v brew &> /dev/null; then
    brew install ollama
elif command -v apt &> /dev/null; then
    curl -fsSL https://ollama.ai/install.sh | sh
else
    echo "请手动安装 Ollama: https://ollama.ai"
    exit 1
fi

echo "✅ Ollama 安装完成"

# 启动 Ollama 服务
echo "🔄 启动 Ollama 服务..."
ollama serve &

# 等待服务启动
sleep 5

# 下载推荐模型
echo "📥 下载代码专用模型..."
echo "1. CodeLlama (代码优化) - 推荐"
echo "2. Llama2 (通用) - 备选"
echo "3. Mistral (轻量级) - 快速"

read -p "请选择要下载的模型 (1-3): " choice

case $choice in
    1)
        echo "下载 CodeLlama..."
        ollama pull codellama
        MODEL_NAME="codellama"
        ;;
    2)
        echo "下载 Llama2..."
        ollama pull llama2
        MODEL_NAME="llama2"
        ;;
    3)
        echo "下载 Mistral..."
        ollama pull mistral
        MODEL_NAME="mistral"
        ;;
    *)
        echo "默认下载 CodeLlama..."
        ollama pull codellama
        MODEL_NAME="codellama"
        ;;
esac

echo "✅ 模型 $MODEL_NAME 下载完成"

# 测试模型
echo "🧪 测试模型..."
ollama run $MODEL_NAME "写一个 Hello World 的 Python 程序"

echo ""
echo "🎉 本地模型设置完成！"
echo "使用方法:"
echo "1. 运行: ollama serve  # 启动服务"
echo "2. 测试: ollama run $MODEL_NAME '你的问题'"
echo "3. 在应用中配置本地 API 端点: http://localhost:11434"
echo ""
echo "💡 提示: 服务将在后台运行，重启终端后需要重新启动"