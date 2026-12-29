# 怪奇物语 · 人物关系图谱

**[打开 GitHub Pages 在线图谱](https://caojingzhi1015-bit.github.io/hawkins-atlas/)**

以小十一为起点，旋转 3D 关系球探索霍金斯，也可以切换至 2D 平面。默认显示第一至第四季的 28 位人物和 68 组关系。切换至第五季后，共有 31 位人物和 78 组关系，包含结局剧透。

![图谱初始视图](preview.png)

## 打开与操作

下载整个项目，直接用浏览器打开 `index.html`。页面没有构建步骤或运行时外部依赖。若需通过本地网络访问，可在项目目录运行 `python -m http.server 8080`。

- 默认进入 3D 模式。左右或上下拖动旋转，点击旋转图标自动环视，点击人物或搜索将角色转至正面。
- 切换到 2D 后可拖动空白处平移，单独拖动头像调整位置。两种模式都支持滚轮和双指缩放。
- 点头像打开人物介绍，查看角色身份、主要经历、扮演者与直接关系。在关系列表中点小头像切换人物，点姓名或关系标签查看两人的故事。
- 点底部颜色图例筛选单类关系。取景框切换全景，准星重置布局。
- 按 `/` 搜索中英文名、别名或实验编号。按方向键旋转或平移，按 `+`、`-` 缩放，按 `0` 复位，按 Esc 退出详情。
- 点右上角问号可关闭粒子和视差。系统开启减少动态效果时，页面默认关闭这些动效。

## 整理范围

选取剧集主要人物与关键配角。同一对人物用一条线表示，颜色按主要关系分类，故事补充相识、单恋、分手及立场变化等细节。图谱包含过去发生过的关系，不能据此推断人物当前存活状态。前四季模式只限制剧情文字和关系，剧照来自不同季度。

`data.js` 保存人物、初始位置、剧照定位以及双人关系。`orbit.js` 处理球面投影、镜头与旋转惯性。`app.js` 实现画布交互、SVG 连线、档案和粒子投影。`style.css` 控制界面与屏幕适配。

## 资料与画面

剧情依据 Netflix Tudum 的[角色指南](https://www.netflix.com/tudum/articles/stranger-things-season-5-cast-character-guide)、[第一季](https://www.netflix.com/tudum/articles/stranger-things-season-1-recap)、[第二季](https://www.netflix.com/tudum/articles/stranger-things-season-2-recap)、[第三季](https://www.netflix.com/tudum/articles/stranger-things-season-3-recap)、[第四季](https://www.netflix.com/tudum/articles/stranger-things-season-4-recap)回顾，以及第五季[第七集](https://www.netflix.com/tudum/articles/stranger-things-season-5-episode-7-ending-explained)和[终章](https://www.netflix.com/tudum/articles/stranger-things-5-episode-8-ending-explained)解读。

角色剧照来自上述 Netflix Tudum 角色指南与各季回顾，按人物在页面中定位展示。片名字标来自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stranger_Things_logo.png)。森林与风暴背景由 AI 生成。

非官方剧迷项目。角色、剧照和字标归原权利方所有，项目未获 Netflix 背书。公开分发或商用前请核实相关素材许可。
