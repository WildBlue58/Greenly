import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Arrow,
  ArrowLeft,
  ChatO,
  InfoO,
  PhotoO,
  Search,
  SettingO,
} from "@react-vant/icons";
import { useAI, useTitle } from "../../hooks";
import type { ChatMessage } from "../../store/types";
import { PlantGlyph } from "../../components/common/PlantGlyph";
import ui from "../../components/common/ui.module.css";
import styles from "./ai.module.css";

const QUICK_QUESTIONS = [
  "如何给植物浇水？",
  "植物叶子发黄怎么办？",
  "什么植物适合新手？",
  "如何判断植物缺水？",
  "多肉植物怎么养护？",
  "室内植物需要多少光照？",
];

const formatTime = (value: Date | string) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AIPage: React.FC = () => {
  useTitle();
  const navigate = useNavigate();
  const {
    sendChatMessage,
    aiLoading,
    chatMessages: rawChatMessages,
    clearChat,
  } = useAI();

  const chatMessages = useMemo(
    () => (rawChatMessages || []) as ChatMessage[],
    [rawChatMessages]
  );

  const apiConfig = useMemo(() => {
    const deepseekKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
    const kimiKey = import.meta.env.VITE_KIMI_API_KEY;
    return {
      hasDeepSeek: Boolean(deepseekKey),
      hasKimi: Boolean(kimiKey),
      hasAnyKey: Boolean(deepseekKey || kimiKey),
    };
  }, []);

  const [inputValue, setInputValue] = useState("");
  const [chatMode, setChatMode] = useState<"welcome" | "chat">("welcome");
  const messagesAreaRef = useRef<HTMLDivElement>(null);

  const features = useMemo(
    () => [
      {
        key: "recognition",
        icon: <Search />,
        title: "植物识别",
        description: "上传植物照片，获取识别结果与养护建议",
        action: () => navigate("/ai/recognition"),
        available: true,
        tone: "moss",
      },
      {
        key: "generate",
        icon: <PhotoO />,
        title: "图片生成",
        description: "根据描述生成植物相关的图片",
        action: () => alert("图片生成功能即将上线！"),
        available: false,
        tone: "lime",
      },
      {
        key: "settings",
        icon: <SettingO />,
        title: "AI 设置",
        description: "配置模型与个性化选项",
        action: () => alert("AI设置功能即将上线！"),
        available: false,
        tone: "clay",
      },
    ],
    [navigate]
  );

  const lastMessage =
    chatMessages.length > 0 ? chatMessages[chatMessages.length - 1] : null;
  const lastContent = lastMessage?.content || "";

  useEffect(() => {
    if (chatMode === "chat") {
      const area = messagesAreaRef.current;
      if (!area) return;
      area.scrollTo({
        top: area.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatMode, chatMessages.length, lastContent]);

  const handleSendMessage = async () => {
    const text = inputValue.trim();
    if (!text || aiLoading || !apiConfig.hasAnyKey) return;
    setInputValue("");
    await sendChatMessage(text);
  };

  const handleQuickQuestion = async (question: string) => {
    if (!apiConfig.hasAnyKey || aiLoading) return;
    if (chatMode === "welcome") {
      clearChat();
      setChatMode("chat");
    }
    await sendChatMessage(question);
  };

  const startNewChat = () => {
    clearChat();
    setChatMode("chat");
  };

  const backToWelcome = () => {
    clearChat();
    setChatMode("welcome");
    setInputValue("");
  };

  const visibleMessages = chatMessages.filter(
    (message) =>
      !(message.role === "assistant" && !message.content && aiLoading)
  );
  const showThinking =
    aiLoading &&
    (!lastMessage ||
      lastMessage.role === "user" ||
      (lastMessage.role === "assistant" && !lastMessage.content));

  return (
    <div className={ui.page}>
      <div className={ui.pageHead}>
        <div className={ui.pageHeadCopy}>
          <h1 className={ui.title}>AI 植物助手</h1>
          <p className={ui.subtitle}>
            把叶片的状态、浇水的疑问交给小养，一起把养护判断做得更从容。
          </p>
        </div>
        <div className={styles.statusRow} aria-label="AI 配置状态">
          <span
            className={`${styles.statusChip} ${
              apiConfig.hasDeepSeek ? styles.statusOk : styles.statusOff
            }`}
          >
            <span className={styles.statusDot} />
            DeepSeek {apiConfig.hasDeepSeek ? "已配置" : "未配置"}
          </span>
          <span
            className={`${styles.statusChip} ${
              apiConfig.hasKimi ? styles.statusOk : styles.statusOff
            }`}
          >
            <span className={styles.statusDot} />
            Kimi {apiConfig.hasKimi ? "已配置" : "未配置"}
          </span>
        </div>
      </div>

      {!apiConfig.hasAnyKey && (
        <section className={styles.configPanel}>
          <span className={styles.configIcon}>
            <InfoO />
          </span>
          <div className={styles.configBody}>
            <h2 className={styles.configTitle}>还没有配置 AI 密钥</h2>
            <p className={styles.configText}>
              在项目根目录创建 <code>.env.local</code>，填入下面任意一个密钥后重启开发服务，即可使用对话与植物识别。
            </p>
            <pre className={styles.codeBlock}>
              {`VITE_DEEPSEEK_API_KEY=sk-your-deepseek-key\nVITE_KIMI_API_KEY=sk-your-kimi-key`}
            </pre>
          </div>
        </section>
      )}

      {chatMode === "welcome" ? (
        <div className={styles.welcomeGrid}>
          <section className={styles.assistantPanel}>
            <div className={styles.assistantMark}>
              <PlantGlyph name="sparkle" size={26} />
            </div>
            <h2 className={styles.assistantTitle}>
              今天想聊聊哪一株植物？
            </h2>
            <p className={styles.assistantText}>
              选一个常见问题快速开始，或者点击「开始对话」，把植物最近的叶片、光照和浇水情况告诉小养。
            </p>

            <div className={styles.questionBlock}>
              <h3 className={styles.questionTitle}>常见问题</h3>
              <div className={styles.questionGrid}>
                {QUICK_QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    className={styles.questionButton}
                    onClick={() => handleQuickQuestion(question)}
                    disabled={!apiConfig.hasAnyKey || aiLoading}
                  >
                    <span>{question}</span>
                    <Arrow />
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.assistantActions}>
              <button
                type="button"
                className={ui.btnPrimary}
                onClick={startNewChat}
                disabled={!apiConfig.hasAnyKey}
              >
                <ChatO />
                开始对话
              </button>
              {!apiConfig.hasAnyKey && (
                <span className={styles.helperText}>
                  请先配置 API 密钥后使用
                </span>
              )}
            </div>
          </section>

          <aside className={`${ui.panel} ${styles.toolsPanel}`}>
            <h2 className={ui.panelTitle}>其他工具</h2>
            <p className={ui.panelSub}>
              除了聊天，还可以用照片来认识植物。
            </p>
            <div className={styles.toolList}>
              {features.map((feature) => (
                <button
                  key={feature.key}
                  type="button"
                  className={styles.toolRow}
                  onClick={feature.action}
                >
                  <span
                    className={`${styles.toolIcon} ${styles[feature.tone]}`}
                  >
                    {feature.icon}
                  </span>
                  <span className={styles.toolCopy}>
                    <strong>
                      {feature.title}
                      {!feature.available && (
                        <span className={styles.comingPill}>即将上线</span>
                      )}
                    </strong>
                    <small>{feature.description}</small>
                  </span>
                  <Arrow className={styles.toolArrow} />
                </button>
              ))}
            </div>
          </aside>
        </div>
      ) : (
        <section className={styles.chatShell}>
          <div className={styles.chatHeader}>
            <button
              type="button"
              className={styles.chatBack}
              onClick={backToWelcome}
            >
              <ArrowLeft />
              返回助手首页
            </button>
            <div className={styles.chatHeaderInfo}>
              <h2 className={styles.chatTitle}>与植物助手对话</h2>
              <p className={styles.chatSubtitle}>
                围绕你的植物养护问题继续追问
              </p>
            </div>
          </div>

          <div className={styles.messagesArea} ref={messagesAreaRef}>
            <div className={styles.messagesList}>
              {visibleMessages.length === 0 && !aiLoading ? (
                <div className={styles.emptyChat}>
                  <span className={styles.emptyMark}>
                    <PlantGlyph name="sparkle" size={24} />
                  </span>
                  <h3>开始你的植物养护咨询</h3>
                  <p>可以描述叶片颜色、浇水频率，或者直接选一个问题开始。</p>
                  <div className={styles.emptyQuestions}>
                    {QUICK_QUESTIONS.slice(0, 4).map((question) => (
                      <button
                        key={question}
                        type="button"
                        className={styles.questionButton}
                        onClick={() => handleQuickQuestion(question)}
                        disabled={!apiConfig.hasAnyKey || aiLoading}
                      >
                        <span>{question}</span>
                        <Arrow />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                visibleMessages.map((message) => (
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
                        <PlantGlyph name="sparkle" size={16} />
                      </span>
                    )}
                    <div className={styles.messageBubble}>
                      <div className={styles.messageText}>{message.content}</div>
                      <div className={styles.messageTime}>
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  </div>
                ))
              )}

              {showThinking && (
                <div
                  className={`${styles.messageRow} ${styles.assistantMessage}`}
                >
                  <span className={styles.messageAvatar}>
                    <PlantGlyph name="sparkle" size={16} />
                  </span>
                  <div className={styles.messageBubble}>
                    <div className={styles.loadingMessage}>
                      <span className={styles.thinkingDots} aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      正在思考...
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

          <form
            className={styles.composer}
            onSubmit={(event) => {
              event.preventDefault();
              void handleSendMessage();
            }}
          >
            <div className={styles.composerInner}>
              <label htmlFor="ai-chat-input" className={ui.srOnly}>
                输入你的植物养护问题
              </label>
              <textarea
                id="ai-chat-input"
                rows={1}
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="输入你的植物养护问题..."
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
                disabled={
                  !inputValue.trim() || aiLoading || !apiConfig.hasAnyKey
                }
              >
                <Arrow />
              </button>
            </div>
            <p className={styles.composerHint}>
              Enter 发送，Shift + Enter 换行
            </p>
          </form>
        </section>
      )}
    </div>
  );
};

export default AIPage;
