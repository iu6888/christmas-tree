# 极光圣诞树 · 星尘版

星海版：默认银钻（?lights=3）。进入场景后播放银河波浪、绕树点亮和三段烟花，点「重播点亮」或按 R 重播。轻点可直接看成树。系统设置减少动态效果时跳过开场、自动旋转与烟花。动画设计参考 [Diamond Starlight Tree](https://github.com/Caleb-Freya/diamond-starlight-tree)，本页在原站基础上独立实现。

下载仓库并解压，双击 index.html 预览。发布时只需上传 index.html。用 Node.js 执行 `node build.cjs` 即可从固定版本重建，无需 npm install。

- 基准：原站 Aurora Noël v1.0.0 的定制单页，原作者及 MIT 声明保留在 HTML 内。src/aurora-base.html.gz 是未经修改的基准压缩副本；构建脚本在替换前检查原版 SHA-256 及各个修改位置。
- src/cover.js：开场 Canvas 星尘树。src/stardust.js：Three.js 点云和着色器。src/noel.css：开场与场景样式。build.cjs：把自定义场景、交互、色系及分享逻辑内联回单页。
- 灯色：`?lights=0` 松金、`?lights=1` 玫瑰、`?lights=2` 冰蓝。还可追加 `&name=小满&msg=平安喜乐` 和 `&lite=1`（精简）或 `&lite=0`（完整）。分享与下载会保留灯色和祝福，不会带走浏览器中本地上传的照片。
- 操作：轻点任意位置放烟花，按住 180ms 变形，松开重聚，直接拖动旋转，滚轮或双指缩放。摄像头手势需点按开启。
- 右上角按钮同步切换夜空、树体、波浪、烟花和界面配色。松金对应星环行星，玫瑰对应心跳，冰蓝对应六角雪花，银钻对应旋涡星系。切换时网页自动更新当前链接的 lights 参数。
- src/prism.glsl 统一管理场景配色。src/cosmos.glsl 管理四种天空；src/celebration.js 绘制烟花、双彗星和切换时的星线。不同图层共享 src/stardust.js 内的主题过渡和时间状态。
- 银钻长按：src/nova.glsl 为粒子、星云气体与彗星提供同一套倾斜盘面坐标，包含三条旋臂、发光星核和周期性光浪。src/frames.js 的哑光窄框按相片比例缩放，相册在辉光之后独立绘制。
- 设计参考：[LightTree.jsx](https://github.com/Veba-n/procedural-christmas-tree/blob/main/src/components/LightTree.jsx) 的螺旋轨迹、[GestureTree.tsx](https://github.com/fuguther/gesture-christmas-tree-2/blob/main/components/GestureTree.tsx) 的粒子闪烁和交互。新版树体和光效为独立实现，不依赖这两个仓库的运行环境。

## 来源与说明

基于 [Aurora Noël](https://github.com/LY134774/aurora-noel) 的定制版继续开发，保留原作者 MIT 许可。内嵌的 React、Three.js 等依赖及音乐、字体等资源各自适用原许可。基础场景使用 WebGL，手势控制需要浏览器摄像头权限，部分功能可能请求外部资源。


## 效果截图

以下截图均来自当前 `index.html` 的实际浏览器渲染，包含桌面端与手机端：

<table>
  <tr>
    <td><img src="screenshots/cover-wide.png" alt="桌面端高清开场封面" width="480"></td>
    <td><img src="screenshots/tree-wide.png" alt="桌面端银钻圣诞树" width="480"></td>
  </tr>
  <tr>
    <td><img src="screenshots/galaxy-forming-wide.png" alt="桌面端银河绽放过程" width="480"></td>
    <td><img src="screenshots/galaxy-bloom-wide.png" alt="桌面端银河完全绽放" width="480"></td>
  </tr>
  <tr>
    <td><img src="screenshots/cover-mobile.png" alt="手机端开场封面" width="240"></td>
    <td><img src="screenshots/galaxy-bloom-mobile.png" alt="手机端银河完全绽放" width="240"></td>
  </tr>
</table>

主题变形预览（沿用同一套主题与粒子变形，截图来自上一版界面）：

<table>
  <tr>
    <td><img src="screenshots/theme-pine-planet.png" alt="松金主题星环行星" width="320"></td>
    <td><img src="screenshots/theme-rose-heart.png" alt="玫瑰主题心跳" width="320"></td>
    <td><img src="screenshots/theme-ice-snowflake.png" alt="冰蓝主题六角雪花" width="320"></td>
  </tr>
</table>

