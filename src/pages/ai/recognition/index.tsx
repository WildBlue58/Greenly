import React, { useState, useRef, useEffect } from "react";
import { Arrow, ArrowLeft, Delete, InfoO, PhotoO } from "@react-vant/icons";
import { useNavigate } from "react-router-dom";
import {
  KIMI_VISION_MODEL,
  streamPlantCareChat,
} from "../../../utils/llm";
import { useTitle } from "../../../hooks";
import { PlantGlyph } from "../../../components/common/PlantGlyph";
import ui from "../../../components/common/ui.module.css";
import styles from "./recognition.module.css";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
  type: "text" | "image" | "recognition";
}

interface RecognitionResult {
  plantName: string;
  scientificName: string;
  confidence: number;
  careAdvice: string;
  description: string;
}

const formatTime = (date: Date) =>
  date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const PlantRecognition: React.FC = () => {
  useTitle();
  const navigate = useNavigate();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [recognitionResult, setRecognitionResult] =
    useState<RecognitionResult | null>(null);
  const [rawResultText, setRawResultText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [recognitionError, setRecognitionError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesAreaRef = useRef<HTMLDivElement>(null);

  const hasAPIKey = Boolean(import.meta.env.VITE_KIMI_API_KEY);

  useEffect(() => {
    const area = messagesAreaRef.current;
    if (!area) return;
    area.scrollTo({
      top: area.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, streamingText, isChatting, recognitionResult]);

  const recognitionPrompt = `请分析这张植物图片，识别植物种类并提供养护建议。请返回JSON格式数据：
{
  "plantName": "植物中文名称",
  "scientificName": "植物学名",
  "confidence": 0.95,
  "description": "植物详细描述",
  "careAdvice": "详细的养护建议，包括浇水、光照、温度、施肥等方面"
}`;

  const resetRecognition = () => {
    setRecognitionResult(null);
    setRawResultText("");
    setRecognitionError("");
    setMessages([]);
    setStreamingText("");
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("请选择图片文件");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("图片大小不能超过10MB");
      return;
    }

    setImageFile(file);
    resetRecognition();

    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview((e.target?.result as string) || "");
    };
    reader.readAsDataURL(file);
  };

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) || "");
      reader.onerror = () => reject(new Error("读取图片失败，请重试"));
      reader.readAsDataURL(file);
    });

  const recognizePlant = async () => {
    if (!imageFile || !hasAPIKey) {
      alert("请先上传图片并确保API密钥已配置");
      return;
    }

    setIsRecognizing(true);
    resetRecognition();

    try {
      const imageBase64 = await readFileAsDataUrl(imageFile);
      const kimiApiKey = import.meta.env.VITE_KIMI_API_KEY;
      const response = await fetch(
        "https://api.moonshot.cn/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${kimiApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: KIMI_VISION_MODEL,
            messages: [
              {
                role: "user",
                content: [
                  {
                    type: "image_url",
                    image_url: {
                      url: imageBase64,
                    },
                  },
                  {
                    type: "text",
                    text: recognitionPrompt,
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || `识别失败（${response.status}）`
        );
      }

      const rawContent = data.choices?.[0]?.message?.content;
      const resultText =
        typeof rawContent === "string"
          ? rawContent
          : Array.isArray(rawContent)
          ? rawContent
              .map((part: unknown) => {
                if (typeof part === "string") return part;
                if (
                  part &&
                  typeof part === "object" &&
                  "text" in part &&
                  typeof (part as { text?: unknown }).text === "string"
                ) {
                  return (part as { text: string }).text;
                }
                return "";
              })
              .join("")
          : "";
      if (!resultText) {
        throw new Error("没有获取到识别结果，请重试");
      }

      let parsed: RecognitionResult | null = null;
      try {
        const fenced = resultText.match(/```(?:json)?\s*([\s\S]*?)```/);
        const jsonText = (fenced ? fenced[1] : resultText).trim();
        const candidate = JSON.parse(jsonText);
        if (candidate && typeof candidate.plantName === "string") {
          parsed = candidate as RecognitionResult;
        }
      } catch {
        parsed = null;
      }

      if (parsed) {
        setRecognitionResult(parsed);
        alert("识别成功！");
      } else {
        setRawResultText(resultText);
        alert("识别完成！");
      }
    } catch (error) {
      console.error("植物识别失败:", error);
      const message = error instanceof Error ? error.message : "识别失败，请重试";
      setRecognitionError(message);
      alert(message);
    } finally {
      setIsRecognizing(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isChatting || !hasAPIKey) return;

    const currentInput = inputValue.trim();
    const userMessage: Message = {
      id: Date.now().toString(),
      content: currentInput,
      role: "user",
      timestamp: new Date(),
      type: "text",
    };

    const chatHistory = messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsChatting(true);
    setStreamingText("");

    let contextMessage = currentInput;
    if (recognitionResult) {
      contextMessage = `基于之前识别的植物：${recognitionResult.plantName}（${recognitionResult.scientificName}），用户问：${currentInput}`;
    } else if (rawResultText) {
      contextMessage = `基于之前的植物识别结果：${rawResultText}，用户问：${currentInput}`;
    }

    try {
      let accumulated = "";
      const response = await streamPlantCareChat(
        contextMessage,
        (chunk: string) => {
          accumulated += chunk;
          setStreamingText(accumulated);
        },
        chatHistory,
        "kimi"
      );

      if (response.code === 0 && response.data) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: response.data.content || accumulated,
          role: "assistant",
          timestamp: new Date(),
          type: "text",
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          content:
            response.msg ||
            "抱歉，我现在无法回答您的问题。请检查 API 配置后重试。",
          role: "assistant",
          timestamp: new Date(),
          type: "text",
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error("聊天发送失败:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "网络连接出现问题，请检查网络连接和API配置后重试。",
        role: "assistant",
        timestamp: new Date(),
        type: "text",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsChatting(false);
      setStreamingText("");
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview("");
    resetRecognition();
    setInputValue("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const hasResult = Boolean(recognitionResult || rawResultText);
  const confidencePercent = recognitionResult
    ? Math.min(100, Math.max(0, Math.round(recognitionResult.confidence * 100)))
    : 0;

  return (
    <div className={`${ui.page} ${styles.page}`}>
      <div className={ui.pageHead}>
        <div className={ui.pageHeadCopy}>
          <button
            type="button"
            className={ui.backLink}
            onClick={() => navigate("/ai")}
          >
            <ArrowLeft />
            返回 AI 助手
          </button>
          <h1 className={ui.title}>植物识别</h1>
          <p className={ui.subtitle}>
            上传一张清晰的照片，让小养帮你认识它，并给出接下来的养护建议。
          </p>
        </div>
      </div>

      {!hasAPIKey && (
        <section className={styles.configPanel}>
          <span className={styles.configIcon}>
            <InfoO />
          </span>
          <div className={styles.configBody}>
            <h2 className={styles.configTitle}>需要配置 KIMI 密钥</h2>
            <p className={styles.configText}>
              植物识别使用 Kimi 视觉模型。在项目根目录创建{" "}
              <code>.env.local</code>，添加下面的变量后重启开发服务：
            </p>
            <pre className={styles.codeBlock}>
              VITE_KIMI_API_KEY=sk-your-kimi-key
            </pre>
          </div>
        </section>
      )}

      {recognitionError && (
        <section className={styles.errorPanel} role="alert">
          <span className={styles.errorIcon}>
            <InfoO />
          </span>
          <div className={styles.errorBody}>
            <h2 className={styles.errorTitle}>识别没有完成</h2>
            <p className={styles.errorText}>{recognitionError}</p>
          </div>
        </section>
      )}

      <section className={`${ui.panel} ${styles.uploadPanel}`}>
        {!imagePreview ? (
          <label className={styles.uploadZone} htmlFor="plant-photo-input">
            <span className={styles.uploadIcon}>
              <PhotoO />
            </span>
            <h2>上传植物照片</h2>
            <p>选择一张光线清晰、叶片完整的照片，识别会更准确。</p>
            <span className={styles.uploadHint}>
              支持 JPG、PNG、WebP，文件大小不超过 10MB
            </span>
            <span className={styles.uploadCta}>选择照片</span>
            <input
              id="plant-photo-input"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className={ui.srOnly}
            />
          </label>
        ) : (
          <div className={styles.previewGrid}>
            <div className={styles.previewFrame}>
              <img src={imagePreview} alt="待识别的植物照片" />
            </div>
            <div className={styles.previewActions}>
              <div>
                <h2 className={styles.previewTitle}>准备识别</h2>
                <p className={styles.previewMeta}>
                  {imageFile?.name || "已选择照片"}
                  {imageFile
                    ? ` · ${(imageFile.size / 1024 / 1024).toFixed(2)} MB`
                    : ""}
                </p>
              </div>
              <div className={styles.actionRow}>
                <button
                  type="button"
                  className={ui.btnPrimary}
                  onClick={recognizePlant}
                  disabled={!hasAPIKey || isRecognizing}
                >
                  {isRecognizing ? "识别中..." : "开始识别"}
                  <Arrow />
                </button>
                <label className={styles.secondaryUpload}>
                  <PhotoO />
                  重新选择照片
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className={ui.srOnly}
                  />
                </label>
                <button
                  type="button"
                  className={ui.btnGhost}
                  onClick={clearImage}
                >
                  <Delete />
                  移除照片
                </button>
              </div>
              {!hasAPIKey && (
                <p className={styles.helperText}>
                  配置 Kimi 密钥后即可开始识别。
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {recognitionResult && (
        <section className={`${ui.panel} ${styles.resultPanel}`}>
          <div className={styles.resultHead}>
            <div>
              <span className={`${ui.pill} ${ui.pillHealthy}`}>识别完成</span>
              <h2 className={styles.resultName}>
                {recognitionResult.plantName}
              </h2>
              <p className={styles.resultScientific}>
                {recognitionResult.scientificName}
              </p>
            </div>
            <div className={styles.confidenceBlock}>
              <span className={styles.confidenceLabel}>识别置信度</span>
              <strong className={styles.confidenceValue}>
                {confidencePercent}%
              </strong>
              <div
                className={styles.confidenceTrack}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={confidencePercent}
                aria-label="识别置信度"
              >
                <span
                  className={styles.confidenceFill}
                  style={{ width: `${confidencePercent}%` }}
                />
              </div>
            </div>
          </div>

          {recognitionResult.description && (
            <div className={styles.resultBlock}>
              <h3>植物描述</h3>
              <p>{recognitionResult.description}</p>
            </div>
          )}

          {recognitionResult.careAdvice && (
            <div className={`${styles.resultBlock} ${styles.adviceBlock}`}>
              <h3>
                <PlantGlyph name="leaf" size={17} />
                养护建议
              </h3>
              <p>{recognitionResult.careAdvice}</p>
            </div>
          )}
        </section>
      )}

      {rawResultText && (
        <section className={`${ui.panel} ${styles.resultPanel}`}>
          <div className={styles.resultHead}>
            <div>
              <span className={`${ui.pill} ${ui.pillHealthy}`}>识别完成</span>
              <h2 className={styles.resultName}>识别结果</h2>
            </div>
          </div>
          <p className={styles.rawText}>{rawResultText}</p>
        </section>
      )}

      {(hasResult || messages.length > 0 || isChatting) && (
        <section className={`${ui.panel} ${styles.chatPanel}`}>
          <div className={styles.chatHead}>
            <div>
              <h2 className={ui.panelTitle}>继续问问小养</h2>
              <p className={ui.panelSub}>
                围绕这株植物的浇水、光照或施肥问题继续追问。
              </p>
            </div>
          </div>

          <div className={styles.messagesArea} ref={messagesAreaRef}>
            {messages.length === 0 &&
              !isChatting &&
              !streamingText && (
                <p className={styles.chatEmpty}>
                  已经认识这株植物了，可以继续问我关于它的养护问题。
                </p>
              )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`${styles.messageRow} ${
                  message.role === "user"
                    ? styles.userMessage
                    : styles.assistantMessage
                }`}
              >
                {message.role === "assistant" && (
                  <span className={styles.messageAvatar}>
                    <PlantGlyph name="sparkle" size={15} />
                  </span>
                )}
                <div className={styles.messageBubble}>
                  <div className={styles.messageText}>{message.content}</div>
                  <div className={styles.messageTime}>
                    {formatTime(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {streamingText && (
              <div
                className={`${styles.messageRow} ${styles.assistantMessage}`}
              >
                <span className={styles.messageAvatar}>
                  <PlantGlyph name="sparkle" size={15} />
                </span>
                <div className={styles.messageBubble}>
                  <div className={styles.messageText}>{streamingText}</div>
                </div>
              </div>
            )}

            {isChatting && !streamingText && (
              <div
                className={`${styles.messageRow} ${styles.assistantMessage}`}
              >
                <span className={styles.messageAvatar}>
                  <PlantGlyph name="sparkle" size={15} />
                </span>
                <div className={styles.messageBubble}>
                  <div className={styles.thinkingText}>正在思考...</div>
                </div>
              </div>
            )}

          </div>

          <form
            className={styles.composer}
            onSubmit={(event) => {
              event.preventDefault();
              void handleSendMessage();
            }}
          >
            <label htmlFor="recognition-chat-input" className={ui.srOnly}>
              输入你的养护问题
            </label>
            <textarea
              id="recognition-chat-input"
              rows={1}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="有任何养护问题都可以问我..."
              className={styles.chatInput}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void handleSendMessage();
                }
              }}
            />
            <button
              type="submit"
              className={styles.sendButton}
              aria-label="发送问题"
              disabled={!inputValue.trim() || isChatting || !hasAPIKey}
            >
              <Arrow />
            </button>
          </form>
        </section>
      )}
    </div>
  );
};

export default PlantRecognition;
