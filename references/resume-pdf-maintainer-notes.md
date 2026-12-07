# 简历 PDF 生成：维护者附注

本文件仅供维护者参考，不属于用户交付规范，用户侧只要求"工作台打印或浏览器打印并目视检查"。

## Windows + Edge 实测可用写法

```powershell
$browser = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $browser)) { $browser = "C:\Program Files\Microsoft\Edge\Application\msedge.exe" }
if (-not (Test-Path $browser)) { $browser = "C:\Program Files\Google\Chrome\Application\chrome.exe" }

& $browser --headless --disable-gpu `
  --print-to-pdf="完整路径\姓名-目标岗位-简历.pdf" `
  "完整路径\简历.html"

Start-Sleep -Seconds 3
Test-Path -LiteralPath "完整路径\姓名-目标岗位-简历.pdf"
```

## 注意事项

- 上述写法在某台机器上实测通过，不承诺在其他浏览器版本中永久可用；
- 若失败，把 `--headless` 换成 `--headless=new`，或去掉附加参数后重试；`--no-pdf-header-footer` 视浏览器版本支持，可选；
- Edge 可能打印与转换无关的错误日志（如 QQBrowser 相关报错），忽略即可，以 PDF 是否生成、能否打开为准；
- 浏览器不可用时降级：打开 HTML → Ctrl+P → 目标选"另存为 PDF" → 默认边距 → 保存；
- macOS / Linux：`google-chrome --headless --print-to-pdf=...`；
- 维护者自行确认浏览器路径；
- 不把本地路径、用户名或客户文件名写入共享日志；
- PDF 生成成功不等于交付通过，仍须完成视觉和交付检查；
- 只有已确认与目标 PDF 无关的扩展日志可以忽略，未知错误必须检查 PDF 完整性。

## 与核对稿交付的配合（2026-09-29 更新）

- 工作台打印前会把 `document.title` 设为 `姓名-目标岗位-简历`（中性名称），浏览器"另存为 PDF"的默认文件名即取自该标题；最终文件名以对话框实际显示为准（人工核对）；
- 工作台 PDF 不添加页面标记；Skill 主动交付未达正式条件的核对稿时，通过文件名与交付说明区分用途；
- 核对稿可多页，但不得裁切或隐藏内容；命令行生成（--print-to-pdf）时文件名由维护者按交付说明显式指定。
