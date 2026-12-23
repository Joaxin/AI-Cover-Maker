#!/usr/bin/env python3
"""把已子集化的 OFL 字体 woff2 改内部族名为 Cover* 别名，输出到 public/fonts/。

为什么改名：
- 得意黑的保留字体名（RFN）是 Smiley / 得意黑 且无附加许可，子集属 OFL 修改版，
  内部族名不得再用原名（UI 标签仍可显示「得意黑」）。
- 思源黑/宋由可变字体实例化，内部名残留 "Noto Sans SC Thin" 等默认实例名，
  且与用户系统已装的 Noto 同名会互相顶替；统一别名一并解决。
- 版权声明（nameID 0）与许可证文本（nameID 13/14）原样保留，OFL 全文另随
  public/fonts/LICENSES/ 分发。

用法：python3 scripts/rename-bundled-fonts.py <子集 woff2 所在目录> [输出目录]
子集字集见 scripts/fonts-charset-main.txt（GB2312 一级 + 模板实际用字 + ASCII/标点/符号）。
源字体与子集过程不进仓；本脚本只做改名，保证 public/fonts 里的文件可复现核对。
"""
import os
import sys

from fontTools.ttLib import TTFont

# 源文件名 -> (输出文件名, 族名, 子族名, PostScript 名, 是否 RIBBI 粗体)
FONTS = [
    ("noto-sans-sc-700-main.woff2", "cover-sans-sc-700.woff2", "CoverSansSC", "Bold", "CoverSansSC-Bold", True),
    ("noto-sans-sc-900-main.woff2", "cover-sans-sc-900.woff2", "CoverSansSC", "Black", "CoverSansSC-Black", False),
    ("noto-serif-sc-900-main.woff2", "cover-serif-sc-900.woff2", "CoverSerifSC", "Black", "CoverSerifSC-Black", False),
    ("smiley-sans-main.woff2", "cover-display.woff2", "CoverDisplay", "Oblique", "CoverDisplay-Oblique", False),
    ("lxgw-wenkai-medium-main.woff2", "cover-wenkai-medium.woff2", "CoverWenKai", "Medium", "CoverWenKai-Medium", False),
    ("zcool-kuaile-main.woff2", "cover-kuaile.woff2", "CoverKuaiLe", "Regular", "CoverKuaiLe-Regular", False),
    ("ma-shan-zheng-main.woff2", "cover-brush.woff2", "CoverBrush", "Regular", "CoverBrush-Regular", False),
]


def rename(src: str, dst: str, family: str, subfamily: str, ps_name: str, ribbi_bold: bool) -> None:
    font = TTFont(src)
    name = font["name"]
    # 非 RIBBI 字重（Black/Medium/Oblique）旧式族名带子族，nameID 2 固定 Regular
    legacy_family = family if ribbi_bold or subfamily == "Regular" else f"{family} {subfamily}"
    legacy_sub = "Bold" if ribbi_bold else "Regular"
    full_name = family if subfamily == "Regular" else f"{family} {subfamily}"
    values = {
        1: legacy_family,
        2: legacy_sub,
        3: f"{ps_name};cover-subset",
        4: full_name,
        6: ps_name,
        16: family,
        17: subfamily,
        25: family,
    }
    # 删掉可变字体实例化残留的轴/实例名（nameID >= 256），其余记录逐平台改写
    name.names = [r for r in name.names if r.nameID < 256]
    platforms = {(r.platformID, r.platEncID, r.langID) for r in name.names}
    for name_id, value in values.items():
        for platform_id, plat_enc_id, lang_id in platforms:
            name.setName(value, name_id, platform_id, plat_enc_id, lang_id)
    if ribbi_bold:
        os2 = font["OS/2"]
        os2.fsSelection = (os2.fsSelection | 0x20) & ~0x40  # BOLD 位开、REGULAR 位关
        font["head"].macStyle |= 0x01
    font.flavor = "woff2"
    font.save(dst)
    print(f"{os.path.basename(src)} -> {os.path.basename(dst)}  {full_name}  {os.path.getsize(dst) / 1024:.0f}KB")


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src_dir = sys.argv[1]
    dst_dir = sys.argv[2] if len(sys.argv) > 2 else os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "..", "public", "fonts")
    os.makedirs(dst_dir, exist_ok=True)
    for src_name, dst_name, family, subfamily, ps_name, ribbi_bold in FONTS:
        rename(os.path.join(src_dir, src_name), os.path.join(dst_dir, dst_name),
               family, subfamily, ps_name, ribbi_bold)


if __name__ == "__main__":
    main()
