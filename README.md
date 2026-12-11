# 个人主页使用说明

这是一个纯静态的个人主页，用浏览器打开就能看，不需要安装任何框架。
版式来自开源模板 [Yixin0313/personal-homepage-template](https://github.com/Yixin0313/personal-homepage-template)（MIT 许可），
和同学主页（chuanyi-liu.github.io）用的是同一个模板。页面带有中英文切换。

## 1. 本地预览

双击本文件夹里的 `preview.bat`，会弹出一个黑色命令行窗口（这是预览服务，预览期间不要关），
并自动在浏览器打开 <http://127.0.0.1:8765/>。

注意：直接双击 `index.html` 打开会看到**空白页面**，这是浏览器的安全限制造成的，
不代表网站有问题，发布到 GitHub Pages 后会正常显示。

## 2. 中英文切换

页面右上角有“中文 / EN”按钮（手机上只显示可以切换到的那种语言）。

访客第一次打开时显示哪种语言，按下面的顺序判断：

1. 网址后面带了 `?lang=zh` 或 `?lang=en`，就显示指定的语言。
2. 否则，如果访客以前点过按钮，就显示他上次选的语言。
3. 否则，浏览器是中文环境的显示中文，其他情况显示英文。

所以国内的招聘方打开会直接看到中文版，国外的老师打开会直接看到英文版。
如果想让对方一打开就是英文版，可以在简历里写带参数的网址：
`https://<你的GitHub用户名>.github.io/?lang=en`。

切换语言时页面会停留在当前阅读的位置，不会跳回顶部。

## 3. 文件夹里每个文件的作用

```
homepage
├── index.html            整个页面的骨架：导航、横幅、语言按钮、试验装置板块的 2 个卡片、科研板块的 7 个项目卡片
├── preview.bat           本地预览用的启动文件
├── contents              英文版的文字内容
│   ├── config.yml        网页标题、左上角姓名、横幅标语、版权信息
│   ├── home.md           首页简介：自我介绍、邮箱、教育背景、研究方向、技能
│   ├── news.md           动态
│   ├── publications.md   论文和专利
│   ├── experience.md     经历
│   ├── awards.md         获奖
│   └── zh                中文版的文字内容，文件名和作用与上面六个一一对应
└── static
    ├── assets
    │   ├── favicon.ico        浏览器标签页上的小图标
    │   └── img
    │       ├── background.jpeg 顶部横幅背景图
    │       ├── photo.png        头像
    │       └── research         科研项目的配图和占位图
    ├── css                样式（一般不用改）
    ├── js                 脚本（一般不用改）
    └── vendor             小图标字体文件
```

## 4. 修改文字内容

首页简介、动态、论文专利、经历、获奖这几个板块的文字都在 `contents` 文件夹里：
英文版直接在 `contents` 下，中文版在 `contents/zh` 下。两种语言要分别修改。

用记事本或任意编辑器打开对应的 `.md` 文件修改即可。文件里用的是简单的 Markdown 写法：

- `**文字**` 表示加粗
- 行尾写 `<br>` 表示换行
- 一行开头写 `- ` 表示列表项
- `<!--` 和 `-->` 之间的内容是备注，不会显示在网页上

修改后刷新浏览器即可看到效果。

## 5. 修改科研项目的文字

6 个科研项目和 2 个试验装置的标题、时间和介绍写在 `index.html` 里，每个卡片上方有一行 `<!-- Project 1 -->` 或 `<!-- Facility 1 -->` 这样的备注。
每段文字都写了两遍，放在两个标签里：

- `<span lang="en">…</span>` 里是英文
- `<span lang="zh">…</span>` 里是中文

修改时找到对应语言的那一段直接改文字即可，标签本身不要删。

## 6. 更换头像和横幅图

- 头像：用你的照片覆盖 `static/assets/img/photo.png`（文件名保持不变）。建议用竖版、宽度 400 像素以上的照片。
- 横幅背景：用你的图片覆盖 `static/assets/img/background.jpeg`。建议用横版风景图，宽度 1900 像素以上。
- 横幅上的标语：英文改 `contents/config.yml`，中文改 `contents/zh/config.yml`，都是 `top-section-bg-text` 这一行。

## 7. 给科研项目和试验装置添加照片

目前 Super MLA 管道机器人项目放了 4 张设计图，MSC 装置放了 6 张图片，双膜冲击炮（DDC）放了 2 张照片和 2 段视频，船舶弯曲波项目放了一段试验视频，基于人工智能的地下工程毁伤评估项目放了 2 段视频，
机械臂控制系统项目放了 2 张设计图（取自毕业设计说明书），流固耦合项目放了 4 张图片（取自组会报告），橡胶本构项目放了 1 张曲线图和 1 段仿真视频，其余 1 个科研项目显示的是占位图
（英文版显示“Photos coming soon”，中文版显示“图片待补充”）。冷热冲击项目暂时没有配图框，以后要加照片时，
把 `index.html` 里该项目下方被注释掉的那一行恢复即可。添加照片的步骤：

1. 把照片放进 `static/assets/img/research/` 下，建议每个项目新建一个文件夹，
   例如 `static/assets/img/research/gas-gun/`。
2. 打开 `index.html`，找到对应的项目，把 `data-images="..."` 里的占位图地址换成你的照片地址。
   多张照片用分号 `;` 分隔。照片后面可以用竖线 `|` 加说明文字，`en:` 后面写英文说明，
   `zh:` 后面写中文说明。例如：

   ```
   data-images="static/assets/img/research/gas-gun/1.jpg|en:Light-gas gun test|zh:轻气炮试验;static/assets/img/research/gas-gun/2.jpg|en:Target after penetration|zh:侵彻后的靶板"
   ```

3. 只有一张照片时不显示左右箭头，有两张以上时会自动轮播。

建议每张照片宽度在 1600 像素以内，单张大小控制在 1 MB 左右，网页打开会更快。
GIF 动图同样可以使用。
也可以放 MP4 或 WebM 视频，写法和图片一样，例如 `…/test.mp4|en:Test|zh:试验`。
视频会用自带的播放器显示，静音循环播放，可以拖动进度条或取消静音。

## 8. 发布到 GitHub Pages（不用安装任何软件）

1. 注册并登录 <https://github.com>。
2. 点击右上角的 **+** → **New repository** 创建仓库。
   仓库名称必须填 `<你的GitHub用户名>.github.io`（例如用户名是 `wangmy`，就填 `wangmy.github.io`），
   选择 **Public**，点击 **Create repository**。
3. 在仓库页面点击 **Add file** → **Upload files**，
   把 `homepage` 文件夹**里面的所有内容**（`index.html`、`contents`、`static` 这几项全选）拖进上传区，
   然后点击 **Commit changes**。
4. 点击仓库的 **Settings** → 左侧 **Pages**，在 **Build and deployment** 下：
   Source 选 **Deploy from a branch**，分支选 **main**，目录选 **/ (root)**，点击 **Save**。
5. 等待 1–3 分钟，浏览器访问 `https://<你的GitHub用户名>.github.io/` 即可看到主页。
   如果显示 404，再等几分钟后按 **Ctrl + F5** 强制刷新。

以后修改内容：在 GitHub 上点开对应文件，点击铅笔图标编辑，然后 **Commit changes**，一两分钟后生效。
网页地址就可以写进简历里。

## 9. 需要你补充或确认的内容

- **论文状态**：中英文的 `publications.md` 第 [1] 条目已写明题目、作者、期刊和影响因子，目前是“在投”，
  论文录用或发表后请更新状态和年份。
- **试验装置两个卡片的角色与时间**：`index.html` 的“试验装置”板块里，MSC 卡片还没有写你承担的角色，两个卡片都没有起止时间，
  请参照其他卡片补上。
- **Google Scholar / LinkedIn / GitHub 链接**：中英文的 `home.md` 开头各有几行被注释掉的按钮，
  取消注释并填上你的账号即可显示。
- **项目照片**：见第 7 节。
- **简历中的一处日期**：两页版简历里 Super MLA 项目写的是 2023.06–2023.11，
  但获奖证书上的比赛时间是 2022 年 11 月，主页按 2022.06–2022.11 写的，请核对后统一。
- **有意没有放上主页的信息**：手机号、地址、出生年月、政治面貌和党内职务，中英文版都没有放。
  这些信息不适合放在公开网页上，如需添加可自行写入 `experience.md`。
- **中文专利的译名**：英文版里专利名称是从中文翻译的，建议看一下 `contents/publications.md` 里的译名是否合适。

## 10. 模板出处

- 模板：[Yixin0313/personal-homepage-template](https://github.com/Yixin0313/personal-homepage-template)，MIT 许可
- 该模板基于 [Sen Li 的学术主页模板](https://github.com/senli1073/senli1073.github.io)
- 页面框架：[Start Bootstrap – New Age](https://startbootstrap.com/theme/new-age)，MIT 许可
