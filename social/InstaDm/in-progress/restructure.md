# Restructure the plan to match the story

Block numbers = current plan. **New copy is a draft for Guillaume's approval.** Nothing applied yet.


## Path

| Beat | Blocks, in order | Change |
|---|---|---|
| 1. What to expect | 13 | add intro line, merge 14, delete 14 |
| 2. Is it worth my time? | 2 → 4 → 1 → 3 | move 1 here, add target + industrial lines to 3 |
| 3. Sales season | 9 → 10 → 5 | none |
| 4. Sell more in that season | 7 → 8 | none |
| 5. Longer season | 6 → 11 → 12 | none |
| 6. More than they can sell | new condition → new A or new B | new |
| 7. Summary | 15 | rewrite copy |
| 8. Profit | 16 → 17 → 18 / 19 | move country question here, drop heat line from 16 |
| 9. Heat | new | new |
| 10. Next step | 24 → 23 → 21 → 20 / 22, or 25 | new qualified rule in 24 |
| 11. Follow-up | not built | server feature |


## Draft copy


### 13. What to expect
"Let's see what tomatoes could do for your farm, using your own numbers. Takes about 3 min 🍅"
"First, if you made some extra profit, what would you do with it?"


### 3. Is it worth my time?
"The best small growers make ${{Best growers sales}} on that same space 🍅"
"With the growers we partner with, we aim for ${{target sales}}."
"Industrial growers do about double, so that's a down to earth target."

New variable: `{{target sales}}` = round to thousand(60% × {{Best growers sales}})
(60% of 0.35 lb/ft²/week. Season isn't known yet at this beat, so it's 60% of the best growers' yearly figure.)


### 6. More than they can sell (new)
Condition: {{production potential in $}} > {{sales potential}}
- yes → "You could grow more than your customers buy right now." / "Would you be open to finding new customers?" Quick replies: Yes, No
  - Yes → "That's up to ${{new customer sales}} more from new customers 🍅"
  - No → "Then you could grow the same on less space." / "About {{space saved}} ft² less, and {{hours saved}} fewer hours a week."
- no → skip to 7

New variables:
- `{{new customer sales}}` = {{production potential in $}} − {{sales potential}}
- `{{space saved}}` = {{Tomato space in square feet}} × (1 − {{sales potential}} ÷ {{production potential in $}})
- `{{hours saved}}` = {{space saved}} × 3 hr / 500 ft²


### 7. Summary
"All in, you could sell ${{sales potential}} worth of tomatoes a year."
"Without adding any growing space." (or, if they chose less space: "On {{space saved}} ft² less.")


### 8. Profit (16)
"Which country is your farm in?"


### 9. Heat (new)
"To make that possible, you'd need to heat your greenhouse."
"Do you heat it today?" Quick replies: Yes, No
- No → "Could you consider it?" Quick replies: Yes, Maybe, No
  - Maybe or No → turned down: our playbook is for heated production → free course (25)


### 24. Qualified rule
Qualified when all are true:
- country is Canada or USA
- heats today, or answered Yes to considering it (others are turned down in beat 9)
- {{1st year estimated profit}} − {{fees}} > $8,000

New variables:
- `{{high tunnels}}` = round up({{Tomato space in square feet}} ÷ 3,000 ft²)  ← assumption, to confirm
- `{{fees}}` = 12 × {{high tunnels}} × (400 USD in the US, 580 CAD in Canada)


## Needs from Guillaume
- Approve or rewrite the draft copy above.
