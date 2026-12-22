# ProgramPathwayModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. One record is one step

Engineering → Electrical → Power Systems takes two records, in two pathway versions, because the choices happen at different times.

## 2. A pathway does not move anyone

It only says the move is **allowed**. The student's request is StudentPathwayChoice, and the move itself is StudentProgramPlacement.

## 3. A new version needs its own records

Version 2 does not inherit version 1's moves. Copy the ones that remain valid; they get new ids.
