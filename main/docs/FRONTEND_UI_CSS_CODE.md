# FRONTEND UI CSS CODE

File này gom toàn bộ CSS hiện có trong frontend/src/styles. Khi AI UI chỉnh JSX, cần giữ hoặc cập nhật tương ứng các selector/class/id đang được dùng.

## frontend/src/styles/animations.css

```css
.page-enter {
  animation: page-enter 360ms ease both;
}

.float-soft {
  animation: float-soft 4.5s ease-in-out infinite;
}

@keyframes page-enter {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float-soft {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}
```

## frontend/src/styles/base.css

```css
:root {
  color: #1f2933;
  background: #f7f8f6;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

button,
input,
select {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  background:
    radial-gradient(circle at 12% 10%, rgba(16, 185, 129, 0.08), transparent 28%),
    radial-gradient(circle at 88% 14%, rgba(14, 165, 233, 0.08), transparent 26%),
    linear-gradient(180deg, rgba(248, 250, 252, 0.97), rgba(238, 245, 239, 0.96)),
    #f7f8f6;
}

.dark .app-shell {
  background:
    radial-gradient(circle at 12% 10%, rgba(16, 185, 129, 0.1), transparent 28%),
    radial-gradient(circle at 88% 14%, rgba(14, 165, 233, 0.08), transparent 26%),
    linear-gradient(180deg, rgba(9, 9, 11, 0.98), rgba(24, 24, 27, 0.96)),
    #09090b;
}
```

## frontend/src/styles/components.css

```css
.glass-panel {
  border: 1px solid rgba(228, 228, 231, 0.78);
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(18px);
}

.interactive-card {
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    border-color 180ms ease;
}

.interactive-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 22px 60px rgba(15, 23, 42, 0.11);
}

.soft-shine {
  position: relative;
  overflow: hidden;
}

.soft-shine::after {
  position: absolute;
  inset: 0;
  pointer-events: none;
  content: '';
  background: linear-gradient(110deg, transparent 0%, rgba(255, 255, 255, 0.58) 44%, transparent 58%);
  transform: translateX(-115%);
  transition: transform 700ms ease;
}

.soft-shine:hover::after {
  transform: translateX(115%);
}

.focus-ring {
  outline: 3px solid rgba(16, 185, 129, 0.25);
  outline-offset: 2px;
}
```

## frontend/src/styles/index.css

```css
@import './base.css';
@import './components.css';
@import './animations.css';
@import './pages/memory-palace.css';
@import './pages/profile-menu.css';

@tailwind base;
@tailwind components;
@tailwind utilities;
```

## frontend/src/styles/pages/memory-palace.css

```css
.memory-room {
  background:
    linear-gradient(90deg, rgba(255, 255, 255, 0.65) 0 1px, transparent 1px 100%),
    linear-gradient(0deg, rgba(255, 255, 255, 0.65) 0 1px, transparent 1px 100%),
    linear-gradient(135deg, #edf7f0, #f4f0ea 48%, #eef5ff);
  background-size: 28px 28px, 28px 28px, 100% 100%;
}
```

## frontend/src/styles/pages/profile-menu.css

```css
.bubble-modal {
  animation: modal-bubble-in 220ms ease-out;
}

.profile-card-mini {
  animation: profile-card-pop 200ms ease-out;
}

.profile-bubble {
  pointer-events: none;
  position: absolute;
  z-index: 0;
  border-radius: 9999px;
  filter: blur(18px);
}

.profile-bubble-a {
  left: max(1rem, 14vw);
  top: max(1rem, 8vh);
  height: 10rem;
  width: 10rem;
  background: rgba(167, 243, 208, 0.62);
  animation: bubble-drift-a 7s ease-in-out infinite;
}

.profile-bubble-b {
  right: max(1rem, 13vw);
  top: max(3rem, 18vh);
  height: 9rem;
  width: 9rem;
  background: rgba(186, 230, 253, 0.58);
  animation: bubble-drift-b 8s ease-in-out infinite;
}

.profile-bubble-c {
  bottom: max(1rem, 10vh);
  left: 42vw;
  height: 7rem;
  width: 7rem;
  background: rgba(253, 230, 138, 0.46);
  animation: bubble-drift-c 6.5s ease-in-out infinite;
}

@keyframes modal-bubble-in {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes profile-card-pop {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes bubble-drift-a {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(14px, 10px, 0) scale(1.08);
  }
}

@keyframes bubble-drift-b {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(-12px, 16px, 0) scale(1.06);
  }
}

@keyframes bubble-drift-c {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  50% {
    transform: translate3d(10px, -10px, 0) scale(1.05);
  }
}
```

