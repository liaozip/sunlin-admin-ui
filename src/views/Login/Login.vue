<template>
  <div :class="prefixCls" class="sunlin-login">
    <!-- 背景层：与 index.html #loader-wrapper 加载页同源的明亮品牌视觉 -->
    <div class="sunlin-login__aurora sunlin-login__aurora--1"></div>
    <div class="sunlin-login__aurora sunlin-login__aurora--2"></div>
    <div class="sunlin-login__aurora sunlin-login__aurora--3"></div>
    <div class="sunlin-login__grid"></div>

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

    <!-- 主体：左侧品牌叙事 + 右侧精密登录面板 -->
    <main class="sunlin-login__body">
      <section class="login-brand lt-xl:hidden">
        <!-- 品牌主标识：三级字号层次 -->
        <div class="login-brand__lockup">
          <h1 class="login-brand__cn">燊霖数智</h1>
          <p class="login-brand__en">SUNLIN-DIT</p>
          <p class="login-brand__full">SUNLIN DIGITAL INTELLIGENCE TECHNOLOGY</p>
        </div>

        <!-- 细线 + 徽标 -->
        <div class="login-brand__rule">
          <span class="rule-line"></span>
          <span class="rule-badge">企业级单体开发底座</span>
        </div>

        <!-- 欢迎语 -->
        <div class="login-brand__greet">
          <p class="greet-title">{{ t('login.welcome') }}</p>
          <p class="greet-desc">{{ t('login.message') }}</p>
        </div>

        <!-- 能力规格卡：编号 + 标题 -->
        <ul class="login-brand__specs">
          <li class="spec">
            <span class="spec-no">01</span>
            <span class="spec-title">统一身份与权限底座</span>
          </li>
          <li class="spec">
            <span class="spec-no">02</span>
            <span class="spec-title">全链路数字化治理能力</span>
          </li>
          <li class="spec">
            <span class="spec-no">03</span>
            <span class="spec-title">数字智能驱动业务增长</span>
          </li>
        </ul>

        <!-- slogan -->
        <p class="login-brand__slogan">燊霖数智科技 · 数字智能驱动</p>
      </section>

      <section class="login-card">
        <!-- 四角装饰角标：精密仪器感 -->
        <span class="corner corner--tl"></span>
        <span class="corner corner--tr"></span>
        <span class="corner corner--bl"></span>
        <span class="corner corner--br"></span>

        <div class="login-card__head">
          <p class="login-card__eyebrow">
            <span class="eyebrow-tag">AUTH</span>
            {{ appStore.getTitle }}
          </p>
          <h2 class="login-card__title">欢迎回来</h2>
          <p class="login-card__subtitle">请使用您的企业账号登录管理控制台</p>
        </div>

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

        <p class="login-card__foot">登录即代表您同意平台服务条款与隐私政策</p>
      </section>
    </main>

    <footer class="sunlin-login__footer">
      <span class="footer-brand">© 2026 {{ appStore.getTitle }}</span>
      <span class="footer-sep"></span>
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
/* 与 index.html #loader-wrapper 同一套视觉语言：明亮克制的商业质感，非霓虹赛博风 */
.sunlin-login {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: auto;
  color: var(--brand-text);
  background:
    radial-gradient(ellipse 55% 45% at 16% 10%, var(--brand-aurora-1) 0%, transparent 62%),
    radial-gradient(ellipse 50% 42% at 86% 88%, var(--brand-aurora-2) 0%, transparent 62%),
    radial-gradient(ellipse 42% 38% at 74% 14%, var(--brand-aurora-3) 0%, transparent 60%),
    linear-gradient(168deg, var(--brand-canvas) 0%, var(--brand-canvas-deep) 100%);
}

/* 柔和弥散光晕 */
.sunlin-login__aurora {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  pointer-events: none;

  &--1 {
    width: 560px;
    height: 560px;
    left: -160px;
    top: -180px;
    background: radial-gradient(circle, var(--brand-aurora-1) 0%, transparent 70%);
  }

  &--2 {
    width: 520px;
    height: 520px;
    right: -140px;
    bottom: -180px;
    background: radial-gradient(circle, var(--brand-aurora-2) 0%, transparent 70%);
  }

  &--3 {
    width: 420px;
    height: 420px;
    right: 16%;
    top: 6%;
    background: radial-gradient(circle, var(--brand-aurora-3) 0%, transparent 70%);
  }
}

/* 极淡底纹网格，纯质感、无发光 */
.sunlin-login__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(22, 35, 63, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(22, 35, 63, 0.03) 1px, transparent 1px);
  background-size: 64px 64px;
  -webkit-mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.7) 0%, transparent 76%);
  mask-image: radial-gradient(ellipse at center, rgba(0, 0, 0, 0.7) 0%, transparent 76%);
  pointer-events: none;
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
  height: 72px;
  padding: 0 44px;

  .topbar-brand {
    display: flex;
    align-items: center;

    .brand-logo {
      width: 38px;
      height: 38px;
      margin-right: 12px;
    }

    .brand-name {
      font-size: 17px;
      font-weight: 600;
      color: var(--brand-text-strong);
      letter-spacing: 0.5px;
    }
  }

  .topbar-tools {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-left: auto;
    color: var(--brand-text-sub);

    :deep(svg),
    :deep(.el-icon),
    :deep(i) {
      color: var(--brand-text-sub);
    }
  }
}

/* 主体布局：左右两栏 */
.sunlin-login__body {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 104px;
  width: 100%;
  min-height: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 96px 48px 72px;
}

/* ================= 左侧品牌叙事：编辑式排版 ================= */
.login-brand {
  flex: 1;
  min-width: 0;
  max-width: 540px;

  /* 品牌主标识：三级字号层次 */
  &__lockup {
    margin-bottom: 26px;
  }

  &__cn {
    margin: 0;
    font-family: var(--brand-font-display);
    font-size: 52px;
    font-weight: 700;
    /* 中文大标题用紧字距，视觉更聚拢有力 */
    letter-spacing: 2px;
    line-height: 1.05;
    color: var(--brand-text-strong);
  }

  &__en {
    margin: 16px 0 0;
    font-family: var(--brand-font-display);
    font-size: 20px;
    font-weight: 600;
    /* 英文用宽字距，与中文形成节奏对比 */
    letter-spacing: 10px;
    color: var(--brand-primary);
  }

  &__full {
    margin: 9px 0 0;
    font-family: var(--brand-font-mono);
    font-size: 10px;
    font-weight: 400;
    letter-spacing: 1.5px;
    color: var(--brand-text-muted);
  }

  /* 细线 + 徽标：徽标左对齐，细线向右延伸至栏尾 */
  &__rule {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 24px;

    .rule-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, var(--brand-line), transparent);
    }

    .rule-badge {
      flex: 0 0 auto;
      order: -1;
      height: 26px;
      padding: 0 12px;
      border: 1px solid var(--brand-line);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.7);
      font-size: 11.5px;
      line-height: 24px;
      letter-spacing: 0.5px;
      color: var(--brand-text-sub);
    }
  }

  /* 欢迎语 */
  &__greet {
    .greet-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      letter-spacing: 1px;
      color: var(--brand-text-strong);
    }

    .greet-desc {
      margin: 8px 0 0;
      font-size: 13.5px;
      line-height: 1.8;
      letter-spacing: 0.5px;
      color: var(--brand-text-sub);
    }
  }

  /* 能力规格卡：三列编号卡片 */
  &__specs {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0;
    margin: 28px 0 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--brand-line-soft);

    .spec {
      padding: 16px 16px 0 0;
      border-right: 1px solid var(--brand-line-soft);

      &:not(:first-child) {
        padding-left: 16px;
      }

      &:last-child {
        border-right: none;
      }
    }

    .spec-no {
      display: block;
      font-family: var(--brand-font-mono);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 1px;
      color: var(--brand-accent);
    }

    .spec-title {
      display: block;
      margin-top: 8px;
      font-size: 12.5px;
      font-weight: 500;
      line-height: 1.5;
      letter-spacing: 0.3px;
      color: var(--brand-text);
    }
  }

  /* slogan：等宽小字，与上方内容形成收尾 */
  &__slogan {
    margin: 26px 0 0;
    font-family: var(--brand-font-mono);
    font-size: 10.5px;
    letter-spacing: 1.4px;
    color: var(--brand-text-muted);
  }
}

/* ================= 右侧登录面板：精密仪器感 ================= */
.login-card {
  position: relative;
  flex: 0 0 408px;
  width: 408px;
  max-width: 100%;
  padding: 30px 32px 20px;
  border: 1px solid var(--brand-line);
  border-radius: 4px;
  background: var(--brand-surface);
  box-shadow: var(--brand-shadow-card);

  /* 局部覆盖 Element Plus 变量：登录页固定浅色，表单在白底上保持清晰可读 */
  --el-color-primary: #2f4b8f;
  --el-color-primary-light-3: #5a72ac;
  --el-color-primary-light-5: #8a9cc4;
  --el-color-primary-light-7: #bcc7dc;
  --el-color-primary-light-8: #d5dceb;
  --el-color-primary-light-9: #eef1f7;
  --el-color-primary-dark-2: #233a72;
  --el-text-color-primary: #16233f;
  --el-text-color-regular: #33415c;
  --el-text-color-secondary: #6b7a93;
  --el-text-color-placeholder: #9aa6bb;
  --el-border-color: #dde3ee;
  --el-border-color-light: #e8ecf4;
  --el-border-color-lighter: #eef1f7;
  --el-fill-color-blank: #ffffff;
  --el-fill-color-light: #f4f6fa;
  --el-bg-color: #ffffff;
  --el-bg-color-overlay: #ffffff;

  /* 四角装饰角标 */
  .corner {
    position: absolute;
    width: 9px;
    height: 9px;
    border-color: var(--brand-primary);
    border-style: solid;
    border-width: 0;
    opacity: 0.55;

    &--tl {
      top: -1px;
      left: -1px;
      border-top-width: 1.5px;
      border-left-width: 1.5px;
    }

    &--tr {
      top: -1px;
      right: -1px;
      border-top-width: 1.5px;
      border-right-width: 1.5px;
    }

    &--bl {
      bottom: -1px;
      left: -1px;
      border-bottom-width: 1.5px;
      border-left-width: 1.5px;
    }

    &--br {
      bottom: -1px;
      right: -1px;
      border-bottom-width: 1.5px;
      border-right-width: 1.5px;
    }
  }

  /* 卡片头：品牌眉标 + 主标题 + 副标题 */
  &__head {
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--brand-line-soft);
  }

  &__eyebrow {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 12px;
    font-family: var(--brand-font-mono);
    font-size: 10.5px;
    font-weight: 400;
    letter-spacing: 1.4px;
    color: var(--brand-text-muted);

    .eyebrow-tag {
      padding: 2px 6px;
      border-radius: 2px;
      background: var(--brand-primary-soft);
      font-weight: 500;
      letter-spacing: 1px;
      color: var(--brand-primary);
    }
  }

  &__title {
    margin: 0;
    font-size: 23px;
    font-weight: 700;
    letter-spacing: 2px;
    color: var(--brand-text-strong);
  }

  &__subtitle {
    margin: 8px 0 0;
    font-size: 12.5px;
    letter-spacing: 0.5px;
    color: var(--brand-text-sub);
  }

  &__forms {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
    min-height: 0;
  }

  &__foot {
    margin: 22px 0 0;
    padding-top: 16px;
    border-top: 1px solid var(--brand-line-soft);
    font-size: 11px;
    line-height: 1.6;
    letter-spacing: 0.3px;
    text-align: center;
    color: var(--brand-text-muted);
  }

  :deep(.login-form-pane) {
    width: 100%;
    margin: auto;
    padding: 0;
  }

  /* 表单内的状态标题（登录 / 注册 / 手机登录…）：弱化为次级，避免与卡片头部争主次 */
  :deep(h2) {
    margin-bottom: 4px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 1px;
    color: var(--brand-text-sub);
  }

  /* 输入框：柔和描边 + 聚焦时品牌色 */
  :deep(.el-input__wrapper) {
    background-color: var(--brand-surface-soft);
    box-shadow: 0 0 0 1px var(--el-border-color) inset;
    transition: box-shadow 0.2s ease;

    &:hover {
      box-shadow: 0 0 0 1px #c6d0e2 inset;
    }

    &.is-focus {
      background-color: var(--brand-surface);
      box-shadow: 0 0 0 1px var(--brand-primary) inset, 0 0 0 3px var(--brand-primary-soft);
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
    background-color: var(--brand-surface);
  }

  /* 主按钮：品牌实色，克制的通透感 */
  :deep(.el-button--primary) {
    border: none;
    background: linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-primary-deep) 100%);
    box-shadow: 0 6px 16px -6px rgba(47, 75, 143, 0.5);

    &:hover {
      background: linear-gradient(135deg, var(--brand-primary-deep) 0%, #17274d 100%);
    }
  }

  :deep(.el-button:not(.el-button--primary)) {
    border-color: var(--el-border-color);
    color: var(--brand-text);
    background: var(--brand-surface-soft);

    &:hover {
      border-color: var(--brand-primary);
      color: var(--brand-primary);
      background: var(--brand-primary-soft);
    }
  }

  :deep(.el-card) {
    background-color: var(--brand-surface-soft);
    border-color: var(--brand-line-soft);
  }
}

/* 页脚 */
.sunlin-login__footer {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0 24px 26px;
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--brand-text-muted);

  .footer-brand {
    font-family: var(--brand-font-mono);
    font-size: 11px;
    letter-spacing: 0.6px;
  }

  /* 分隔用短横线，替代圆点，更贴合精密排版 */
  .footer-sep {
    width: 22px;
    height: 1px;
    background: var(--brand-line);
  }
}
</style>
