# Print batch P1 review sheet (2026-12-04): DRAFT, not published

**What it fixes:** two print problems found in `Full (41).pdf` (November 20). Neither changes what students see on screen.

1. **Online boxes print dead links.** Every Try It box prints "Not loading? Open this practice in a new tab." Every Explore It box prints "Open the … in a new tab." On paper neither line goes anywhere: there is no address and no QR code.
   The fresh compile (2026-12-04, 1,237 pp.) confirms it: 146 "Not loading?" lines and 254 "… in a new tab" lines print.
2. **The equilibrium arrow prints small and slanted.** `&#8644;` has no glyph in the PDF fonts, so the PDF service borrows one from a Japanese font (IPAMincho). The fresh compile prints it 188 times. This batch fixes the 183 in chapter text. The other 5 come from two glossary definitions, water's autoionization and "reversible reaction", which also feed the Key Terms tables in 12.7 and 13.5. They are left as they are, because glossary pop-ups cannot show math.

**The fix (the CHEM 3B method: batches AK, AL and AX):**

- **237 boxes and game links on 133 pages** (145 Try It, 54 Explore It, 38 game links on Practice Games pages, Final Boss included):
  - The link line stays on screen but is hidden in print (`div.hideprint.dd-noprint`).
  - In its place, the PDF prints a 1-inch QR code and a short address, `itsdrdan.github.io/CHEM3Atextbook/t/<code>`.
  - Explore It boxes still print their credit sentence (ItsDrDan, all rights reserved; PhET, CC BY 4.0), now after the address.
  - 129 pages get the one-line print rule that hides the link line. It sits just before the page's print-layout style, which must stay last. It contains no glossary words (checked against the 513 terms).
- **183 equilibrium arrows** become the MathJax arrow `\(\rightleftharpoons\)`. All of them were in running text; none were inside math or HTML attributes.
- **New files:** `t/` (237 redirect pages), `qr/` (237 QR codes), `tools/print_qr_build.py`, `tools/print_qr_2026-12-04.json` (each page's exact box replacements and expected counts). `CLAUDE.md` now records the new arrow rule and the box pattern.

**Checked:**

- Every page's tags balance.
- Every box has exactly one link line to replace.
- Short-link codes are section numbers with dashes plus a letter for each box on the page (for example 12-6b).

**Apply order (after your OK):**

1. Push.
2. Confirm the `t/` and `qr/` files are live on GitHub Pages.
3. Dry run on the live draft pages: every box replacement must match once, and the arrow counts must match.
4. Save and read back.
5. Compile one page with boxes and arrows (for example 13.4) to check the print.
6. Recompile the full book.

## Pages

| Section | Page id | Boxes and links (codes) | Arrows | Print rule added |
|---|---|---|---|---|
| 1.1 | 597677 | 1-1a | 0 | yes |
| 1.2 | 597495 | 1-2a | 0 | yes |
| 1.2.1 | 597593 | 1-2-1a | 0 | yes |
| 1.2.2 | 597594 | 1-2-2a | 0 | yes |
| 1.3 | 597496 | 1-3a | 0 | yes |
| 1.3.1 | 597595 | 1-3-1a | 0 | yes |
| 1.3.2 | 597596 | 1-3-2a | 0 | yes |
| 1.3.3 | 598091 | 1-3-3a, 1-3-3b | 0 | yes |
| 1.4 | 597497 | 1-4a | 0 | yes |
| 1.4.1 | 597597 | 1-4-1a | 0 | yes |
| 1.4.2 | 597598 | 1-4-2a | 0 | yes |
| 1.4.3 | 597599 | 1-4-3a | 0 | yes |
| 1.4.4 | 598092 | 1-4-4a, 1-4-4b | 0 | yes |
| 1.4.5 | 598093 | 1-4-5a | 0 | yes |
| 1.5 | 597678 | 1-5a | 0 | yes |
| 1.6 | 597679 | 1-6a | 0 | yes |
| 1.7 | 597680 | 1-7a | 0 | yes |
| 1.8 | 597681 | 1-8a | 0 | yes |
| 1.9 | 597682 | 1-9a, 1-9b | 0 | yes |
| 1.9.1 | 597498 | 1-9-1a | 0 | yes |
| 1.10 | 597683 | 1-10a | 0 | yes |
| 1.13 | 597685 | 1-13a, 1-13b, 1-13c, 1-13d, 1-13e, 1-13f, 1-13g, 1-13h | 0 | yes |
| 2.1 | 597862 | 2-1a | 0 | yes |
| 2.2 | 597863 | 2-2a | 0 | yes |
| 2.3 | 597864 | 2-3a | 0 | yes |
| 2.4 | 597865 | 2-4a | 0 | yes |
| 2.5 | 597866 | 2-5a, 2-5b | 0 | yes |
| 2.6 | 597867 | 2-6a, 2-6b | 0 | yes |
| 2.7 | 597868 | 2-7a | 0 | yes |
| 2.9 | 597870 | 2-9a, 2-9b, 2-9c, 2-9d | 0 | yes |
| 3.1 | 597878 | 3-1a | 0 | yes |
| 3.2 | 597879 | 3-2a, 3-2b | 0 | yes |
| 3.3 | 597880 | 3-3a | 0 | yes |
| 3.4 | 597881 | 3-4a, 3-4b | 0 | yes |
| 3.5 | 597882 | 3-5a | 0 | yes |
| 3.6 | 597883 | 3-6a | 0 | yes |
| 3.7 | 597884 | 3-7a | 0 | yes |
| 3.9 | 597886 | 3-9a, 3-9b, 3-9c, 3-9d | 0 | yes |
| 4.1 | 597891 | 4-1a | 0 | yes |
| 4.2 | 597892 | 4-2a, 4-2b | 0 | yes |
| 4.3 | 597893 | 4-3a, 4-3b | 0 | yes |
| 4.4 | 597894 | 4-4a | 0 | yes |
| 4.5 | 597895 | 4-5a | 0 | yes |
| 4.6 | 597896 | 4-6a | 0 | yes |
| 4.7 | 597897 | 4-7a | 0 | yes |
| 4.9 | 597899 | 4-9a, 4-9b, 4-9c, 4-9d, 4-9e | 0 | yes |
| 5.1 | 597906 | 5-1a | 0 | yes |
| 5.2 | 597907 | 5-2a | 0 | yes |
| 5.3 | 597908 | 5-3a, 5-3b | 0 | yes |
| 5.4 | 597909 | 5-4a | 0 | yes |
| 5.5 | 598089 | 5-5a | 0 | yes |
| 5.6 | 597910 | 5-6a | 0 | yes |
| 5.8 | 597912 | 5-8a, 5-8b, 5-8c, 5-8d | 0 | yes |
| 6.1 | 597922 | 6-1a | 0 | yes |
| 6.2 | 597923 | 6-2a | 0 | yes |
| 6.3 | 597924 | 6-3a, 6-3b | 0 | yes |
| 6.4 | 597925 | 6-4a, 6-4b | 0 | yes |
| 6.5 | 597926 | 6-5a, 6-5b | 0 | yes |
| 6.6 | 597927 | 6-6a | 0 | yes |
| 6.7 | 597928 | 6-7a | 0 | yes |
| 6.8 | 597929 | 6-8a | 0 | yes |
| 6.10 | 597931 | 6-10a, 6-10b, 6-10c, 6-10d, 6-10e | 0 | yes |
| 7.1 | 597944 | 7-1a | 0 | yes |
| 7.2 | 597945 | 7-2a, 7-2b | 0 | yes |
| 7.3 | 597946 | 7-3a | 0 | yes |
| 7.4 | 597947 | 7-4a | 0 | yes |
| 7.5 | 597948 | 7-5a, 7-5b, 7-5c | 0 | yes |
| 7.6 | 597949 | 7-6a | 0 | yes |
| 7.7 | 597950 | 7-7a, 7-7b | 0 | yes |
| 7.8 | 597951 | 7-8a, 7-8b | 0 | yes |
| 7.9 | 597952 | 7-9a | 0 | yes |
| 7.11 | 597954 | 7-11a, 7-11b, 7-11c, 7-11d, 7-11e | 0 | yes |
| 8.1 | 597962 | 8-1a | 0 | yes |
| 8.2 | 597963 | 8-2a | 0 | yes |
| 8.3 | 597964 | 8-3a | 0 | yes |
| 8.4 | 597965 | 8-4a, 8-4b, 8-4c | 0 | yes |
| 8.5 | 597966 | 8-5a | 0 | yes |
| 8.6 | 597967 | 8-6a | 0 | yes |
| 8.7 | 597968 | 8-7a | 0 | yes |
| 8.9 | 597970 | 8-9a, 8-9b, 8-9c, 8-9d | 0 | yes |
| 9.1 | 597980 | 9-1a | 0 | yes |
| 9.2 | 597981 | 9-2a | 0 | yes |
| 9.3 | 597982 | 9-3a | 0 | yes |
| 9.4 | 597983 | 9-4a, 9-4b, 9-4c | 0 | yes |
| 9.5 | 597984 | 9-5a, 9-5b, 9-5c | 0 | yes |
| 9.6 | 597985 | 9-6a, 9-6b, 9-6c | 0 | yes |
| 9.7 | 597986 | 9-7a | 0 | yes |
| 9.8 | 597987 | 9-8a | 0 | yes |
| 9.9 | 597988 | 9-9a | 0 | yes |
| 9.11 | 597990 | 9-11a, 9-11b, 9-11c, 9-11d, 9-11e, 9-11f | 0 | yes |
| 10.1 | 597999 | 10-1a | 0 | yes |
| 10.2 | 598000 | 10-2a, 10-2b | 0 | yes |
| 10.3 | 598001 | 10-3a, 10-3b | 0 | yes |
| 10.4 | 598002 | 10-4a | 0 | yes |
| 10.5 | 598003 | 10-5a | 0 | yes |
| 10.6 | 598004 | 10-6a, 10-6b | 0 | yes |
| 10.7 | 598005 | 10-7a | 0 | yes |
| 10.9 | 598007 | 10-9a, 10-9b, 10-9c, 10-9d | 0 | yes |
| 11.1 | 598016 | 11-1a, 11-1b | 0 | yes |
| 11.2 | 598017 | 11-2a | 0 | yes |
| 11.3 | 598018 | 11-3a, 11-3b, 11-3c | 0 | yes |
| 11.4 | 598019 | 11-4a, 11-4b, 11-4c | 0 | yes |
| 11.5 | 598020 | 11-5a, 11-5b, 11-5c | 0 | yes |
| 11.6 | 598021 | 11-6a, 11-6b, 11-6c | 0 | yes |
| 11.7 | 598022 | 11-7a | 0 | yes |
| 11.9 | 598024 | 11-9a, 11-9b, 11-9c, 11-9d, 11-9e, 11-9f | 0 | yes |
| 12.1 | 598030 | 12-1a, 12-1b | 0 | yes |
| 12.2 | 598031 | 12-2a, 12-2b | 9 | yes |
| 12.3 | 598032 | 12-3a, 12-3b | 8 | yes |
| 12.4 | 598033 | 12-4a | 2 | yes |
| 12.5 | 598034 | 12-5a, 12-5b, 12-5c | 0 | yes |
| 12.6 | 598035 | 12-6a, 12-6b | 4 | yes |
| 12.7 | 598036 | 12-7a | 4 | yes |
| 12.8 | 598037 | – | 14 |  |
| 12.9 | 598038 | 12-9a, 12-9b, 12-9c, 12-9d, 12-9e | 0 | yes |
| 13.0 | 597493 | – | 2 |  |
| 13.1 | 598045 | 13-1a | 0 | yes |
| 13.2 | 598046 | 13-2a, 13-2b | 7 | yes |
| 13.3 | 598047 | 13-3a, 13-3b, 13-3c | 13 | yes |
| 13.4 | 598048 | 13-4a, 13-4b, 13-4c | 35 | yes |
| 13.5 | 598049 | 13-5a | 4 | yes |
| 13.6 | 598050 | – | 68 |  |
| 13.7 | 598051 | 13-7a, 13-7b, 13-7c, 13-7d | 1 | yes |
| 13.8 | 598052 | – | 12 |  |
| 14.1 | 598058 | 14-1a | 0 | yes |
| 14.2 | 598059 | 14-2a, 14-2b | 0 | yes |
| 14.3 | 598060 | 14-3a, 14-3b | 0 | yes |
| 14.4 | 598061 | 14-4a, 14-4b | 0 | yes |
| 14.5 | 598062 | 14-5a, 14-5b | 0 | yes |
| 14.6 | 598063 | 14-6a, 14-6b | 0 | yes |
| 14.7 | 598071 | 14-7a | 0 | yes |
| 14.8 | 598064 | 14-8a | 0 | yes |
| 14.10 | 598066 | 14-10a, 14-10b, 14-10c, 14-10d | 0 | yes |
