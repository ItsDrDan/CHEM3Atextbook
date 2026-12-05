# Batch P2 review sheet (2026-12-04): DRAFT, not published

Four items carried over from the CHEM 3B book, plus one tool fix. 137 draft pages change.

## A. Feedback line (133 pages)

Every section, Chapter Guide and Practice Problems page ends with this line (Practice Games pages and chapter intros don't get one):

> Was something on this page confusing or wrong? **Tell the author** (no name is sent).

- **Wording:** it says "the author", not "Dr. Dan", because other faculty will use this book and its rules keep "Dr. Dan" out of the text.
- **Where it goes:** the link opens `report.html?p=<page id>`, a new page in this repo copied from the 3B one. It shows the section title, five reasons, optional "Which part?" and "What would help?" boxes, and a link back to the section.
- **Where reports land:** the shared stats script, **Question reports** tab, tagged Game `textbook-3a` and Question ID e.g. `13.4 (page 598048)`, next to the 3B book's `textbook-3b` rows.
- **Screen only:** the line is hidden in print. 18 pages get the print rule they didn't have yet.
- **Checked:** tested locally at the 13.4 address. The title, the Back link and the message are right, and the page never mentions Dr. Dan.

## B. Virtual Lab Hub lines (16 In the Lab boxes)

Each box gets "**Virtual lab:** Experiment 1a – Making Measurements (simulation)", linking `itsdrdan.github.io/chem3alabs/labs/<id>/`, and a printed QR code with a short address (`t/vl1a` and so on). All 13 lab URLs return HTTP 200.

| Section | Labs |
|---|---|
| 1.0 | 0a, 1a |
| 1.3.3 | 1a |
| 1.9 | 1a |
| 3.2 | 3a |
| 4.6 | 4b |
| 6.3 | 6a |
| 6.7 | 5a |
| 7.5 | 10a |
| 8.3 | 8a |
| 8.5 | 11a |
| 9.3 | 7a |
| 9.5 | 7a |
| 10.6 | 8a |
| 11.4 | 9a |
| 11.5 | 12b |
| 12.1 | 12a |

Three labs have no In the Lab box to go in: 2a (Atomic Mass), 3z (Found or Forgery?) and 4a (Law of Constant Composition). Adding boxes for them would be new content, so it is not in this batch.

## D. Isolation Station (algebra)

Isolation Station is added as a new section before "Quick Checks" on the **1.13** Practice Games page (density and percent formulas) and the **10.9** Practice Games page (gas laws).
- It is a link with a printed QR code, not a frame: the game calls `scrollIntoView` and has no frame shim, so a frame would scroll the textbook page. That breaks the CLAUDE.md rule.
- I checked the game: its CHEM 3A set covers density, percents and the gas laws (Boyle, combined, ideal), and it has a "Show me how" button.

## E. Key Terms rebuild (tool fix only)

`tools/build_key_terms.py` now runs `math_unit_groups.py` at the end. A rebuild changes nothing; before, it changed one line each in the 3.7, 5.6, 9.9 and 10.7 guides.

## C. Plain-language rewrites (19 paragraphs)

- **Grade:** average 18.5 → 10.3.
- **Rules:** same as the CHEM 3B batches BD and BF. Every fact, term, number and link is kept.
- **Left as is:** exercise prompts and answer lists, learning objectives, and three short paragraphs that already read fine.

### 1.0 (page 597676): grade 21.6 → 12.5

**Before:** Your first lab sessions (Lab Exploration and Making Measurements in the CHEM 3A lab manual) put this chapter to work: you will practice safety rules, read balances and glassware to the right number of digits, observe qualitatively and quantitatively, and measure mass and volume to find densities.

**After:** Your first lab sessions, Lab Exploration and Making Measurements in the CHEM 3A lab manual, put this chapter to work. You will practice the safety rules, read balances and glassware to the right number of digits, make qualitative and quantitative observations, and measure mass and volume to find densities.

### 1.7 (page 597680): grade 18.0 → 10.0

**Before:** You will use these two ideas again and again: to explain why the electrons closest to a nucleus are held most tightly (Chapter 3), why some ionic compounds melt at much higher temperatures than others (Chapter 6), and why water dissolves salts (Chapter 11).

**After:** You will use these two ideas again and again. They explain why the electrons closest to a nucleus are held most tightly (Chapter 3), why some ionic compounds melt at much higher temperatures than others (Chapter 6), and why water dissolves salts (Chapter 11).

### 2.1 (page 597862): grade 16.2 → 7.5

**Before:** On exams, connect each scientist to the evidence and the conclusion, not just a name: Dalton (mass ratios in compounds → atoms combine in whole-number ratios), Thomson (cathode rays bend toward + → electrons exist; plum pudding), Rutherford (a few alpha particles bounce back → tiny, dense, positive nucleus). Rutherford later named the proton, and in 1932 James Chadwick found the neutral neutron, which explained why nuclei weigh more than their protons alone.

**After:** On exams, connect each scientist to the evidence and the conclusion, not just a name. Dalton: mass ratios in compounds → atoms combine in whole-number ratios. Thomson: cathode rays bend toward + → electrons exist (the plum pudding model). Rutherford: a few alpha particles bounce back → a tiny, dense, positive nucleus. Rutherford later named the proton. In 1932 James Chadwick found the neutral neutron, which explained why nuclei weigh more than their protons alone.

### 3.2 (page 597879): grade 18.0 → 10.3

**Before:** Every dark line in an element's absorption spectrum sits at the same wavelength as a bright line in its emission spectrum (an atom can emit any photon it absorbs), but a cool gas does not absorb every line it can emit.

**After:** Every dark line in an element's absorption spectrum sits at the same wavelength as a bright line in its emission spectrum, because an atom can emit any photon it absorbs. But a cool gas does not absorb every line it can emit.

### 3.3 (page 597880): grade 18.2 → 7.9

**Before:** To read the chart, write each shell as its own row (every subshell in a row has the same n), then follow each arrow from its tail to its head, starting at the top: 1s, then 2s, then 2p and 3s, then 3p and 4s, then 3d, 4p, and 5s, and so on.

**After:** To read the chart, write each shell as its own row (every subshell in a row has the same n). Then follow each arrow from its tail to its head, starting at the top: 1s, then 2s, then 2p and 3s, then 3p and 4s, then 3d, 4p, and 5s, and so on.

### 3.3 (page 597880): grade 16.2 → 9.1

**Before:** Pauli exclusion principle: an orbital holds at most two electrons, and if it holds two they must have opposite spins, drawn as one up arrow and one down arrow (↑↓). Picture spinning a basketball on your finger: it can spin clockwise or counterclockwise, and those two directions are "spin up" and "spin down." (Real electron spin is a quantum property, so the basketball is an oversimplification, but it is enough for drawing arrows.)

**After:** Pauli exclusion principle: an orbital holds at most two electrons. If it holds two, they must have opposite spins, drawn as one up arrow and one down arrow (↑↓). Picture spinning a basketball on your finger. It can spin clockwise or counterclockwise, and those two directions are "spin up" and "spin down." (Real electron spin is a quantum property, so the basketball is an oversimplification, but it is enough for drawing arrows.)

### 4.2 (page 597892): grade 17.6 → 9.2

**Before:** The drinking-water limit in California and nationally is 10 mg/L of nitrate measured as nitrogen (about 45 mg/L measured as the whole nitrate ion). The main health concern is for infants: in a baby's body, nitrate can be converted to nitrite (NO2−), which interferes with hemoglobin's ability to carry oxygen, a condition called methemoglobinemia or "blue baby syndrome." A UC Davis study for the state found that nitrate from farming affects groundwater across the Tulare Lake Basin, which includes Fresno, Kings, Tulare, and Kern counties, and the State Water Board now funds well testing and safe-water projects for affected communities. Notice how much depends on reading the units and the ion correctly: "10 as N" and "45 as NO3−" describe the same water.

**After:** The drinking-water limit in California and nationally is 10 mg/L of nitrate measured as nitrogen (about 45 mg/L measured as the whole nitrate ion). The main health concern is for infants. In a baby's body, nitrate can be converted to nitrite (NO2−), which keeps hemoglobin from carrying oxygen. This condition is called methemoglobinemia or "blue baby syndrome." A UC Davis study for the state found that nitrate from farming affects groundwater across the Tulare Lake Basin, which includes Fresno, Kings, Tulare, and Kern counties. The State Water Board now funds well testing and safe-water projects for affected communities. Notice how much depends on reading the units and the ion correctly: "10 as N" and "45 as NO3−" describe the same water.

### 4.2 (page 597892): grade 16.3 → 9.0

**Before:** Alternate starts: if the ion matches none of the above, it is one of the "other common" ions that you simply learn: hydroxide, cyanide, peroxide, acetate, oxalate, permanganate, chromate, dichromate, and the cations ammonium, hydronium, and mercury(I).

**After:** Alternate starts: if the ion matches none of the above, it is one of the "other common" ions that you simply learn. These are hydroxide, cyanide, peroxide, acetate, oxalate, permanganate, chromate, dichromate, and the cations ammonium, hydronium, and mercury(I).

### 4.4 (page 597894): grade 16.7 → 10.9

**Before:** Respiratory therapists in neonatal intensive care units deliver inhaled nitric oxide, NO (nitrogen monoxide), to some newborns with severe lung blood-pressure problems; the gas relaxes blood vessels in the lungs. It is a different compound from nitrous oxide (N2O) and from nitrogen dioxide (NO2), which is toxic and can form when NO meets oxygen, so delivery systems monitor NO2 levels. Carbon monoxide, CO, is another molecule every RT knows: it binds hemoglobin far more tightly than O2 does, and a standard pulse oximeter cannot tell the difference (Chapter 3).

**After:** Respiratory therapists in neonatal intensive care units deliver inhaled nitric oxide, NO (nitrogen monoxide), to some newborns with severe lung blood-pressure problems. The gas relaxes blood vessels in the lungs. It is a different compound from nitrous oxide (N2O) and from nitrogen dioxide (NO2). NO2 is toxic and can form when NO meets oxygen, so delivery systems monitor NO2 levels. Carbon monoxide, CO, is another molecule every RT knows. It binds hemoglobin far more tightly than O2 does, and a standard pulse oximeter cannot tell the difference (Chapter 3).

### 4.6 (page 597896): grade 24.7 → 12.7

**Before:** Say the type out loud before you name: "metal first, ionic"; "two nonmetals, prefixes"; "H in water, acid." It takes one second and prevents the most common errors, such as "dicopper oxide" or "sulfur oxide." For practice, cover the answers in this chapter's examples and name the compounds in a random order, because exams will not group them by type.

**After:** Say the type out loud before you name: "metal first, ionic"; "two nonmetals, prefixes"; "H in water, acid." It takes one second and prevents the most common errors, such as "dicopper oxide" or "sulfur oxide." For practice, cover the answers in this chapter's examples and name the compounds in a random order. Exams will not group them by type.

### 6.3 (page 597924): grade 17.4 → 17.9

**Before:** Skeleton (the atom that makes the most bonds is central, then least electronegative; H never central; a central atom bonds to 2 or more atoms) → count valence electrons (adjust for charge) → single bonds and lone pairs → make multiple bonds if octets are short.

**After:** Skeleton: the atom that makes the most bonds is central, then the least electronegative; H is never central; a central atom bonds to 2 or more atoms → count valence electrons (adjust for charge) → single bonds and lone pairs → make multiple bonds if octets are short.

### 7.7 (page 597950): grade 21.8 → 12.5

**Before:** In the body: metal implants and dental fillings sit in a warm, salty, wet environment, so they are made from metals and alloys that corrode very slowly: titanium and certain stainless steels for implants, and (in older fillings) amalgam, an alloy of mercury with silver, tin, and copper.

**After:** In the body: metal implants and dental fillings sit in a warm, salty, wet environment. So they are made from metals and alloys that corrode very slowly: titanium and certain stainless steels for implants, and, in older fillings, amalgam (an alloy of mercury with silver, tin, and copper).

### 11.0 (page 597489): grade 16.9 → 12.8

**Before:** A few hours later, a respiratory therapist prepares a nebulizer treatment as ordered: a small volume of a concentrated medication solution is diluted with sterile saline to the volume the nebulizer needs, and the mist carries the medication into his airways. Both jobs, choosing the IV fluid and preparing the dilution, depend on concentration: how much solute is dissolved in how much solution.

**After:** A few hours later, a respiratory therapist prepares a nebulizer treatment as ordered. A small volume of a concentrated medication solution is diluted with sterile saline to the volume the nebulizer needs, and the mist carries the medication into his airways. Both jobs, choosing the IV fluid and preparing the dilution, depend on concentration: how much solute is dissolved in how much solution.

### 11.4 (page 598019): grade 19.0 → 9.5

**Before:** This is the same particle counting that gives the van 't Hoff factor i in Section 11.6, and it is the first step of every pH problem with a strong base or strong acid in Chapter 12, where the whole question is how much H3O+ or OH− is in the solution.

**After:** This is the same particle counting that gives the van 't Hoff factor i in Section 11.6. It is also the first step of every pH problem with a strong acid or strong base in Chapter 12, where the whole question is how much H3O+ or OH− is in the solution.

### 12.1 (page 598030): grade 20.7 → 6.8

**Before:** Neutralization is a double-replacement reaction, so the "inside–outside" pattern from Section 7.3 predicts the products when the acid is written first: in HCl + NaOH, the two inside ions (Cl and Na) pair up as the salt, and the two outside ions (H and OH) pair up as water, HOH, which is H2O.

**After:** Neutralization is a double-replacement reaction, so the "inside–outside" pattern from Section 7.3 predicts the products when the acid is written first. In HCl + NaOH, the two inside ions (Cl and Na) pair up as the salt. The two outside ions (H and OH) pair up as water: HOH, which is H2O.

### 12.5 (page 598034): grade 20.6 → 5.6

**Before:** "What volume neutralizes…?" or "What is the molarity of…?" It is a mole problem: balance the neutralization (write water as HOH until it is balanced, polyatomic ions first), list the givens under the equation, start from the substance with both V and M (or the grams), and use the mole ratio (Section 11.5).

**After:** "What volume neutralizes…?" or "What is the molarity of…?" It is a mole problem. Balance the neutralization (write water as HOH until it is balanced, and balance polyatomic ions first). List the givens under the equation. Start from the substance with both V and M (or the grams), and use the mole ratio (Section 11.5).

### 13.4 (page 598048): grade 17.1 → 5.1

**Before:** In the body: high O2 in the lungs loads hemoglobin and low O2 in tissues unloads it; CO ties up hemoglobin; breathing rate sets CO2 and so blood pH; acid shifts enamel toward dissolving, and saliva and fluoride shift it back.

**After:** In the body: high O2 in the lungs loads hemoglobin, and low O2 in the tissues unloads it. CO ties up hemoglobin. Breathing rate sets CO2, and so blood pH. Acid shifts enamel toward dissolving, and saliva and fluoride shift it back.

### 14.1 (page 598058): grade 18.1 → 10.1

**Before:** The isotope symbol from Chapter 2 is written the same way for a radioisotope: the mass number A (protons + neutrons) as a superscript and the atomic number Z (protons) as a subscript, both on the left of the element symbol.

**After:** A radioisotope uses the same isotope symbol as in Chapter 2. The mass number A (protons + neutrons) is a superscript and the atomic number Z (protons) is a subscript, both on the left of the element symbol.

### 14.6 (page 598063): grade 16.2 → 16.8

**Before:** Thinking alpha emitters are always harmless because skin stops them: breathed in or swallowed, as radon and its decay products are, alpha emitters deliver their very high ionizing power straight to living cells.

**After:** Thinking alpha emitters are always harmless because skin stops them: when they are breathed in or swallowed, as radon and its decay products are, alpha emitters deliver their very high ionizing power straight to living cells.

## Apply order (after your OK)

1. Push.
2. Confirm that `report.html`, the 15 `t/` files and the 15 `qr/` files are live.
3. Dry run on the live draft pages: every replacement must match once.
4. Save the 137 pages and read them back.
5. Send one test report from the live page.
6. Compile one page to check the print.
