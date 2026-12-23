# 秘境弹珠 · OrbQuest

[开始游戏](https://codingget.github.io/OrbQuest/) · 4.0.2

旋转中央炮台，向球链发射彩球。连成三个或更多同色球即可消除。让缺口两端的同色球相遇，可以触发连锁。游戏包含 50 关，支持横竖屏和离线续玩。五种模式在当前浏览器中各保留一局，每日挑战仅限当天续玩。金币、皮肤和设置共用。

## 本地构建

安装 Node.js 和支持 WebP 的 FFmpeg，依次运行以下命令。

```sh
node build.cjs
node pwa-build.cjs
```

第一步生成单文件离线版，第二步生成 PWA 目录。将 PWA 目录内的文件复制到 docs，保留 .nojekyll 并提交到 main，即可更新 GitHub Pages。
