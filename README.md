# 图论 · 从数学到编程（3D 课堂）

16 页 3D 课堂课件，含第 2 页扫码投票互动（微信好友悖论，单题四选一）。

## 上课怎么用（推荐：本机单文件 + 公网投票）

1. 把 `graph-theory-3d-ppt.html` 拷到授课电脑，双击用 Chrome 打开（联网即可，不用装任何东西、不用起服务）。
2. 按 **F** 或点右上角全屏，从封面按 **→** 进入第 2 页，自动开投，题目和二维码同屏出现。
3. 学生用手机扫码（Wi-Fi 或移动网络都行），选一项点「提交选择」，无需登录、无需房间号，每人每轮只能投一次。
4. 大屏左下显示已投/已加入人数（揭晓前不显示各选项票数）。等学生交完再按 **→**，结束投票并揭晓，大屏和手机同步显示票数与答案。
5. 之后继续按 **→** 讲小林、重复名单、抽象成图、七桥；**←** 回看。换班重新开讲：关掉页面重新打开单文件，进第 2 页就是新场次新二维码。

全程只用左右键（翻页笔 Page Down / Page Up 也行），共按 45 次 → 到致谢。讲稿见《图论课堂-15分钟演讲稿.md》，细节见《课堂使用说明.md》。

投票后端在公网：https://graph-theory-3d.pages.dev （Cloudflare Pages + D1）。单文件在本机打开时自动连这个后端，二维码指向公网学生页，所以教室网络只要能上网就能投，不要求手机和电脑同一 Wi-Fi。没网时单文件照常离线讲解，第 2 页显示好友关系图、照常揭晓，只是没有扫码投票。

也可以直接打开公网首页放映：https://graph-theory-3d.pages.dev ，效果相同。

## 局域网模式（备选，无公网时）

电脑和手机同一 Wi-Fi，双击 `启动局域网投票.command`（需 Node.js 20+），保持终端开启，用它打开的地址放映。细节见《课堂使用说明.md》。

## 开发与部署

```sh
node build.mjs                 # 重新构建单文件 + 公网部署文件（index.html、join/、host/、present/）
npm --prefix quiz-system test  # 本地测试
```

- `src/` 课件源码；`src/poll.js` 第 2 页投票逻辑；`quiz-system/public/content.js` 题目（两端共用）。
- `functions/api/[action].js` 公网投票 API（Pages Functions + D1，表结构 `schema.sql`，接口与局域网版 `quiz-system/server.mjs` 一致：create/state/join/vote/control）。
- `quiz-system/public/backend.js` 接口客户端：单文件（file:）打开时连公网后端，其他情况同源。
- 重新部署公网：`npx wrangler@4 pages deploy . --project-name graph-theory-3d --branch main`（需 Cloudflare 账号权限，D1 绑定见 `wrangler.toml`）。

## 限制

- 场次约 12 小时后自动清理；每场最多 1000 个参与身份；匿名投票，换浏览器/清缓存可能生成新身份再投一次。
- 课件内嵌完整答案，不能用于保密考试；公网接口任何人都能建场次，只适合课堂互动。
- 字体读授课电脑本机字体（思源宋体等），没有的电脑自动回退系统字体。
