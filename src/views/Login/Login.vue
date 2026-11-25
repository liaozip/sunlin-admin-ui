<template>
  <div :class="prefixCls" class="sunlin-login">
    <!-- 背景层：与 index.html #loader-wrapper 加载页同源的科技品牌视觉 -->
    <div class="sunlin-login__grid"></div>
    <div class="sunlin-login__glow sunlin-login__glow--1"></div>
    <div class="sunlin-login__glow sunlin-login__glow--2"></div>
    <div class="sunlin-login__particles" aria-hidden="true">
      <span class="particle" style="left: 12%; width: 4px; height: 4px; animation-duration: 7s; animation-delay: 0s"></span>
      <span class="particle" style="left: 30%; width: 6px; height: 6px; animation-duration: 9s; animation-delay: 2s"></span>
      <span class="particle" style="left: 52%; width: 3px; height: 3px; animation-duration: 6s; animation-delay: 1s"></span>
      <span class="particle" style="left: 68%; width: 5px; height: 5px; animation-duration: 10s; animation-delay: 3s"></span>
      <span class="particle" style="left: 85%; width: 4px; height: 4px; animation-duration: 8s; animation-delay: 5s"></span>
    </div>

    <!-- 顶栏：移动端展示品牌，右侧保留主题 / 语言切换 -->
    <header class="sunlin-login__topbar">
      <div class="topbar-brand at-xl:hidden">
        <img alt="" class="brand-logo" src="@/assets/imgs/logo.png" />
        <span class="brand-name">{{ appStore.getTitle }}</span>
      </div>
      <div class="topbar-tools">
        <ThemeSwitch />
        <LocaleDropdown />
      </div>
    </header>

    <!-- 主体：左侧品牌叙事 + 右侧玻璃拟态登录卡片 -->
    <main class="sunlin-login__body">
      <section class="login-brand lt-xl:hidden">
        <img alt="" class="login-brand__logo" src="@/assets/imgs/logo.png" />
        <h1 class="login-brand__title">{{ appStore.getTitle }}</h1>
        <p class="login-brand__en">SUNLIN DIGITAL INTELLIGENCE TECHNOLOGY</p>
        <div class="login-brand__line"></div>
        <p class="login-brand__welcome">{{ t('login.welcome') }}</p>
        <p class="login-brand__desc">{{ t('login.message') }}</p>
        <p class="login-brand__slogan">燊霖数智科技 · 数字智能驱动</p>
      </section>

      <section class="login-card">
        <div class="login-card__shine"></div>
        <div class="login-card__body">
          <Transition appear enter-active-class="animate__animated animate__bounceInRight">
            <div class="login-card__forms">
              <!-- 账号登录 -->
              <LoginForm class="login-form-pane" />
              <!-- 手机登录 -->
              <MobileForm class="login-form-pane" />
              <!-- 二维码登录 -->
              <QrCodeForm class="login-form-pane" />
              <!-- 注册 -->
              <RegisterForm class="login-form-pane" />
              <!-- 三方登录 -->
              <SSOLoginVue class="login-form-pane" />
              <!-- 忘记密码 -->
              <ForgetPasswordForm class="login-form-pane" />
            </div>
          </Transition>
        </div>
      </section>
    </main>

    <footer class="sunlin-login__footer">
      <span>© 2026 {{ appStore.getTitle }}</span>
      <span class="footer-sep">·</span>
      <span>企业级单体开发底座</span>
    </footer>
  </div>
</template>

<script lang="ts" setup>
import { useDesign } from '@/hooks/web/useDesign'
import { useAppStore } from '@/store/modules/app'
import { ThemeSwitch } from '@/layout/components/ThemeSwitch'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'

import {
  LoginForm,
  MobileForm,
  QrCodeForm,
  RegisterForm,
  SSOLoginVue,
  ForgetPasswordForm
} from './components'

defineOptions({ name: 'Login' })

const { t } = useI18n()
const appStore = useAppStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')
</script>

<style lang="scss" scoped>
/* 与 index.html #loader-wrapper 保持同一套渐变 / 光晕 / 网格 / 粒子视觉 */
.sunlin-login {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var(--brand-text);
  background:
    radial-gradient(ellipse at 20% 20%, rgba(56, 189, 248, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 80%, rgba(99, 102, 241, 0.14) 0%, transparent 50%),
    linear-gradient(135deg, var(--brand-bg-1) 0%, var(--brand-bg-2) 45%, var(--brand-bg-3) 100%);
}

.sunlin-login__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--brand-grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--brand-grid-line) 1px, transparent 1px);
  background-size: 48px 48px;
  -webkit-mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.9) 0%, transparent 75%);
  mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.9) 0%, transparent 75%);
  pointer-events: none;
}

.sunlin-login__glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.4;
  animation: sunlinGlowFloat 12s ease-in-out infinite alternate;
  pointer-events: none;

  &--1 {
    width: 520px;
    height: 520px;
    left: -140px;
    top: -140px;
    background: radial-gradient(circle, rgba(56, 189, 248, 0.35) 0%, transparent 70%);
  }

  &--2 {
    width: 460px;
    height: 460px;
    right: -120px;
    bottom: -120px;
    background: radial-gradient(circle, rgba(99, 102, 241, 0.38) 0%, transparent 70%);
    animation-delay: -4s;
  }
}

@keyframes sunlinGlowFloat {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(40px, -30px) scale(1.15); }
}

.sunlin-login__particles {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;

  .particle {
    position: absolute;
    bottom: -10px;
    border-radius: 50%;
    background: rgba(125, 211, 252, 0.5);
    box-shadow: 0 0 8px rgba(125, 211, 252, 0.6);
    animation: sunlinParticleRise linear infinite;
  }
}

@keyframes sunlinParticleRise {
  0% { transform: translateY(0); opacity: 0; }
  10% { opacity: 0.8; }
  90% { opacity: 0.4; }
  100% { transform: translateY(-100vh); opacity: 0; }
}

/* 顶栏 */
.sunlin-login__topbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 68px;
  padding: 0 40px;

  .topbar-brand {
    display: flex;
    align-items: center;

    .brand-logo {
      width: 40px;
      height: 40px;
      margin-right: 12px;
    }

    .brand-name {
      font-size: 18px;
      font-weight: 700;
      color: var(--brand-text-strong);
      letter-spacing: 1px;
    }
  }

  .topbar-tools {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-left: auto;
    color: var(--brand-text);

    :deep(svg),
    :deep(.el-icon),
    :deep(i) {
      color: var(--brand-text);
    }
  }
}

/* 主体布局 */
.sunlin-login__body {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 80px;
  width: 100%;
  height: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 68px 48px 56px;
}

/* 左侧品牌叙事 */
.login-brand {
  flex: 1;
  min-width: 0;

  &__logo {
    width: 72px;
    height: 72px;
    margin-bottom: 28px;
    filter: drop-shadow(0 0 18px rgba(56, 189, 248, 0.45));
  }

  &__title {
    margin: 0;
    font-size: 40px;
    font-weight: 700;
    letter-spacing: 4px;
    color: var(--brand-text-strong);
    text-shadow: 0 0 24px rgba(56, 189, 248, 0.55), 0 0 60px rgba(99, 102, 241, 0.3);
  }

  &__en {
    margin: 12px 0 0;
    font-size: 13px;
    letter-spacing: 6px;
    color: var(--brand-text-en);
    opacity: 0.85;
  }

  &__line {
    width: 64px;
    height: 3px;
    margin: 32px 0;
    border-radius: 3px;
    background: linear-gradient(90deg, var(--brand-sky), var(--brand-indigo-deep));
    box-shadow: 0 0 14px rgba(56, 189, 248, 0.5);
  }

  &__welcome {
    margin: 0 0 8px;
    font-size: 22px;
    font-weight: 500;
    letter-spacing: 2px;
    color: var(--brand-text);
  }

  &__desc {
    margin: 0;
    font-size: 15px;
    letter-spacing: 2px;
    color: var(--brand-text-sub);
  }

  &__slogan {
    margin: 48px 0 0;
    font-size: 13px;
    letter-spacing: 4px;
    color: var(--brand-text-muted);
  }
}

/* 右侧玻璃拟态登录卡片 */
.login-card {
  position: relative;
  flex: 0 0 420px;
  max-width: 420px;
  padding: 36px 32px;
  border: 1px solid rgba(56, 189, 248, 0.22);
  border-radius: 20px;
  background: linear-gradient(160deg, rgba(20, 43, 82, 0.55), rgba(11, 18, 32, 0.65));
  box-shadow:
    0 20px 60px rgba(2, 8, 23, 0.55),
    inset 0 0 60px rgba(56, 189, 248, 0.05),
    0 0 1px rgba(125, 211, 252, 0.4);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);

  /* 局部覆盖 Element Plus 变量，保证表单在深色玻璃上始终可读（不随 light/dark 主题漂移） */
  --el-color-primary: #38bdf8;
  --el-color-primary-light-3: #7dd3fc;
  --el-color-primary-light-5: #bae6fd;
  --el-color-primary-light-7: #e0f2fe;
  --el-color-primary-light-8: #f0f9ff;
  --el-color-primary-light-9: #f0f9ff;
  --el-color-primary-dark-2: #0ea5e9;
  --el-text-color-primary: #e2e8f0;
  --el-text-color-regular: #cbd5e1;
  --el-text-color-secondary: #94a3b8;
  --el-text-color-placeholder: #64748b;
  --el-border-color: rgba(148, 163, 184, 0.35);
  --el-border-color-light: rgba(148, 163, 184, 0.25);
  --el-fill-color-blank: rgba(11, 18, 32, 0.5);
  --el-fill-color-light: rgba(56, 189, 248, 0.08);
  --el-bg-color: transparent;
  --el-bg-color-overlay: #142b52;

  &__shine {
    position: absolute;
    top: -1px;
    left: 24px;
    width: 120px;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(90deg, transparent, var(--brand-sky), transparent);
    box-shadow: 0 0 12px rgba(56, 189, 248, 0.8);
  }

  &__forms {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
    min-height: 0;
  }

  :deep(.login-form-pane) {
    width: 100%;
    margin: auto;
    padding: 0;
  }

  /* 表单标题 */
  :deep(h2) {
    color: var(--brand-text-strong);
    letter-spacing: 2px;
  }

  /* 输入框 */
  :deep(.el-input__wrapper) {
    background-color: var(--el-fill-color-blank);
    box-shadow: 0 0 0 1px var(--el-border-color) inset;

    &:hover,
    &.is-focus {
      box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.7) inset, 0 0 12px rgba(56, 189, 248, 0.25);
    }
  }

  :deep(.el-input__inner) {
    color: var(--brand-text-strong);

    &::placeholder {
      color: var(--el-text-color-placeholder);
    }
  }

  /* 记住我 / 忘记密码 / 其他登录方式 */
  :deep(.el-checkbox__label),
  :deep(.el-link),
  :deep(.el-divider__text) {
    color: var(--brand-text-sub);
  }

  :deep(.el-divider__text) {
    background-color: transparent;
  }

  :deep(.el-divider__line) {
    --el-border-color: rgba(148, 163, 184, 0.2);
  }

  /* 主按钮：品牌渐变 + 发光 */
  :deep(.el-button--primary) {
    border: none;
    background: linear-gradient(135deg, var(--brand-sky), var(--brand-indigo-deep));
    box-shadow: 0 6px 20px rgba(56, 189, 248, 0.35);

    &:hover {
      background: linear-gradient(135deg, #7dd3fc, #6366f1);
    }
  }

  :deep(.el-card) {
    background-color: transparent;
    border-color: rgba(148, 163, 184, 0.2);
  }
}

/* 页脚 */
.sunlin-login__footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 48px;
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--brand-text-muted);

  .footer-sep {
    opacity: 0.6;
  }
}
</style>
